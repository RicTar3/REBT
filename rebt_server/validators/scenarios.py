from .calculations import validate_tool_id
from .common import (
    ValidationError,
    as_optional_int,
    as_optional_text,
    as_required_object,
    as_required_text,
    expect_json_object,
)


def validate_scenario_create(payload):
    data = expect_json_object(payload)
    return {
        "tool_id": validate_tool_id(data.get("tool_id")),
        "project_id": as_optional_int(data.get("project_id"), "project_id"),
        "name": as_required_text(data.get("name"), "name", max_length=160),
        "state_payload": as_required_object(data.get("state_payload"), "state_payload"),
        "context_signature": as_optional_text(
            data.get("context_signature"),
            "context_signature",
            max_length=500,
        ),
    }


def validate_scenario_update(payload):
    data = expect_json_object(payload)
    updates = {}

    if "tool_id" in data:
        updates["tool_id"] = validate_tool_id(data.get("tool_id"))
    if "project_id" in data:
        updates["project_id"] = as_optional_int(data.get("project_id"), "project_id")
    if "name" in data:
        updates["name"] = as_required_text(data.get("name"), "name", max_length=160)
    if "state_payload" in data:
        updates["state_payload"] = as_required_object(data.get("state_payload"), "state_payload")
    if "context_signature" in data:
        updates["context_signature"] = as_optional_text(
            data.get("context_signature"),
            "context_signature",
            max_length=500,
        )

    if not updates:
        raise ValidationError("At least one updatable scenario field is required.")

    return updates
