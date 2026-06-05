from .common import as_required_choice, as_required_number, expect_json_object


MODE_CHOICES = {"tension", "intensidad", "resistencia"}


def _read_alias(data, *names):
    for name in names:
        if name in data:
            return data.get(name)
    return None


def validate_ohm_input(payload):
    data = expect_json_object(payload)
    mode = as_required_choice(
        _read_alias(data, "mode", "modo", "modoOhm"),
        "mode",
        MODE_CHOICES,
    )

    return {
        "mode": mode,
        "voltage_v": as_required_number(
            _read_alias(data, "voltage_v", "voltage", "u", "inputUOhm", "inputU"),
            "voltage_v",
            min_value=0,
        )
        if mode in {"intensidad", "resistencia"}
        else as_required_number(
            _read_alias(data, "voltage_v", "voltage", "u", "inputUOhm", "inputU"),
            "voltage_v",
            min_value=0,
        )
        if _read_alias(data, "voltage_v", "voltage", "u", "inputUOhm", "inputU") is not None
        else 0.0,
        "current_a": as_required_number(
            _read_alias(data, "current_a", "current", "i", "inputIOhm", "inputI"),
            "current_a",
            min_value=0,
        )
        if mode in {"tension", "resistencia"}
        else as_required_number(
            _read_alias(data, "current_a", "current", "i", "inputIOhm", "inputI"),
            "current_a",
            min_value=0,
        )
        if _read_alias(data, "current_a", "current", "i", "inputIOhm", "inputI") is not None
        else 0.0,
        "resistance_ohm": as_required_number(
            _read_alias(data, "resistance_ohm", "resistance", "r", "inputROhm", "inputR"),
            "resistance_ohm",
            min_value=0,
        )
        if mode in {"tension", "intensidad"}
        else as_required_number(
            _read_alias(data, "resistance_ohm", "resistance", "r", "inputROhm", "inputR"),
            "resistance_ohm",
            min_value=0,
        )
        if _read_alias(data, "resistance_ohm", "resistance", "r", "inputROhm", "inputR") is not None
        else 0.0,
    }
