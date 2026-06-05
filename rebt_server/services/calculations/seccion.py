STANDARD_SECTIONS = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300]
IZ_TABLE = [
    {"section": 1.5, "iz": 15},
    {"section": 2.5, "iz": 21},
    {"section": 4, "iz": 28},
    {"section": 6, "iz": 36},
    {"section": 10, "iz": 50},
    {"section": 16, "iz": 68},
    {"section": 25, "iz": 89},
    {"section": 35, "iz": 110},
    {"section": 50, "iz": 140},
    {"section": 70, "iz": 175},
    {"section": 95, "iz": 215},
    {"section": 120, "iz": 250},
]
METHOD_FACTORS = {"A": 0.9, "B": 1.0, "C": 1.15}


def _format_number(value, max_digits=2):
    if value is None:
        return "-"
    return f"{value:.{max_digits}f}".rstrip("0").rstrip(".")


def _format_voltage(value):
    return _format_number(value, 2) + " V"


def _format_current(value):
    return _format_number(value, 2) + " A"


def _format_section(value):
    return _format_number(value, 2) + " mm2"


def _format_conductivity(value):
    return _format_number(value, 4) + " m/(ohm*mm2)"


def _format_resistivity(value):
    return _format_number(value, 6) + " ohm*mm2/m"


def _get_table_gamma(material, temperature):
    if material == "cobre":
        if temperature >= 90:
            return 44.0
        if temperature >= 70:
            return 48.0
        if temperature >= 40:
            return 52.0
        return 56.0

    if temperature >= 90:
        return 28.0
    if temperature >= 70:
        return 30.0
    if temperature >= 40:
        return 32.0
    return 35.0


def _resolve_conductivity(input_data):
    gamma_input = input_data["gamma_input"]
    rho_input = input_data["rho_input"]
    alpha_input = input_data["alpha_input"]
    temperature = input_data["temperature"]
    material = input_data["material"]

    if gamma_input and gamma_input > 0:
        return {
            "valid": True,
            "gamma": gamma_input,
            "rho_equivalent": 1 / gamma_input,
            "source": "manual_gamma",
            "summary": "Se usa la conductividad introducida manualmente.",
            "details": "gamma = " + _format_conductivity(gamma_input),
        }

    if rho_input and rho_input > 0:
        gamma = 1 / rho_input
        return {
            "valid": True,
            "gamma": gamma,
            "rho_equivalent": rho_input,
            "source": "manual_rho",
            "summary": "Se convierte la resistividad introducida a conductividad.",
            "details": "gamma = 1 / rho = " + _format_conductivity(gamma),
        }

    if alpha_input and alpha_input > 0 and temperature is not None:
        rho20 = 0.0178 if material == "cobre" else 0.028
        rho_t = rho20 * (1 + alpha_input * (temperature - 20))
        if rho_t <= 0:
            return {
                "valid": False,
                "message": "La correccion por temperatura produce una resistividad no valida.",
            }
        gamma = 1 / rho_t
        return {
            "valid": True,
            "gamma": gamma,
            "rho_equivalent": rho_t,
            "source": "temperature_adjusted",
            "summary": "Se ajusta la conductividad a partir de alpha y la temperatura.",
            "details": (
                "rho(T) = "
                + _format_resistivity(rho_t)
                + " -> gamma = "
                + _format_conductivity(gamma)
            ),
        }

    gamma = _get_table_gamma(material, temperature or 0)
    return {
        "valid": True,
        "gamma": gamma,
        "rho_equivalent": 1 / gamma,
        "source": "table",
        "summary": "Se usa la conductividad orientativa de tabla segun material y temperatura.",
        "details": "gamma = " + _format_conductivity(gamma),
    }


def _normalize_drop(input_data):
    drop_value = input_data["drop_value"]
    voltage = input_data["voltage"]
    drop_type = input_data["drop_type"]

    if not drop_value or drop_value <= 0:
        return {
            "valid": True,
            "drop_volts": 0.0,
            "drop_percent": 0.0,
            "converted": False,
            "summary": "No se ha definido caida de tension.",
        }

    if drop_type == "porcentaje":
        if not voltage or voltage <= 0:
            return {
                "valid": False,
                "message": "No se puede convertir la caida porcentual sin una tension de referencia U.",
            }
        drop_volts = (drop_value / 100.0) * voltage
        return {
            "valid": True,
            "drop_volts": drop_volts,
            "drop_percent": drop_value,
            "converted": True,
            "summary": "La caida porcentual se ha convertido a voltios.",
        }

    drop_percent = (drop_value / voltage) * 100.0 if voltage and voltage > 0 else None
    return {
        "valid": True,
        "drop_volts": drop_value,
        "drop_percent": drop_percent,
        "converted": False,
        "summary": "La caida se usa directamente en voltios.",
    }


