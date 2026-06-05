def _format_number(value, max_digits=3):
    return f"{value:.{max_digits}f}".rstrip("0").rstrip(".")


def _build_mode_error(message):
    return {
        "ok": False,
        "summary": message,
        "warnings": [message],
        "explanations": [],
        "result": None,
    }


def _normalize_power_kw(value, unit):
    return value / 1000.0 if unit == "W" else value


def _normalize_time_hours(value, unit):
    return value / 60.0 if unit == "min" else value


def run_consumo(input_data):
    power_value = input_data["power_value"]
    time_value = input_data["time_value"]
    price_per_kwh = input_data["price_per_kwh"]

    if power_value <= 0:
        return _build_mode_error("La potencia debe ser mayor que 0.")
    if time_value <= 0:
        return _build_mode_error("El tiempo de uso debe ser mayor que 0.")

    power_kw = _normalize_power_kw(power_value, input_data["power_unit"])
    time_hours = _normalize_time_hours(time_value, input_data["time_unit"])

    energy_day_kwh = power_kw * time_hours
    energy_month_kwh = energy_day_kwh * 30.0
    energy_year_kwh = energy_day_kwh * 365.0

    cost_enabled = price_per_kwh > 0
    cost_day = energy_day_kwh * price_per_kwh if cost_enabled else 0.0
    cost_month = energy_month_kwh * price_per_kwh if cost_enabled else 0.0
    cost_year = energy_year_kwh * price_per_kwh if cost_enabled else 0.0

    result = {
        "mode": "consumo",
        "status": "ok",
        "headline": "Consumo calculado",
        "formula": {
            "text": "E = P · t",
            "conversion": (
                "P = "
                + _format_number(power_kw, 3)
                + " kW, t = "
                + _format_number(time_hours, 3)
                + " h"
            ),
            "substitution": (
                "E = "
                + _format_number(power_kw, 3)
                + " · "
                + _format_number(time_hours, 3)
            ),
        },
        "inputs": {
            "power_value": power_value,
            "power_unit": input_data["power_unit"],
            "time_value": time_value,
            "time_unit": input_data["time_unit"],
            "price_per_kwh": price_per_kwh,
            "power_kw": power_kw,
            "time_hours": time_hours,
        },
        "energy": {
            "day_kwh": energy_day_kwh,
            "month_kwh": energy_month_kwh,
            "year_kwh": energy_year_kwh,
        },
        "cost": {
            "enabled": cost_enabled,
            "day_eur": cost_day,
            "month_eur": cost_month,
            "year_eur": cost_year,
        },
    }

    return {
        "ok": True,
        "summary": "E_dia = " + _format_number(energy_day_kwh, 3) + " kWh",
        "warnings": [],
        "explanations": [],
        "result": result,
    }
