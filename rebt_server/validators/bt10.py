from .common import (
    ValidationError,
    as_optional_number,
    as_required_choice,
    expect_json_object,
)


GP_UNIT_CHOICES = {"w", "cv"}
LIGHTING_TYPE_CHOICES = {"normal", "descarga"}
GARAGE_VENTILATION_CHOICES = {"natural", "forzada"}
VE_MODE_CHOICES = {"sin", "con"}


def _read_alias(data, *names):
    for name in names:
        if name in data:
            return data.get(name)
    return None


def _as_object(value, field_name):
    if value is None:
        return {}
    if not isinstance(value, dict):
        raise ValidationError(f"{field_name} must be an object.")
    return value


def _as_list(value, field_name):
    if value is None:
        return []
    if not isinstance(value, list):
        raise ValidationError(f"{field_name} must be an array.")
    return value


def _normalize_vivienda_groups(value, field_name):
    groups = []
    for index, item in enumerate(_as_list(value, field_name), start=1):
        row = expect_json_object(item)
        groups.append(
            {
                "count": as_optional_number(
                    _read_alias(row, "count", "cantidad", "n"),
                    f"{field_name}[{index}].count",
                    min_value=0,
                )
                or 0.0,
                "power": as_optional_number(
                    _read_alias(row, "power", "potencia", "p"),
                    f"{field_name}[{index}].power",
                    min_value=0,
                )
                or 0.0,
            }
        )
    return groups


def _normalize_ascensores(value, field_name):
    entries = []
    for index, item in enumerate(_as_list(value, field_name), start=1):
        if isinstance(item, dict):
            row = item
            power_kw = as_optional_number(
                _read_alias(row, "power_kw", "kw", "power", "potencia"),
                f"{field_name}[{index}].power_kw",
                min_value=0,
            )
        else:
            power_kw = as_optional_number(
                item,
                f"{field_name}[{index}]",
                min_value=0,
            )
        entries.append({"power_kw": power_kw or 0.0})
    return entries


def _normalize_grupo_presion(value, field_name):
    entries = []
    for index, item in enumerate(_as_list(value, field_name), start=1):
        row = expect_json_object(item)
        entries.append(
            {
                "power": as_optional_number(
                    _read_alias(row, "power", "potencia", "value"),
                    f"{field_name}[{index}].power",
                    min_value=0,
                )
                or 0.0,
                "unit": as_required_choice(
                    (_read_alias(row, "unit", "unidad") or "w"),
                    f"{field_name}[{index}].unit",
                    GP_UNIT_CHOICES,
                ),
            }
        )
    return entries


def _normalize_alumbrado(value, field_name):
    entries = []
    for index, item in enumerate(_as_list(value, field_name), start=1):
        row = expect_json_object(item)
        entries.append(
            {
                "area": as_optional_number(
                    _read_alias(row, "area", "superficie"),
                    f"{field_name}[{index}].area",
                    min_value=0,
                )
                or 0.0,
                "coefficient": as_optional_number(
                    _read_alias(row, "coefficient", "coef", "coeficiente"),
                    f"{field_name}[{index}].coefficient",
                    min_value=0,
                )
                or 0.0,
                "lighting_type": as_required_choice(
                    (_read_alias(row, "lighting_type", "type", "tipo") or "normal"),
                    f"{field_name}[{index}].lighting_type",
                    LIGHTING_TYPE_CHOICES,
                ),
            }
        )
    return entries


def _normalize_locales(value, field_name):
    rows = []
    for index, item in enumerate(_as_list(value, field_name), start=1):
        row = expect_json_object(item)
        rows.append(
            {
                "area": as_optional_number(
                    _read_alias(row, "area", "superficie"),
                    f"{field_name}[{index}].area",
                    min_value=0,
                )
                or 0.0,
            }
        )
    return rows


def _normalize_garaje(value, field_name):
    rows = []
    for index, item in enumerate(_as_list(value, field_name), start=1):
        row = expect_json_object(item)
        ventilation_value = _read_alias(row, "ventilation", "ventilacion", "tipo")
        factor_value = as_optional_number(
            _read_alias(row, "factor", "k", "coef"),
            f"{field_name}[{index}].factor",
            min_value=0,
        )

        if ventilation_value in GARAGE_VENTILATION_CHOICES:
            ventilation = ventilation_value
        elif factor_value == 10:
            ventilation = "natural"
        elif factor_value == 20:
            ventilation = "forzada"
        else:
            ventilation = "natural"

        rows.append(
            {
                "area": as_optional_number(
                    _read_alias(row, "area", "superficie"),
                    f"{field_name}[{index}].area",
                    min_value=0,
                )
                or 0.0,
                "ventilation": ventilation,
            }
        )
    return rows


def _normalize_vehiculos(value, field_name):
    row = _as_object(value, field_name)
    return {
        "places": as_optional_number(
            _read_alias(row, "places", "plazas"),
            f"{field_name}.places",
            min_value=0,
        )
        or 0.0,
        "mode": as_required_choice(
            (_read_alias(row, "mode", "modo") or "sin"),
            f"{field_name}.mode",
            VE_MODE_CHOICES,
        ),
    }


def validate_bt10_input(payload):
    data = expect_json_object(payload)
    viviendas = _as_object(_read_alias(data, "viviendas", "dwellings"), "viviendas")

    return {
        "viviendas": {
            "ks": as_optional_number(
                _read_alias(viviendas, "ks", "simultaneity", "coeficiente"),
                "viviendas.ks",
                min_value=0,
            ),
            "basic_groups": _normalize_vivienda_groups(
                _read_alias(viviendas, "basic_groups", "grupos_basicos", "basic"),
                "viviendas.basic_groups",
            ),
            "elevated_groups": _normalize_vivienda_groups(
                _read_alias(viviendas, "elevated_groups", "grupos_elevados", "elevated"),
                "viviendas.elevated_groups",
            ),
        },
        "ascensores": _normalize_ascensores(
            _read_alias(data, "ascensores", "elevators"),
            "ascensores",
        ),
        "grupo_presion": _normalize_grupo_presion(
            _read_alias(data, "grupo_presion", "pressure_groups", "gp"),
            "grupo_presion",
        ),
        "alumbrado": _normalize_alumbrado(
            _read_alias(data, "alumbrado", "lighting"),
            "alumbrado",
        ),
        "locales": _normalize_locales(
            _read_alias(data, "locales", "premises"),
            "locales",
        ),
        "garaje": _normalize_garaje(
            _read_alias(data, "garaje", "garage"),
            "garaje",
        ),
        "vehiculos": _normalize_vehiculos(
            _read_alias(data, "vehiculos", "vehicles"),
            "vehiculos",
        ),
    }
