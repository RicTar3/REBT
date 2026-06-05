from .calculations import validate_tool_id
from .common import (
    as_optional_int,
    as_optional_object,
    as_optional_text,
    as_required_text,
    expect_json_object,
)


def validate_recent_create(payload):
    data = expect_json_object(payload)
    tool_id = None
    if "tool_id" in data and data.get("tool_id") is not None:
        tool_id = validate_tool_id(data.get("tool_id"))

    return {
        "tool_id": tool_id,
        "project_id": as_optional_int(data.get("project_id"), "project_id"),
        "activity_type": as_required_text(data.get("activity_type"), "activity_type", max_length=64),
        "entity_type": as_optional_text(data.get("entity_type"), "entity_type", max_length=64),
        "entity_id": as_optional_int(data.get("entity_id"), "entity_id"),
        "meta_payload": as_optional_object(data.get("meta_payload"), "meta_payload"),
    }
