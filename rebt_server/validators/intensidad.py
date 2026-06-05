from .common import (
    as_optional_bool,
    as_optional_int,
    as_optional_number,
    as_required_choice,
    as_required_number,
    expect_json_object,
)


MODE_CHOICES = {"intensidad", "potencia"}
SYSTEM_CHOICES = {"mono", "tri"}
LOAD_TYPE_CHOICES = {"resistiva", "motor"}
INSTALLATION_METHOD_CHOICES = {"A", "B", "C"}


def _read_alias(data, *names):
    for name in names:
        if name in data:
            return data.get(name)
    return None


def validate_intensidad_input(payload):
    data = expect_json_object(payload)
    mode = as_required_choice(
        _read_alias(data, "mode", "modo", "modoCalculo"),
        "mode",
        MODE_CHOICES,
    )

    return {
        "mode": mode,
        "system": as_required_choice(
            _read_alias(data, "system", "sistema"),
            "system",
            SYSTEM_CHOICES,
        ),
        "power_w": as_required_number(
            _read_alias(data, "power_w", "power", "potencia", "p", "intP"),
            "power_w",
            min_value=0,
        )
        if mode == "intensidad"
        else as_optional_number(
            _read_alias(data, "power_w", "power", "potencia", "p", "intP"),
            "power_w",
            min_value=0,
        ),
        "current_a": as_required_number(
            _read_alias(data, "current_a", "current", "intensidad", "i", "intI"),
            "current_a",
            min_value=0,
        )
        if mode == "potencia"
        else as_optional_number(
            _read_alias(data, "current_a", "current", "intensidad", "i", "intI"),
            "current_a",
            min_value=0,
        ),
        "voltage_v": as_required_number(
            _read_alias(data, "voltage_v", "voltage", "tension", "u", "intU"),
            "voltage_v",
            min_value=0,
        ),
        "cos_phi": as_optional_number(
            _read_alias(data, "cos_phi", "cosphi", "cos", "factor_potencia"),
            "cos_phi",
            min_value=0,
        ),
        "efficiency": as_optional_number(
            _read_alias(data, "efficiency", "eta", "rendimiento"),
            "efficiency",
            min_value=0,
        ),
        "include_efficiency": as_optional_bool(
            _read_alias(data, "include_efficiency", "incluir_eta", "incluirEta"),
            "include_efficiency",
        ),
        "advanced_enabled": as_optional_bool(
            _read_alias(data, "advanced_enabled", "advanced", "otros_parametros", "otrosParametros"),
            "advanced_enabled",
        ),
        "load_type": as_required_choice(
            _read_alias(data, "load_type", "tipo_carga", "tipoCarga") or "resistiva",
            "load_type",
            LOAD_TYPE_CHOICES,
        ),
        "installation_method": as_required_choice(
            _read_alias(data, "installation_method", "metodo_instalacion", "metodoInstalacion") or "B",
            "installation_method",
            INSTALLATION_METHOD_CHOICES,
        ),
        "grouping": as_optional_int(
            _read_alias(data, "grouping", "agrupamiento"),
            "grouping",
            min_value=1,
        )
        or 1,
    }
