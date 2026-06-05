from .common import as_optional_number, as_required_choice, as_required_number, expect_json_object


POWER_UNIT_CHOICES = {"W", "kW"}
TIME_UNIT_CHOICES = {"h", "min"}


def _read_alias(data, *names):
    for name in names:
        if name in data:
            return data.get(name)
    return None


def validate_consumo_input(payload):
    data = expect_json_object(payload)
    return {
        "power_value": as_required_number(
            _read_alias(data, "power_value", "power", "potencia", "potencia_input"),
            "power_value",
            min_value=0,
        ),
        "power_unit": as_required_choice(
            _read_alias(data, "power_unit", "unidad_potencia", "unidadPotencia"),
            "power_unit",
            POWER_UNIT_CHOICES,
        ),
        "time_value": as_required_number(
            _read_alias(data, "time_value", "time", "tiempo", "tiempo_input"),
            "time_value",
            min_value=0,
        ),
        "time_unit": as_required_choice(
            _read_alias(data, "time_unit", "unidad_tiempo", "unidadTiempo"),
            "time_unit",
            TIME_UNIT_CHOICES,
        ),
        "price_per_kwh": as_optional_number(
            _read_alias(data, "price_per_kwh", "precio", "price"),
            "price_per_kwh",
            min_value=0,
        )
        or 0.0,
    }
