from ..tool_catalog import has_tool
from .common import (
    ValidationError,
    as_optional_bool,
    as_optional_int,
    as_optional_text,
    as_required_object,
    as_required_text,
    expect_json_object,
)


def validate_tool_id(tool_id):
    normalized = as_required_text(tool_id, "tool_id", max_length=80)
    if not has_tool(normalized):
        raise ValidationError("tool_id does not exist in the shared catalog.")
    return normalized


def validate_calculation_create(payload):
    data = expect_json_object(payload)
    return {
        "tool_id": validate_tool_id(data.get("tool_id")),
        "project_id": as_optional_int(data.get("project_id"), "project_id"),
        "title": as_required_text(data.get("title"), "title", max_length=160),
        "input_payload": as_required_object(data.get("input_payload"), "input_payload"),
        "result_payload": as_required_object(data.get("result_payload"), "result_payload"),
        "summary_text": as_optional_text(data.get("summary_text"), "summary_text", max_length=4000),
        "is_pinned": bool(as_optional_bool(data.get("is_pinned"), "is_pinned") or False),
    }


def validate_calculation_update(payload):
    data = expect_json_object(payload)
    updates = {}

    if "tool_id" in data:
        updates["tool_id"] = validate_tool_id(data.get("tool_id"))
    if "project_id" in data:
        updates["project_id"] = as_optional_int(data.get("project_id"), "project_id")
    if "title" in data:
        updates["title"] = as_required_text(data.get("title"), "title", max_length=160)
    if "input_payload" in data:
        updates["input_payload"] = as_required_object(data.get("input_payload"), "input_payload")
    if "result_payload" in data:
        updates["result_payload"] = as_required_object(data.get("result_payload"), "result_payload")
    if "summary_text" in data:
        updates["summary_text"] = as_optional_text(
            data.get("summary_text"),
            "summary_text",
            max_length=4000,
        )
    if "is_pinned" in data:
        updates["is_pinned"] = bool(as_optional_bool(data.get("is_pinned"), "is_pinned"))

    if not updates:
        raise ValidationError("At least one updatable calculation field is required.")

    return updates
