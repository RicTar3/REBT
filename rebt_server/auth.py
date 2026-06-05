import secrets
import time
from functools import wraps
from urllib.parse import urlsplit

from flask import flash, g, jsonify, redirect, render_template, request, session, url_for
from werkzeug.security import check_password_hash, generate_password_hash

from .database import get_db


MAX_FAILED_LOGINS = 5
FAILED_WINDOW_SECONDS = 15 * 60
LOCKOUT_SECONDS = 10 * 60
LOGIN_ATTEMPTS = {}


def get_client_ip():
    forwarded = (request.headers.get("X-Forwarded-For") or "").strip()
    if forwarded:
        return forwarded.split(",")[0].strip() or "unknown"
    return request.remote_addr or "unknown"


def get_csrf_token():
    token = session.get("_csrf_token")
    if not token:
        token = secrets.token_urlsafe(32)
        session["_csrf_token"] = token
    return token


def is_safe_next_url(target):
    if not target:
        return False
    parsed = urlsplit(target)
    if parsed.scheme or parsed.netloc:
        return False
    if not target.startswith("/"):
        return False
    if target.startswith("//"):
        return False
    return True


def login_lock_remaining(ip):
    now = time.time()
    entry = LOGIN_ATTEMPTS.get(ip)
    if not entry:
        return 0

    locked_until = float(entry.get("locked_until", 0))
    if locked_until > now:
        return int(locked_until - now)
    return 0


def register_login_failure(ip):
    now = time.time()
    entry = LOGIN_ATTEMPTS.setdefault(ip, {"fails": [], "locked_until": 0})
    fails = [ts for ts in entry["fails"] if (now - ts) <= FAILED_WINDOW_SECONDS]
    fails.append(now)
    entry["fails"] = fails

    if len(fails) >= MAX_FAILED_LOGINS:
        entry["locked_until"] = now + LOCKOUT_SECONDS
        entry["fails"] = []


def clear_login_failures(ip):
    LOGIN_ATTEMPTS.pop(ip, None)


def load_logged_user():
    user_id = session.get("user_id")
    if user_id is None:
        g.user = None
        return

    g.user = get_db().execute(
        "SELECT id, username FROM users WHERE id = ?",
        (user_id,),
    ).fetchone()


def csrf_protect():
    if request.method not in {"POST", "PUT", "PATCH", "DELETE"}:
        return

    token = session.get("_csrf_token")
    sent_token = request.form.get("csrf_token") or request.headers.get("X-CSRF-Token")
    if (not token) or (not sent_token) or (not secrets.compare_digest(token, sent_token)):
        if request.path.startswith("/api/"):
            return jsonify(
                {
                    "error": "csrf_failed",
                    "message": "Invalid or missing CSRF token.",
                }
            ), 400
        return ("Solicitud invalida (CSRF).", 400)


def inject_user_global():
    return {
        "current_user": g.get("user"),
        "csrf_token": get_csrf_token(),
    }


def login_required(view_fn):
    @wraps(view_fn)
    def wrapped(**kwargs):
        if g.get("user") is None:
            return redirect(url_for("login", next=request.path))
        return view_fn(**kwargs)

    return wrapped


def api_login_required(view_fn):
    @wraps(view_fn)
    def wrapped(**kwargs):
        if g.get("user") is None:
            return jsonify(
                {
                    "error": "authentication_required",
                    "message": "Authentication is required for this endpoint.",
                }
            ), 401
        return view_fn(**kwargs)

    return wrapped


def register_auth(app):
    app.before_request(load_logged_user)
    app.before_request(csrf_protect)
    app.context_processor(inject_user_global)

    @app.route("/login", methods=["GET", "POST"])
    def login():
        if g.get("user") is not None:
            return redirect(url_for("index"))

        if request.method == "POST":
            client_ip = get_client_ip()
            remaining = login_lock_remaining(client_ip)
            if remaining > 0:
                wait_min = max(1, int((remaining + 59) // 60))
                flash(
                    f"Demasiados intentos fallidos. Espera {wait_min} min e intentalo de nuevo.",
                    "error",
                )
                return render_template("login.html")

            username = (request.form.get("username") or "").strip()
            password = request.form.get("password") or ""

            if (not username) or (not password):
                flash("Usuario y contrasena son obligatorios.", "error")
                return render_template("login.html")

            user = get_db().execute(
                "SELECT id, username, password_hash FROM users WHERE username = ?",
                (username,),
            ).fetchone()

            if (user is None) or (not check_password_hash(user["password_hash"], password)):
                register_login_failure(client_ip)
                flash("Credenciales invalidas.", "error")
                return render_template("login.html")

            clear_login_failures(client_ip)
            session.clear()
            session.permanent = True
            session["user_id"] = user["id"]

            next_url = request.args.get("next")
            if is_safe_next_url(next_url):
                return redirect(next_url)

            return redirect(url_for("index"))

        return render_template("login.html")

    @app.route("/register", methods=["GET", "POST"])
    def register():
        if g.get("user") is not None:
            return redirect(url_for("index"))

        if request.method == "POST":
            username = (request.form.get("username") or "").strip()
            password = request.form.get("password") or ""
            confirm = request.form.get("confirm_password") or ""

            if len(username) < 3:
                flash("El usuario debe tener al menos 3 caracteres.", "error")
                return render_template("register.html")

            if len(password) < 6:
                flash("La contrasena debe tener al menos 6 caracteres.", "error")
                return render_template("register.html")

            if password != confirm:
                flash("Las contrasenas no coinciden.", "error")
                return render_template("register.html")

            db = get_db()
            already = db.execute("SELECT id FROM users WHERE username = ?", (username,)).fetchone()

            if already is not None:
                flash("Ese usuario ya existe.", "error")
                return render_template("register.html")

            db.execute(
                "INSERT INTO users (username, password_hash) VALUES (?, ?)",
                (username, generate_password_hash(password)),
            )
            db.commit()

            flash("Cuenta creada. Ahora puedes iniciar sesion.", "success")
            return redirect(url_for("login"))

        return render_template("register.html")

    @app.route("/logout", methods=["POST"])
    @login_required
    def logout():
        session.clear()
        flash("Sesion cerrada.", "success")
        return redirect(url_for("index"))
