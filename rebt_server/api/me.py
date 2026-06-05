from flask import g, jsonify

from ..auth import get_csrf_token


def register_me_routes(api):
    @api.get("/me")
    def me():
        user = g.get("user")
        return jsonify(
            {
                "authenticated": user is not None,
                "user": None
                if user is None
                else {
                    "id": user["id"],
                    "username": user["username"],
                },
                "capabilities": {
                    "saved_work": user is not None,
                    "cloud_sync": user is not None,
                },
                "csrf_token": get_csrf_token(),
            }
        )
