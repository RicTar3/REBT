from flask import Blueprint, g, jsonify, request

from ..auth import api_login_required
from ..repositories import calculations_repo, projects_repo
from ..validators.calculations import (
    validate_calculation_create,
    validate_calculation_update,
    validate_tool_id,
)
from ..validators.common import ValidationError, as_optional_bool, as_optional_int
from .common import error_response


def _ensure_project_access(user_id, project_id):
    if project_id is None:
        return
    if projects_repo.get_project(user_id, project_id) is None:
        raise ValidationError("project_id does not belong to the current user.")


def register_calculation_routes(api: Blueprint):
    @api.get("/calculations")
    @api_login_required
    def list_calculations():
        filters = {
            "tool_id": None,
            "project_id": as_optional_int(request.args.get("project_id"), "project_id"),
            "pinned": as_optional_bool(request.args.get("pinned"), "pinned"),
            "limit": as_optional_int(request.args.get("limit"), "limit") or 50,
        }
        if filters["limit"] > 100:
            raise ValidationError("limit must be 100 or fewer.")

        tool_id = request.args.get("tool_id")
        if tool_id:
            filters["tool_id"] = validate_tool_id(tool_id)

        return jsonify({"items": calculations_repo.list_calculations(g.user["id"], filters)})

    @api.post("/calculations")
    @api_login_required
    def create_calculation():
        calculation_data = validate_calculation_create(request.get_json(silent=True))
        _ensure_project_access(g.user["id"], calculation_data["project_id"])
        calculation = calculations_repo.create_calculation(g.user["id"], calculation_data)
        return jsonify({"item": calculation}), 201

    @api.get("/calculations/<int:calculation_id>")
    @api_login_required
    def get_calculation(calculation_id):
        calculation = calculations_repo.get_calculation(g.user["id"], calculation_id)
        if calculation is None:
            return error_response("Calculation not found.", 404, "not_found")
        return jsonify({"item": calculation})

    @api.patch("/calculations/<int:calculation_id>")
    @api_login_required
    def update_calculation(calculation_id):
        if calculations_repo.get_calculation(g.user["id"], calculation_id) is None:
            return error_response("Calculation not found.", 404, "not_found")

        updates = validate_calculation_update(request.get_json(silent=True))
        if "project_id" in updates:
            _ensure_project_access(g.user["id"], updates["project_id"])

        calculation = calculations_repo.update_calculation(g.user["id"], calculation_id, updates)
        return jsonify({"item": calculation})

    @api.delete("/calculations/<int:calculation_id>")
    @api_login_required
    def delete_calculation(calculation_id):
        if not calculations_repo.delete_calculation(g.user["id"], calculation_id):
            return error_response("Calculation not found.", 404, "not_found")
        return ("", 204)
