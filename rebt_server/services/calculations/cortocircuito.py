import math


SQRT3 = math.sqrt(3.0)


def _format_number(value, max_digits=2):
    return f"{value:.{max_digits}f}".rstrip("0").rstrip(".")


def _method_label(method):
    return "Potencia de cortocircuito" if method == "scc" else "Impedancia equivalente"


def _system_label(system):
    return "Trifasico" if system == "tri" else "Monofasico"


def _formula_text(method, system):
    if method == "scc":
        return "Icc = Scc / (sqrt(3) * U)" if system == "tri" else "Icc = Scc / U"
    return "Icc = U / (sqrt(3) * Zeq)" if system == "tri" else "Icc = U / Zeq"


def _normalize_source_value(input_data):
    method = input_data["method"]
    value = input_data["source_value"]
    unit = input_data["source_unit"]

    if method == "scc":
        if unit == "mva":
            return value * 1_000_000.0, "VA"
        if unit == "kva":
            return value * 1_000.0, "VA"
        return value, "VA"

    if unit == "mohm":
        return value / 1_000.0, "ohm"
    return value, "ohm"


def run_cortocircuito(input_data):
    method = input_data["method"]
    system = input_data["system"]
    voltage = input_data["voltage"]
    source_value = input_data["source_value"]
    source_unit = input_data["source_unit"]
    normalized_value, normalized_unit = _normalize_source_value(input_data)

    if method == "scc":
        denominator = SQRT3 * voltage if system == "tri" else voltage
        current_a = normalized_value / denominator
    else:
        denominator = SQRT3 * normalized_value if system == "tri" else normalized_value
        current_a = voltage / denominator

    result = {
        "mode": "cortocircuito",
        "method": method,
        "system": system,
        "status": "ok",
        "headline": "Cortocircuito calculado",
        "current": {
            "a": current_a,
            "ka": current_a / 1000.0,
        },
        "formula": {
            "text": _formula_text(method, system),
            "method_label": _method_label(method),
            "system_label": _system_label(system),
        },
        "inputs": {
            "voltage_v": voltage,
            "source_value": source_value,
            "source_unit": source_unit,
            "normalized_value": normalized_value,
            "normalized_unit": normalized_unit,
        },
    }

    if method == "scc":
        summary = (
            "Icc = "
            + _format_number(current_a, 2)
            + " A a partir de Scc = "
            + _format_number(normalized_value, 0)
            + " VA."
        )
    else:
        summary = (
            "Icc = "
            + _format_number(current_a, 2)
            + " A con Zeq = "
            + _format_number(normalized_value, 4)
            + " ohm."
        )

    return {
        "ok": True,
        "summary": summary,
        "warnings": [],
        "explanations": [],
        "result": result,
    }
