from flask import jsonify

from ..validators import ValidationError


def error_response(message, status_code=400, error_code="bad_request"):
    return (
        jsonify(
            {
                "error": error_code,
                "message": message,
            }
        ),
        status_code,
    )


def register_common_handlers(blueprint):
    @blueprint.errorhandler(ValidationError)
    def handle_validation_error(error):
        return error_response(str(error), 400, "validation_error")
