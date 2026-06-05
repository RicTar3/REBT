from flask import Blueprint, g, jsonify, request

from ..auth import api_login_required
from ..repositories import projects_repo, recents_repo
from ..validators.common import ValidationError, as_optional_int, as_optional_text
from ..validators.recents import validate_recent_create


def register_recent_routes(api: Blueprint):
    @api.get("/recents")
    @api_login_required
    def list_recent_activity():
        limit = as_optional_int(request.args.get("limit"), "limit") or 8
        if limit > 100:
            raise ValidationError("limit must be 100 or fewer.")

        activity_type = as_optional_text(request.args.get("activity_type"), "activity_type", max_length=64)
        items = recents_repo.list_recent_activity(
            g.user["id"],
            activity_type=activity_type,
            limit=limit,
        )
        return jsonify({"items": items})

    @api.post("/recents")
    @api_login_required
    def create_recent_activity():
        recent_data = validate_recent_create(request.get_json(silent=True))
        if recent_data["project_id"] is not None and projects_repo.get_project(
            g.user["id"],
            recent_data["project_id"],
        ) is None:
            raise ValidationError("project_id does not belong to the current user.")

        item = recents_repo.create_recent_activity(g.user["id"], recent_data)
        return jsonify({"item": item}), 201
