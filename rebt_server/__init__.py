from pathlib import Path

from flask import Flask

from .api import register_api
from .app_config import configure_app
from .auth import register_auth
from .database import register_database
from .pages import register_pages


BASE_DIR = Path(__file__).resolve().parent.parent


def create_app(test_config=None):
    app = Flask(
        __name__,
        template_folder=str(BASE_DIR / "templates"),
        static_folder=str(BASE_DIR / "static"),
    )

    configure_app(app, BASE_DIR)
    if test_config:
        app.config.update(test_config)
    register_database(app)
    register_auth(app)
    register_pages(app)
    register_api(app)
    return app