def _calculate_current(input_data):
    power = input_data["power"]
    voltage = input_data["voltage"]
    if not power or power <= 0 or not voltage or voltage <= 0:
        return {
            "valid": False,
            "message": "Faltan potencia o tension para derivar la intensidad de calculo.",
        }

    if input_data["system"] == "tri":
        base_current = power / ((3 ** 0.5) * voltage)
        formula = "Ib = P / (sqrt(3) * U)"
    else:
        base_current = power / voltage
        formula = "Ib = P / U"

    service_factor = 1.25 if input_data["service"] == "continuo" else 1.0
    simultaneity = input_data["simultaneity"] if input_data["simultaneity"] is not None else 1.0
    current = base_current * simultaneity * service_factor

    return {
        "valid": True,
        "formula_text": formula,
        "base_current": base_current,
        "simultaneity": simultaneity,
        "service_factor": service_factor,
        "current": current,
    }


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


def _get_section_by_current(current_value):
    for row in IZ_TABLE:
        if current_value <= row["iz"]:
            return row["section"]
    return IZ_TABLE[-1]["section"]


def _get_commercial_section(section_value):
    for candidate in STANDARD_SECTIONS:
        if candidate >= section_value:
            return candidate
    return STANDARD_SECTIONS[-1]


def _build_mode_error(message):
    return {
        "ok": False,
        "summary": message,
        "warnings": [message],
        "explanations": [],
        "result": None,
    }


def _run_drop_mode(input_data, conductivity, drop_data):
    missing = []
    for field_name in ("length", "power", "voltage", "section"):
        value = input_data[field_name]
        if not value or value <= 0:
            missing.append(field_name)
    if missing:
        return _build_mode_error("Faltan valores positivos para: " + ", ".join(missing) + ".")

    factor = 2.0 if input_data["system"] == "mono" else 1.0
    delta_v = (
        factor * input_data["length"] * input_data["power"]
    ) / (conductivity["gamma"] * input_data["section"] * input_data["voltage"])
    drop_percent = (delta_v / input_data["voltage"]) * 100.0
    summary = "Caida de tension calculada a partir de L, P, gamma, S y U."

    return {
        "ok": True,
        "summary": summary,
        "warnings": [],
        "explanations": [
            conductivity["summary"] + " " + conductivity["details"],
            "Se aplica la formula de caida de tension con factor "
            + ("2" if input_data["system"] == "mono" else "1")
            + " segun el sistema.",
        ],
        "result": {
            "headline": "dV = " + _format_voltage(delta_v),
            "status": "ok",
            "mode": "caida",
            "observation": summary,
            "conductivity": conductivity,
            "drop": {
                "drop_volts": delta_v,
                "drop_percent": drop_percent,
                "converted_input": drop_data["converted"],
            },
            "current": None,
            "calculation": {
                "value": delta_v,
                "unit": "V",
                "drop_percent": drop_percent,
            },
            "input_snapshot": input_data,
        },
    }


