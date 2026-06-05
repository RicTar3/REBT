import math


SQRT3 = math.sqrt(3.0)
INSTALLATION_METHOD_FACTORS = {
    "A": 0.9,
    "B": 1.0,
    "C": 1.15,
}


def _format_number(value, max_digits=2):
    return f"{value:.{max_digits}f}".rstrip("0").rstrip(".")


def _to_positive_or_default(value, default_value):
    if value is None or value <= 0:
        return default_value
    return value


def _get_grouping_factor(grouping):
    if grouping <= 1:
        return 1.0
    if grouping == 2:
        return 0.8
    if grouping == 3:
        return 0.7
    if grouping <= 6:
        return 0.65
    return 0.6


def _resolve_inputs(input_data):
    advanced_enabled = bool(input_data["advanced_enabled"])
    load_type = input_data["load_type"] if advanced_enabled else "resistiva"
    include_efficiency = advanced_enabled and load_type != "resistiva" and bool(
        input_data["include_efficiency"]
    )

    cos_phi = _to_positive_or_default(input_data["cos_phi"], 1.0)
    efficiency = (
        _to_positive_or_default(input_data["efficiency"], 0.9) if include_efficiency else 1.0
    )
    installation_method = input_data["installation_method"] if advanced_enabled else "B"
    grouping = input_data["grouping"] if advanced_enabled else 1
    method_factor = INSTALLATION_METHOD_FACTORS.get(installation_method, 1.0)
    grouping_factor = _get_grouping_factor(grouping)
    combined_factor = method_factor * grouping_factor if advanced_enabled else 1.0

    return {
        "mode": input_data["mode"],
        "system": input_data["system"],
        "power_w": input_data["power_w"],
        "current_a": input_data["current_a"],
        "voltage_v": input_data["voltage_v"],
        "advanced_enabled": advanced_enabled,
        "load_type": load_type,
        "include_efficiency": include_efficiency,
        "cos_phi": cos_phi,
        "efficiency": efficiency,
        "installation_method": installation_method,
        "grouping": grouping,
        "method_factor": method_factor,
        "grouping_factor": grouping_factor,
        "combined_factor": combined_factor,
        "phase_factor": SQRT3 if input_data["system"] == "tri" else 1.0,
        "phase_label": "1,73" if input_data["system"] == "tri" else "",
    }


def _build_formula_parts(resolved):
    include_efficiency = resolved["include_efficiency"]
    factor_suffix = (
        " / (Fm · Fa)" if resolved["advanced_enabled"] and resolved["mode"] == "intensidad"
        else " · Fm · Fa" if resolved["advanced_enabled"]
        else ""
    )

    if resolved["mode"] == "intensidad":
        if resolved["system"] == "mono":
            base_text = "I = P / (U · cosφ" + (" · η" if include_efficiency else "") + ")"
            substitution = (
                "I = "
                + _format_number(resolved["power_w"], 2)
                + " / ("
                + _format_number(resolved["voltage_v"], 2)
                + " · "
                + _format_number(resolved["cos_phi"], 2)
            )
            if include_efficiency:
                substitution += " · " + _format_number(resolved["efficiency"], 2)
            substitution += ")"
        else:
            base_text = "I = P / (√3 · U · cosφ" + (" · η" if include_efficiency else "") + ")"
            substitution = (
                "I = "
                + _format_number(resolved["power_w"], 2)
                + " / ("
                + resolved["phase_label"]
                + " · "
                + _format_number(resolved["voltage_v"], 2)
                + " · "
                + _format_number(resolved["cos_phi"], 2)
            )
            if include_efficiency:
                substitution += " · " + _format_number(resolved["efficiency"], 2)
            substitution += ")"
    else:
        if resolved["system"] == "mono":
            base_text = "P = U · I · cosφ" + (" · η" if include_efficiency else "")
            substitution = (
                "P = "
                + _format_number(resolved["voltage_v"], 2)
                + " · "
                + _format_number(resolved["current_a"], 2)
                + " · "
                + _format_number(resolved["cos_phi"], 2)
            )
            if include_efficiency:
                substitution += " · " + _format_number(resolved["efficiency"], 2)
        else:
            base_text = "P = √3 · U · I · cosφ" + (" · η" if include_efficiency else "")
            substitution = (
                "P = "
                + resolved["phase_label"]
                + " · "
                + _format_number(resolved["voltage_v"], 2)
                + " · "
                + _format_number(resolved["current_a"], 2)
                + " · "
                + _format_number(resolved["cos_phi"], 2)
            )
            if include_efficiency:
                substitution += " · " + _format_number(resolved["efficiency"], 2)

    if resolved["advanced_enabled"]:
        substitution += (
            " / ("
            + _format_number(resolved["method_factor"], 2)
            + " · "
            + _format_number(resolved["grouping_factor"], 2)
            + ")"
            if resolved["mode"] == "intensidad"
            else " · "
            + _format_number(resolved["method_factor"], 2)
            + " · "
            + _format_number(resolved["grouping_factor"], 2)
        )

    return {
        "text": base_text + factor_suffix,
        "substitution": substitution,
    }


def run_intensidad(input_data):
    resolved = _resolve_inputs(input_data)
    denominator = (
        resolved["phase_factor"]
        * resolved["voltage_v"]
        * resolved["cos_phi"]
        * resolved["efficiency"]
    )

    if resolved["mode"] == "intensidad":
        value = resolved["power_w"] / denominator
        if resolved["advanced_enabled"]:
            value = value / resolved["combined_factor"]
        label = "Intensidad"
        unit = "A"
        headline = "Intensidad calculada"
    else:
        value = denominator * resolved["current_a"]
        if resolved["advanced_enabled"]:
            value = value * resolved["combined_factor"]
        label = "Potencia"
        unit = "W"
        headline = "Potencia calculada"

    factors_label = (
        "Fm = "
        + _format_number(resolved["method_factor"], 2)
        + " ; Fa = "
        + _format_number(resolved["grouping_factor"], 2)
        if resolved["advanced_enabled"]
        else "No aplicados"
    )

    result = {
        "mode": resolved["mode"],
        "system": resolved["system"],
        "status": "ok",
        "headline": headline,
        "label": label,
        "unit": unit,
        "value": value,
        "formula": _build_formula_parts(resolved),
        "factors": {
            "advanced_enabled": resolved["advanced_enabled"],
            "installation_method": resolved["installation_method"],
            "grouping": resolved["grouping"],
            "method_factor": resolved["method_factor"],
            "grouping_factor": resolved["grouping_factor"],
            "combined_factor": resolved["combined_factor"],
            "label": factors_label,
        },
        "inputs": {
            "power_w": resolved["power_w"],
            "current_a": resolved["current_a"],
            "voltage_v": resolved["voltage_v"],
            "cos_phi": resolved["cos_phi"],
            "efficiency": resolved["efficiency"],
            "include_efficiency": resolved["include_efficiency"],
            "load_type": resolved["load_type"],
        },
    }

    return {
        "ok": True,
        "summary": label + " = " + _format_number(value, 2) + " " + unit,
        "warnings": [],
        "explanations": [],
        "result": result,
    }
