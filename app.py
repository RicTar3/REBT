# Aplicacion principal

import os
import sqlite3
from functools import wraps

from flask import Flask, flash, g, redirect, render_template, request, session, url_for
from werkzeug.security import generate_password_hash, check_password_hash


# -------------------- configuracion basica --------------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH  = os.path.join(BASE_DIR, "rebt.db")

app = Flask(__name__)

# Clave de desarrollo; variable de entorno
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "rebt-dev-secret-change-me")
app.config["DATABASE"]   = DB_PATH


def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(app.config["DATABASE"])
        g.db.row_factory = sqlite3.Row
    return g.db


def close_db(_e=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()

# Registrar el cierre de la conexión al finalizar petición
app.teardown_appcontext(close_db)


def init_db():
    db = get_db()
    db.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    """)
    db.commit()

# Inicializar base de datos al arranque la app!!!
with app.app_context():
    init_db()


#----------------------- autenticación y gestión de usuarios ---------------------------
@app.before_request
def load_logged_user():
    user_id = session.get("user_id")
    if user_id is None:
        g.user = None
        return

    g.user = get_db().execute(
        "SELECT id, username FROM users WHERE id = ?", (user_id,)
    ).fetchone()


@app.context_processor
def inject_user_global():
    return {"current_user": g.get("user")}

# protector de rutas privadas
def login_required(view_fn):
    @wraps(view_fn)
    def wrapped(**kwargs):
        if g.get("user") is None:
            return redirect(url_for("login", next=request.path))
        return view_fn(**kwargs)
    return wrapped


@app.route("/login", methods=["GET", "POST"])
def login():
    if g.get("user") is not None:
        return redirect(url_for("index"))

    if request.method == "POST":
        username = (request.form.get("username") or "").strip()
        password = request.form.get("password") or ""

        if (not username) or (not password):
            flash("Usuario y contraseña son obligatorios.", "error")
            return render_template("login.html")

        user = get_db().execute(
            "SELECT id, username, password_hash FROM users WHERE username = ?",
            (username,),
        ).fetchone()

        if (user is None) or (not check_password_hash(user["password_hash"], password)):
            flash("Credenciales inválidas.", "error")
            return render_template("login.html")

        session.clear()
        session["user_id"] = user["id"]

        next_url = request.args.get("next")
        if next_url and next_url.startswith("/"):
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
            flash("La contraseña debe tener al menos 6 caracteres.", "error")
            return render_template("register.html")

        if password != confirm:
            flash("Las contraseñas no coinciden.", "error")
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

        flash("Cuenta creada. Ahora puedes iniciar sesión.", "success")
        return redirect(url_for("login"))

    return render_template("register.html")


@app.route("/logout", methods=["POST"])
@login_required
def logout():
    session.clear()
    flash("Sesión cerrada.", "success")
    return redirect(url_for("login"))


# ----------------------rutas principales ---------------------------

@app.route("/")
@login_required
def index():
    return render_template("index.html")


@app.route("/BT10")
@login_required
def BT10():
    return render_template("BT10.html")




@app.route("/Consumo")
@login_required
def Consumo():
    return render_template("Consumo.html")



@app.route("/Ajustes")
@login_required
def Ajustes():
    return render_template("Ajustes.html")



if __name__ == "__main__":
    # Desarrollo local
    app.run(debug=True)





