def _run_section_mode(input_data, conductivity, drop_data, current_data):
    if not current_data["valid"]:
        return _build_mode_error(current_data["message"])

    warnings = []
    explanations = [
        conductivity["summary"] + " " + conductivity["details"],
        "Intensidad base: "
        + current_data["formula_text"]
        + " -> Ib = "
        + _format_current(current_data["base_current"])
        + ".",
    ]

    drop_section = None
    commercial_section = None
    governing = "intensidad"
    drop_used = drop_data["drop_volts"] > 0 and input_data["length"] and input_data["length"] > 0

    if drop_used:
        final_voltage = input_data["voltage"] - drop_data["drop_volts"]
        if final_voltage <= 0:
            return _build_mode_error("La tension final resultante no es valida.")
        factor = 2.0 if input_data["system"] == "mono" else 1.0
        drop_section = (
            factor * input_data["length"] * input_data["power"]
        ) / (conductivity["gamma"] * drop_data["drop_volts"] * final_voltage)
        commercial_section = _get_commercial_section(drop_section)
        explanations.append(
            "Se calcula primero la seccion por caida de tension y se redondea a seccion comercial."
        )
    else:
        warnings.append(
            "No se ha definido una caida util; la seccion final se resolvera solo por intensidad admisible."
        )

    method_factor = METHOD_FACTORS.get(input_data["installation_method"], 1.0)
    grouping_factor = _get_grouping_factor(input_data["grouping"])
    corrected_current = current_data["current"] / (method_factor * grouping_factor)
    intensity_section = _get_section_by_current(corrected_current)

    if commercial_section is None:
        final_section = intensity_section
    else:
        final_section = max(commercial_section, intensity_section)
        if commercial_section > intensity_section:
            governing = "caida"
        elif intensity_section > commercial_section:
            governing = "intensidad"
        else:
            governing = "ambos"

    if governing == "caida":
        summary = "La seccion queda limitada por caida de tension."
    elif governing == "ambos":
        summary = "La seccion propuesta cumple a la vez por caida e intensidad."
    else:
        summary = "La seccion queda determinada por intensidad admisible."

    status = "warn" if warnings else "ok"
    return {
        "ok": True,
        "summary": summary,
        "warnings": warnings,
        "explanations": explanations,
        "result": {
            "headline": "S = " + _format_section(final_section),
            "status": status,
            "mode": "seccion",
            "observation": summary,
            "conductivity": conductivity,
            "drop": {
                "drop_volts": drop_data["drop_volts"],
                "drop_percent": drop_data["drop_percent"],
                "converted_input": drop_data["converted"],
                "drop_used": bool(drop_used),
            },
            "current": current_data,
            "calculation": {
                "value": final_section,
                "unit": "mm2",
                "drop_section_raw": drop_section,
                "commercial_section": commercial_section,
                "intensity_section": intensity_section,
                "final_section": final_section,
                "governing_criterion": governing,
                "method_factor": method_factor,
                "grouping_factor": grouping_factor,
                "corrected_current": corrected_current,
            },
            "input_snapshot": input_data,
        },
    }


def _run_voltage_mode(input_data, drop_data, target_mode):
    if not input_data["voltage"] or input_data["voltage"] <= 0:
        return _build_mode_error("Falta una tension de referencia U mayor que 0.")
    if not drop_data["drop_volts"] or drop_data["drop_volts"] <= 0:
        return _build_mode_error("Falta una caida de tension positiva para este calculo.")

    if target_mode == "ufinal":
        value = input_data["voltage"] - drop_data["drop_volts"]
        headline = "U2 = " + _format_voltage(value)
        summary = "Tension final obtenida restando la caida a la tension de origen."
    else:
        value = input_data["voltage"] + drop_data["drop_volts"]
        headline = "U1 = " + _format_voltage(value)
        summary = "Tension inicial obtenida sumando la caida a la tension final."

    if value <= 0:
        return _build_mode_error("La tension resultante no es valida.")

    return {
        "ok": True,
        "summary": summary,
        "warnings": [],
        "explanations": [
            drop_data["summary"],
            "Operacion directa sobre la tension de referencia.",
        ],
        "result": {
            "headline": headline,
            "status": "ok",
            "mode": target_mode,
            "observation": summary,
            "conductivity": None,
            "drop": {
                "drop_volts": drop_data["drop_volts"],
                "drop_percent": drop_data["drop_percent"],
                "converted_input": drop_data["converted"],
            },
            "current": None,
            "calculation": {
                "value": value,
                "unit": "V",
            },
            "input_snapshot": input_data,
        },
    }


def run_seccion(input_data):
    conductivity = _resolve_conductivity(input_data)
    if not conductivity["valid"]:
        return _build_mode_error(conductivity["message"])

    drop_data = _normalize_drop(input_data)
    if not drop_data["valid"]:
        return _build_mode_error(drop_data["message"])

    mode = input_data["mode"]
    if mode == "caida":
        return _run_drop_mode(input_data, conductivity, drop_data)
    if mode == "seccion":
        current_data = _calculate_current(input_data)
        return _run_section_mode(input_data, conductivity, drop_data, current_data)
    if mode == "ufinal":
        return _run_voltage_mode(input_data, drop_data, "ufinal")
    if mode == "uinicio":
        return _run_voltage_mode(input_data, drop_data, "uinicio")

    return _build_mode_error("Modo de calculo no soportado.")
