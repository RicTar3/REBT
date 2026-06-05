from .common import (
    ValidationError,
    as_optional_bool,
    as_optional_text,
    as_required_text,
    expect_json_object,
)


def validate_project_create(payload):
    data = expect_json_object(payload)
    return {
        "name": as_required_text(data.get("name"), "name", max_length=120),
        "site_name": as_optional_text(data.get("site_name"), "site_name", max_length=120),
        "description": as_optional_text(data.get("description"), "description", max_length=2000),
        "is_archived": bool(as_optional_bool(data.get("is_archived"), "is_archived") or False),
    }


def validate_project_update(payload):
    data = expect_json_object(payload)
    updates = {}

    if "name" in data:
        updates["name"] = as_required_text(data.get("name"), "name", max_length=120)
    if "site_name" in data:
        updates["site_name"] = as_optional_text(data.get("site_name"), "site_name", max_length=120)
    if "description" in data:
        updates["description"] = as_optional_text(
            data.get("description"),
            "description",
            max_length=2000,
        )
    if "is_archived" in data:
        updates["is_archived"] = bool(as_optional_bool(data.get("is_archived"), "is_archived"))

    if not updates:
        raise ValidationError("At least one updatable project field is required.")

    return updates
