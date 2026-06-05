from flask import Blueprint, g, jsonify, request

from ..auth import api_login_required
from ..repositories import favorites_repo
from ..tool_catalog import has_tool
from ..validators.common import as_optional_int, expect_json_object
from .common import error_response


def register_favorite_routes(api: Blueprint):
    @api.get("/favorites/tools")
    @api_login_required
    def list_favorite_tools():
        return jsonify({"items": favorites_repo.list_favorite_tools(g.user["id"])})

    @api.put("/favorites/tools/<tool_id>")
    @api_login_required
    def save_favorite_tool(tool_id):
        if not has_tool(tool_id):
            return error_response("Tool not found in catalog.", 404, "not_found")

        payload = request.get_json(silent=True)
        if payload is None:
            payload = {}
        expect_json_object(payload)
        sort_order = as_optional_int(payload.get("sort_order"), "sort_order", min_value=0) or 0
        item = favorites_repo.upsert_favorite_tool(g.user["id"], tool_id, sort_order=sort_order)
        return jsonify({"item": item})

    @api.delete("/favorites/tools/<tool_id>")
    @api_login_required
    def delete_favorite_tool(tool_id):
        if not favorites_repo.delete_favorite_tool(g.user["id"], tool_id):
            return error_response("Favorite tool not found.", 404, "not_found")
        return ("", 204)
