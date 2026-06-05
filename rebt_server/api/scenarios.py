from flask import Blueprint, g, jsonify, request

from ..auth import api_login_required
from ..repositories import projects_repo, scenarios_repo
from ..validators.calculations import validate_tool_id
from ..validators.common import ValidationError, as_optional_int
from ..validators.scenarios import validate_scenario_create, validate_scenario_update
from .common import error_response


def _ensure_project_access(user_id, project_id):
    if project_id is None:
        return
    if projects_repo.get_project(user_id, project_id) is None:
        raise ValidationError("project_id does not belong to the current user.")


def register_scenario_routes(api: Blueprint):
    @api.get("/scenarios")
    @api_login_required
    def list_scenarios():
        filters = {
            "tool_id": None,
            "project_id": as_optional_int(request.args.get("project_id"), "project_id"),
            "limit": as_optional_int(request.args.get("limit"), "limit") or 50,
        }
        if filters["limit"] > 100:
            raise ValidationError("limit must be 100 or fewer.")

        tool_id = request.args.get("tool_id")
        if tool_id:
            filters["tool_id"] = validate_tool_id(tool_id)

        return jsonify({"items": scenarios_repo.list_scenarios(g.user["id"], filters)})

    @api.post("/scenarios")
    @api_login_required
    def create_scenario():
        scenario_data = validate_scenario_create(request.get_json(silent=True))
        _ensure_project_access(g.user["id"], scenario_data["project_id"])
        scenario = scenarios_repo.create_scenario(g.user["id"], scenario_data)
        return jsonify({"item": scenario}), 201

    @api.get("/scenarios/<int:scenario_id>")
    @api_login_required
    def get_scenario(scenario_id):
        scenario = scenarios_repo.get_scenario(g.user["id"], scenario_id)
        if scenario is None:
            return error_response("Scenario not found.", 404, "not_found")
        return jsonify({"item": scenario})

    @api.patch("/scenarios/<int:scenario_id>")
    @api_login_required
    def update_scenario(scenario_id):
        if scenarios_repo.get_scenario(g.user["id"], scenario_id) is None:
            return error_response("Scenario not found.", 404, "not_found")

        updates = validate_scenario_update(request.get_json(silent=True))
        if "project_id" in updates:
            _ensure_project_access(g.user["id"], updates["project_id"])

        scenario = scenarios_repo.update_scenario(g.user["id"], scenario_id, updates)
        return jsonify({"item": scenario})

    @api.delete("/scenarios/<int:scenario_id>")
    @api_login_required
    def delete_scenario(scenario_id):
        if not scenarios_repo.delete_scenario(g.user["id"], scenario_id):
            return error_response("Scenario not found.", 404, "not_found")
        return ("", 204)
