from .common import as_optional_number, as_required_choice, expect_json_object


MODE_CHOICES = {"verificacion", "pro"}
TERRAIN_CHOICES = {"organico", "arena", "caliza", "grava"}
LIGHTNING_CHOICES = {"sin", "con"}


def _read_alias(data, *names):
    for name in names:
        if name in data:
            return data.get(name)
    return None


def validate_tierra_input(payload):
    data = expect_json_object(payload)
    return {
        "mode": as_required_choice(
            _read_alias(data, "mode", "modo"),
            "mode",
            MODE_CHOICES,
        ),
        "terrain": as_required_choice(
            _read_alias(data, "terrain", "terreno"),
            "terrain",
            TERRAIN_CHOICES,
        ),
        "lightning_mode": as_required_choice(
            _read_alias(data, "lightning_mode", "pararrayos", "lightning"),
            "lightning_mode",
            LIGHTNING_CHOICES,
        ),
        "length": as_optional_number(
            _read_alias(data, "length", "longitud", "l"),
            "length",
            min_value=0,
        ),
        "target_rt": as_optional_number(
            _read_alias(data, "target_rt", "objetivo_rt", "objetivoRt"),
            "target_rt",
            min_value=0,
        ),
    }
