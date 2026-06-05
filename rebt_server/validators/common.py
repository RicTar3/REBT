class ValidationError(ValueError):
    pass


def expect_json_object(payload):
    if not isinstance(payload, dict):
        raise ValidationError("JSON body must be an object.")
    return payload


def as_required_text(value, field_name, max_length=255):
    if not isinstance(value, str):
        raise ValidationError(f"{field_name} must be a string.")
    normalized = value.strip()
    if not normalized:
        raise ValidationError(f"{field_name} is required.")
    if len(normalized) > max_length:
        raise ValidationError(f"{field_name} must be {max_length} characters or fewer.")
    return normalized


def as_optional_text(value, field_name, max_length=2000):
    if value is None:
        return None
    if not isinstance(value, str):
        raise ValidationError(f"{field_name} must be a string.")
    normalized = value.strip()
    if not normalized:
        return None
    if len(normalized) > max_length:
        raise ValidationError(f"{field_name} must be {max_length} characters or fewer.")
    return normalized


def as_optional_int(value, field_name, min_value=1):
    if value is None or value == "":
        return None
    if isinstance(value, bool):
        raise ValidationError(f"{field_name} must be an integer.")
    try:
        parsed = int(value)
    except (TypeError, ValueError) as exc:
        raise ValidationError(f"{field_name} must be an integer.") from exc
    if parsed < min_value:
        raise ValidationError(f"{field_name} must be >= {min_value}.")
    return parsed


def as_optional_number(value, field_name, min_value=None):
    if value is None or value == "":
        return None
    if isinstance(value, bool):
        raise ValidationError(f"{field_name} must be a number.")
    try:
        parsed = float(value)
    except (TypeError, ValueError) as exc:
        raise ValidationError(f"{field_name} must be a number.") from exc
    if min_value is not None and parsed < min_value:
        raise ValidationError(f"{field_name} must be >= {min_value}.")
    return parsed


def as_required_number(value, field_name, min_value=None):
    parsed = as_optional_number(value, field_name, min_value=min_value)
    if parsed is None:
        raise ValidationError(f"{field_name} is required.")
    return parsed


def as_optional_bool(value, field_name):
    if value is None:
        return None
    if isinstance(value, bool):
        return value
    if isinstance(value, int) and value in (0, 1):
        return bool(value)
    if isinstance(value, str):
        normalized = value.strip().lower()
        if normalized in {"true", "1", "yes"}:
            return True
        if normalized in {"false", "0", "no"}:
            return False
    raise ValidationError(f"{field_name} must be a boolean.")


def as_required_object(value, field_name):
    if not isinstance(value, dict):
        raise ValidationError(f"{field_name} must be an object.")
    return value


def as_optional_object(value, field_name):
    if value is None:
        return None
    return as_required_object(value, field_name)


def as_required_choice(value, field_name, choices):
    normalized = as_required_text(value, field_name, max_length=64)
    if normalized not in choices:
        raise ValidationError(
            f"{field_name} must be one of: {', '.join(sorted(choices))}."
        )
    return normalized
