from .common import as_optional_number, expect_json_object


def _read_alias(data, *names):
    for name in names:
        if name in data:
            return data.get(name)
    return None


def validate_fusible_input(payload):
    data = expect_json_object(payload)
    return {
        "ib": as_optional_number(
            _read_alias(data, "ib", "Ib", "current", "circuit_current"),
            "ib",
            min_value=0,
        ),
        "nominal_current": as_optional_number(
            _read_alias(data, "nominal_current", "in", "In", "inn", "fusible_current"),
            "nominal_current",
            min_value=0,
        ),
        "iz": as_optional_number(
            _read_alias(data, "iz", "Iz", "admissible_current"),
            "iz",
            min_value=0,
        ),
    }
