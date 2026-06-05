from flask import current_app, jsonify, render_template

from .auth import login_required
from .tool_catalog import get_public_tool_routes


PUBLIC_TEMPLATE_ROUTES = [
    ("/", "index", "index.html"),
    *get_public_tool_routes(),
]

PROTECTED_TEMPLATE_ROUTES = [
    ("/Ajustes", "Ajustes", "Ajustes.html"),
]


def _build_template_view(template_name):
    def view():
        return render_template(template_name)

    return view


def _register_template_routes(app, routes, require_login=False):
    for path, endpoint, template_name in routes:
        view = _build_template_view(template_name)
        view.__name__ = f"{endpoint}_view"
        if require_login:
            view = login_required(view)
        app.add_url_rule(path, endpoint, view)


def register_pages(app):
    @app.route("/health")
    def health():
        return jsonify({"status": "ok"}), 200

    @app.route("/version")
    def version():
        return jsonify(
            {
                "app_version": current_app.config["APP_VERSION"],
                "static_version": current_app.config["STATIC_VERSION"],
                "environment": "production" if current_app.config["IS_PROD"] else "development",
            }
        ), 200

    _register_template_routes(app, PUBLIC_TEMPLATE_ROUTES)
    _register_template_routes(app, PROTECTED_TEMPLATE_ROUTES, require_login=True)
