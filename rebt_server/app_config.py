import os
import time
from datetime import timedelta

from flask import request


def configure_app(app, base_dir):
    is_prod = os.environ.get("REBT_ENV", "").lower() == "production"

    app.config["BASE_DIR"] = str(base_dir)
    app.config["DATABASE"] = str(base_dir / "rebt.db")
    app.config["IS_PROD"] = is_prod
    app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "rebt-dev-secret-change-me")
    app.config["PERMANENT_SESSION_LIFETIME"] = timedelta(days=30)
    app.config["SESSION_REFRESH_EACH_REQUEST"] = True
    app.config["STATIC_VERSION"] = os.environ.get("STATIC_VERSION", str(int(time.time())))
    app.config["APP_VERSION"] = os.environ.get("APP_VERSION", app.config["STATIC_VERSION"])
    app.config["SESSION_COOKIE_HTTPONLY"] = True
    app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
    app.config["SESSION_COOKIE_SECURE"] = is_prod
    app.config["TEMPLATES_AUTO_RELOAD"] = not is_prod

    if not is_prod:
        # En desarrollo evita caché de estáticos para ver cambios al instante.
        app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 0

    app.jinja_env.auto_reload = app.config["TEMPLATES_AUTO_RELOAD"]

    if is_prod and app.config["SECRET_KEY"] == "rebt-dev-secret-change-me":
        raise RuntimeError(
            "SECRET_KEY de producción no configurada. Define la variable de entorno SECRET_KEY."
        )

    @app.url_defaults
    def add_static_version(endpoint, values):
        if endpoint == "static":
            values.setdefault("v", app.config["STATIC_VERSION"])

    @app.after_request
    def add_no_cache_headers(response):
        content_type = response.headers.get("Content-Type", "")
        path = request.path or ""
        if content_type.startswith("text/html") or path in (
            "/static/kps6010.js",
            "/static/kps6010.css",
        ):
            response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
            response.headers["Pragma"] = "no-cache"
            response.headers["Expires"] = "0"

        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; "
            "img-src 'self' data:; "
            "style-src 'self' 'unsafe-inline'; "
            "script-src 'self' 'unsafe-inline'; "
            "object-src 'none'; "
            "base-uri 'self'; "
            "frame-ancestors 'none'"
        )
        if request.is_secure:
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        return response
