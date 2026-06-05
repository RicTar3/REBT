from .common import (
    as_optional_int,
    as_optional_number,
    as_required_choice,
    expect_json_object,
)


MODE_CHOICES = {"caida", "ufinal", "seccion", "uinicio"}
SYSTEM_CHOICES = {"mono", "tri"}
DROP_TYPE_CHOICES = {"voltios", "porcentaje"}
MATERIAL_CHOICES = {"cobre", "aluminio"}
METHOD_CHOICES = {"A", "B", "C"}
SERVICE_CHOICES = {"normal", "continuo"}


def _read_alias(data, *names):
    for name in names:
        if name in data:
            return data.get(name)
    return None


def validate_seccion_input(payload):
    data = expect_json_object(payload)
    return {
        "mode": as_required_choice(
            _read_alias(data, "mode", "buscar"),
            "mode",
            MODE_CHOICES,
        ),
        "system": as_required_choice(
            _read_alias(data, "system", "sistema"),
            "system",
            SYSTEM_CHOICES,
        ),
        "length": as_optional_number(_read_alias(data, "length", "l", "len"), "length", min_value=0),
        "power": as_optional_number(_read_alias(data, "power", "p", "pow"), "power", min_value=0),
        "voltage": as_optional_number(_read_alias(data, "voltage", "u", "volt"), "voltage", min_value=0),
        "section": as_optional_number(_read_alias(data, "section", "s", "sec"), "section", min_value=0),
        "drop_value": as_optional_number(
            _read_alias(data, "drop_value", "drop", "caida"),
            "drop_value",
            min_value=0,
        ),
        "drop_type": as_required_choice(
            _read_alias(data, "drop_type", "tipoCaida"),
            "drop_type",
            DROP_TYPE_CHOICES,
        )
        if ("drop_type" in data or "tipoCaida" in data)
        else "voltios",
        "material": as_required_choice(
            _read_alias(data, "material", "mat"),
            "material",
            MATERIAL_CHOICES,
        )
        if ("material" in data or "mat" in data)
        else "cobre",
        "temperature": as_optional_number(
            _read_alias(data, "temperature", "temp"),
            "temperature",
        ),
        "gamma_input": as_optional_number(
            _read_alias(data, "gamma_input", "gamma", "convGammaMain"),
            "gamma_input",
            min_value=0,
        ),
        "rho_input": as_optional_number(
            _read_alias(data, "rho_input", "rho", "convRhoMain"),
            "rho_input",
            min_value=0,
        ),
        "alpha_input": as_optional_number(
            _read_alias(data, "alpha_input", "alpha"),
            "alpha_input",
            min_value=0,
        ),
        "installation_method": as_required_choice(
            _read_alias(data, "installation_method", "metodo", "metodoInstalacion"),
            "installation_method",
            METHOD_CHOICES,
        )
        if (
            "installation_method" in data
            or "metodo" in data
            or "metodoInstalacion" in data
        )
        else "B",
        "grouping": as_optional_int(
            _read_alias(data, "grouping", "agrupamiento"),
            "grouping",
            min_value=1,
        )
        or 1,
        "simultaneity": as_optional_number(
            _read_alias(data, "simultaneity", "simultaneidad"),
            "simultaneity",
            min_value=0,
        ),
        "service": as_required_choice(
            _read_alias(data, "service", "servicio"),
            "service",
            SERVICE_CHOICES,
        )
        if ("service" in data or "servicio" in data)
        else "normal",
    }
