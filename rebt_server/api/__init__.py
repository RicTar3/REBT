from flask import Blueprint

from .calculations import register_calculation_routes
from .common import register_common_handlers
from .engines import register_engine_routes
from .favorites import register_favorite_routes
from .me import register_me_routes
from .projects import register_project_routes
from .recents import register_recent_routes
from .scenarios import register_scenario_routes


def register_api(app):
    api = Blueprint("api_v1", __name__, url_prefix="/api/v1")
    register_common_handlers(api)
    register_me_routes(api)
    register_project_routes(api)
    register_calculation_routes(api)
    register_scenario_routes(api)
    register_favorite_routes(api)
    register_recent_routes(api)
    register_engine_routes(api)
    app.register_blueprint(api)
