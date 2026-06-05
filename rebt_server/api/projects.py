from flask import Blueprint, g, jsonify, request

from ..auth import api_login_required
from ..repositories import projects_repo
from ..validators.common import as_optional_bool
from ..validators.projects import validate_project_create, validate_project_update
from .common import error_response


def register_project_routes(api: Blueprint):
    @api.get("/projects")
    @api_login_required
    def list_projects():
        archived = as_optional_bool(request.args.get("archived"), "archived")
        items = projects_repo.list_projects(g.user["id"])
        if archived is not None:
            items = [item for item in items if item["is_archived"] is archived]
        return jsonify({"items": items})

    @api.post("/projects")
    @api_login_required
    def create_project():
        project = projects_repo.create_project(
            g.user["id"],
            validate_project_create(request.get_json(silent=True)),
        )
        return jsonify({"item": project}), 201

    @api.get("/projects/<int:project_id>")
    @api_login_required
    def get_project(project_id):
        project = projects_repo.get_project(g.user["id"], project_id)
        if project is None:
            return error_response("Project not found.", 404, "not_found")
        return jsonify({"item": project})

    @api.patch("/projects/<int:project_id>")
    @api_login_required
    def update_project(project_id):
        if projects_repo.get_project(g.user["id"], project_id) is None:
            return error_response("Project not found.", 404, "not_found")

        project = projects_repo.update_project(
            g.user["id"],
            project_id,
            validate_project_update(request.get_json(silent=True)),
        )
        return jsonify({"item": project})

    @api.delete("/projects/<int:project_id>")
    @api_login_required
    def delete_project(project_id):
        if not projects_repo.delete_project(g.user["id"], project_id):
            return error_response("Project not found.", 404, "not_found")
        return ("", 204)
