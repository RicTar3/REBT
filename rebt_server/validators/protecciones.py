from .common import (
    ValidationError,
    as_optional_number,
    as_optional_object,
    as_required_choice,
    expect_json_object,
)


MODE_CHOICES = {"potencia", "intensidad"}
SYSTEM_CHOICES = {"mono", "tri"}
SCHEME_CHOICES = {"TT", "TN"}
USE_CHOICES = {
    "iluminacion",
    "tomas",
    "general",
    "motor",
    "climatizacion",
    "variador",
    "ve",
}
DIFF_ROLE_CHOICES = {"personas", "selectivo", "incendio", "no"}
LOCATION_CHOICES = {"final", "cabecera"}
CURVE_OVERRIDE_CHOICES = {"auto", "B", "C", "D"}
DIFF_TYPE_OVERRIDE_CHOICES = {"auto", "A", "F", "B"}
DIFF_SELECTIVITY_CHOICES = {"auto", "estandar", "selectivo"}


def _read_alias(data, *names):
    for name in names:
        if name in data:
            return data.get(name)
    return None


def validate_protecciones_input(payload):
    data = expect_json_object(payload)
    advanced = as_optional_object(data.get("advanced"), "advanced") or {}

    mode = as_required_choice(data.get("mode"), "mode", MODE_CHOICES)
    normalized = {
        "mode": mode,
        "system": as_required_choice(data.get("system"), "system", SYSTEM_CHOICES),
        "use": as_required_choice(
            _read_alias(data, "use", "circuit_use"),
            "use",
            USE_CHOICES,
        ),
        "scheme": as_required_choice(data.get("scheme"), "scheme", SCHEME_CHOICES),
        "diff_role": as_required_choice(
            _read_alias(data, "diff_role", "differential_role"),
            "diff_role",
            DIFF_ROLE_CHOICES,
        ),
        "power": as_optional_number(_read_alias(data, "power", "p"), "power", min_value=0),
        "current": as_optional_number(_read_alias(data, "current", "ib"), "current", min_value=0),
        "voltage": as_optional_number(_read_alias(data, "voltage", "u"), "voltage", min_value=0),
        "cos_phi": as_optional_number(
            _read_alias(data, "cos_phi", "cosPhi", "cosfi"),
            "cos_phi",
            min_value=0,
        ),
        "efficiency": as_optional_number(
            _read_alias(data, "efficiency", "eta"),
            "efficiency",
            min_value=0,
        ),
        "iz": as_optional_number(data.get("iz"), "iz", min_value=0),
        "ik": as_optional_number(data.get("ik"), "ik", min_value=0),
        "ra": as_optional_number(data.get("ra"), "ra", min_value=0),
        "ul": as_optional_number(data.get("ul"), "ul", min_value=0),
        "advanced": {
            "location": as_required_choice(
                _read_alias(advanced, "location", "ubicacion"),
                "advanced.location",
                LOCATION_CHOICES,
            )
            if advanced or "location" in data
            else as_required_choice("final", "advanced.location", LOCATION_CHOICES),
            "curve_override": as_required_choice(
                _read_alias(advanced, "curve_override", "curve", "curva"),
                "advanced.curve_override",
                CURVE_OVERRIDE_CHOICES,
            )
            if advanced or "curve_override" in data
            else as_required_choice("auto", "advanced.curve_override", CURVE_OVERRIDE_CHOICES),
            "diff_type_override": as_required_choice(
                _read_alias(advanced, "diff_type_override", "diff_type", "tipo"),
                "advanced.diff_type_override",
                DIFF_TYPE_OVERRIDE_CHOICES,
            )
            if advanced or "diff_type_override" in data
            else as_required_choice("auto", "advanced.diff_type_override", DIFF_TYPE_OVERRIDE_CHOICES),
            "diff_sensitivity_override": as_optional_number(
                _read_alias(
                    advanced,
                    "diff_sensitivity_override",
                    "diff_sensitivity",
                    "sensibilidad",
                ),
                "advanced.diff_sensitivity_override",
                min_value=0,
            ),
            "diff_selectivity": as_required_choice(
                _read_alias(advanced, "diff_selectivity", "selectivity", "selectividad"),
                "advanced.diff_selectivity",
                DIFF_SELECTIVITY_CHOICES,
            )
            if advanced or "diff_selectivity" in data
            else as_required_choice("auto", "advanced.diff_selectivity", DIFF_SELECTIVITY_CHOICES),
        },
    }

    if mode == "potencia":
        required_fields = ("power", "voltage", "cos_phi", "efficiency")
    else:
        required_fields = ("current",)

    missing = [field_name for field_name in required_fields if not (normalized[field_name] and normalized[field_name] > 0)]
    if missing:
        raise ValidationError(
            "Missing positive values for: " + ", ".join(missing) + "."
        )

    return normalized
