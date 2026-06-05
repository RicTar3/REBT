def _format_number(value, max_digits=4):
    return f"{value:.{max_digits}f}".rstrip("0").rstrip(".")


def _build_mode_error(message):
    return {
        "ok": False,
        "summary": message,
        "warnings": [message],
        "explanations": [],
        "result": None,
    }


def _result_meta(mode):
    if mode == "tension":
        return {
            "label": "Tension",
            "unit": "V",
            "formula_text": "U = I · R",
        }
    if mode == "intensidad":
        return {
            "label": "Intensidad",
            "unit": "A",
            "formula_text": "I = U / R",
        }
    return {
        "label": "Resistencia",
        "unit": "Ω",
        "formula_text": "R = U / I",
    }


def run_ohm(input_data):
    mode = input_data["mode"]
    voltage_v = input_data["voltage_v"]
    current_a = input_data["current_a"]
    resistance_ohm = input_data["resistance_ohm"]

    if mode == "tension":
        value = current_a * resistance_ohm
        substitution = (
            "U = "
            + _format_number(current_a)
            + " · "
            + _format_number(resistance_ohm)
        )
    elif mode == "intensidad":
        if resistance_ohm == 0:
            return _build_mode_error("No se puede dividir entre 0 para calcular la intensidad.")
        value = voltage_v / resistance_ohm
        substitution = (
            "I = "
            + _format_number(voltage_v)
            + " / "
            + _format_number(resistance_ohm)
        )
    else:
        if current_a == 0:
            return _build_mode_error("No se puede dividir entre 0 para calcular la resistencia.")
        value = voltage_v / current_a
        substitution = (
            "R = "
            + _format_number(voltage_v)
            + " / "
            + _format_number(current_a)
        )

    meta = _result_meta(mode)
    result = {
        "mode": mode,
        "status": "ok",
        "headline": meta["label"] + " calculada",
        "label": meta["label"],
        "unit": meta["unit"],
        "value": value,
        "formula": {
            "text": meta["formula_text"],
            "substitution": substitution,
        },
        "inputs": {
            "voltage_v": voltage_v,
            "current_a": current_a,
            "resistance_ohm": resistance_ohm,
        },
    }

    return {
        "ok": True,
        "summary": meta["label"] + " = " + _format_number(value, 4) + " " + meta["unit"],
        "warnings": [],
        "explanations": [],
        "result": result,
    }
