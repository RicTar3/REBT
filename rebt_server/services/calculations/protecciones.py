STANDARD_CURRENTS = [2, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100]
STANDARD_ICN = [4.5, 6, 10, 15, 25]
RCD_ROLE_LABELS = {
    "personas": "proteccion de personas",
    "selectivo": "cabecera selectiva",
    "incendio": "proteccion contra incendio",
    "no": "sin diferencial automatico",
}
LOAD_PROFILES = {
    "iluminacion": {
        "curve": "B",
        "curve_note": "Carga poco inductiva y con arranque suave.",
        "rcd_type": "A",
        "rcd_note": "Tipo A recomendado como criterio conservador en alumbrado moderno.",
    },
    "tomas": {
        "curve": "C",
        "curve_note": "Uso general con pequenas puntas de arranque.",
        "rcd_type": "A",
        "rcd_note": "Tipo A adecuado para tomas y equipos con electronica habitual.",
    },
    "general": {
        "curve": "C",
        "curve_note": "Circuito mixto con puntas moderadas.",
        "rcd_type": "A",
        "rcd_note": "Tipo A recomendado para instalaciones de uso mixto.",
    },
    "motor": {
        "curve": "D",
        "curve_note": "Se privilegia el disparo magnetico frente a picos de arranque.",
        "rcd_type": "A",
        "rcd_note": "Tipo A habitual salvo prescripcion especifica del fabricante.",
    },
    "climatizacion": {
        "curve": "C",
        "curve_note": "Compresores domesticos e inverter ligero suelen resolverse con curva C.",
        "rcd_type": "F",
        "rcd_note": "Tipo F orientativo para equipos inverter monofasicos.",
    },
    "variador": {
        "curve": "C",
        "curve_note": "Electronica de potencia con disparo generalista.",
        "rcd_type": "B",
        "rcd_note": "Tipo B orientativo cuando puede haber componente continua residual.",
    },
    "ve": {
        "curve": "C",
        "curve_note": "Linea dedicada de recarga, normalmente con curva C.",
        "rcd_type": "B",
        "rcd_note": "Tipo B orientativo, o A-EV equivalente segun fabricante.",
    },
}


def _format_number(value, min_digits=0, max_digits=2):
    return f"{value:.{max_digits}f}".rstrip("0").rstrip(".") if max_digits > 0 else f"{value:.0f}"


def _format_amp(value):
    return f"{value:.2f} A"


def _format_amp_compact(value):
    return f"{_format_number(value, 0, 2)} A"


def _format_voltage(value):
    return f"{_format_number(value, 0, 1)} V"


def _format_ohm(value):
    return f"{_format_number(value, 0, 1)} ohm"


def _format_ka(value):
    digits = 1 if abs(value - round(value)) > 0.001 else 0
    return f"{_format_number(value, digits, 1)} kA"


def _format_sensitivity(value_a):
    if not value_a or value_a <= 0:
        return "-"
    milli_amp = value_a * 1000
    if milli_amp >= 1000:
        return f"{_format_number(value_a, 0, 2)} A"
    return f"{_format_number(milli_amp, 0, 0)} mA"


def _get_profile(use_name):
    return LOAD_PROFILES[use_name]


def _calculate_ib(input_data):
    if input_data["mode"] == "intensidad":
        current = input_data["current"]
        if not (current and current > 0):
            return {
                "valid": False,
                "message": "Introduce una intensidad directa Ib mayor que 0.",
            }
        return {
            "valid": True,
            "ib": current,
            "formula_text": "Ib = dato directo de carga",
            "substitution_text": f"Ib = {_format_amp(current)}",
        }

    power = input_data["power"]
    voltage = input_data["voltage"]
    cos_phi = input_data["cos_phi"]
    efficiency = input_data["efficiency"]
    if not all(value and value > 0 for value in (power, voltage, cos_phi, efficiency)):
        return {
            "valid": False,
            "message": "Completa P, U, cos_phi y eta con valores mayores que 0.",
        }

    denominator = (
        (3 ** 0.5) * voltage * cos_phi * efficiency
        if input_data["system"] == "tri"
        else voltage * cos_phi * efficiency
    )
    ib = power / denominator
    return {
        "valid": True,
        "ib": ib,
        "formula_text": (
            "Ib = P / (sqrt(3) * U * cos_phi * eta)"
            if input_data["system"] == "tri"
            else "Ib = P / (U * cos_phi * eta)"
        ),
        "substitution_text": (
            f"Ib = {_format_number(power, 0, 2)} / "
            f"({'1.73 * ' if input_data['system'] == 'tri' else ''}"
            f"{_format_number(voltage, 0, 2)} * "
            f"{_format_number(cos_phi, 0, 2)} * "
            f"{_format_number(efficiency, 0, 2)})"
        ),
    }


def _choose_magneto(ib, iz, ik, profile, advanced, system):
    curve = advanced["curve_override"] if advanced["curve_override"] != "auto" else profile["curve"]
    result = {
        "valid": False,
        "curve": curve,
        "curve_note": (
            "Curva fijada manualmente."
            if advanced["curve_override"] != "auto"
            else profile["curve_note"]
        ),
        "poles": "3P+N" if system == "tri" else "1P+N",
        "current": None,
        "label": "-",
        "icn": None,
        "icn_label": "-",
        "state_text": "Pendiente",
        "state_tone": "info",
        "note": "",
        "check_ib_in_iz": False,
        "check_icn_ik": False,
    }

    if not (iz and iz > 0):
        result["note"] = "Introduce Iz para poder seleccionar el calibre."
        return result

    if not (ib and ib > 0):
        result["note"] = "Falta la intensidad de carga."
        return result

    if ib > iz:
        result["note"] = "La carga supera la intensidad admisible del conductor."
        result["state_text"] = "Ib > Iz"
        result["state_tone"] = "bad"
        return result

    current = next(
        (
            candidate
            for candidate in STANDARD_CURRENTS
            if candidate >= ib and candidate <= iz
        ),
        None,
    )
    if current is None:
        result["note"] = "No hay calibre comercial que cumpla simultaneamente Ib <= In e In <= Iz."
        result["state_text"] = "Sin calibre valido"
        result["state_tone"] = "bad"
        return result

    result["current"] = current
    result["label"] = f"{curve}{current}"
    result["valid"] = True
    result["state_text"] = "Ib <= In <= Iz"
    result["state_tone"] = "ok"
    result["note"] = (
        "Curva ajustada manualmente."
        if advanced["curve_override"] != "auto"
        else profile["curve_note"]
    )
    result["check_ib_in_iz"] = True

    if ik and ik > 0:
        icn = next((candidate for candidate in STANDARD_ICN if candidate >= ik), None)
        if icn is None:
            result["icn_label"] = f">= {_format_ka(ik)}"
            result["valid"] = False
            result["state_text"] = "Icn fuera de gama base"
            result["state_tone"] = "warn"
            result["note"] = "La Ik prevista supera la gama rapida de este modulo."
        else:
            result["icn"] = icn
            result["icn_label"] = _format_ka(icn)
            result["check_icn_ik"] = True
    else:
        result["icn"] = 6
        result["icn_label"] = _format_ka(6)
        result["note"] += " Sin Ik declarada, se toma 6 kA como referencia minima prudente."
        result["state_text"] = "Falta Ik"
        result["state_tone"] = "warn"

    if advanced["location"] == "cabecera":
        result["note"] += " Configurado como cabecera; revisar coordinacion aguas abajo."

    return result


def _build_diff_note(base_note, advanced):
    note = base_note
    if advanced["diff_type_override"] != "auto":
        note += " Tipo RCD ajustado manualmente."
    if advanced["diff_sensitivity_override"]:
        note += " Sensibilidad ajustada manualmente."
    if advanced["diff_selectivity"] == "selectivo":
        note += " Version selectiva para coordinacion."
    if advanced["location"] == "cabecera":
        note += " Escenario de cabecera; coordinar con diferenciales aguas abajo."
    return note


def _choose_differential(input_data, profile):
    advanced = input_data["advanced"]
    role = input_data["diff_role"]
    scheme = input_data["scheme"]
    diff_type = (
        advanced["diff_type_override"]
        if advanced["diff_type_override"] != "auto"
        else profile["rcd_type"]
    )
    selectivity_mode = (
        "selectivo"
        if advanced["diff_selectivity"] == "auto" and role == "selectivo"
        else advanced["diff_selectivity"]
    )
    if selectivity_mode == "auto":
        selectivity_mode = "estandar"

    result = {
        "enabled": role != "no",
        "valid": role != "no",
        "label": "No automatico" if role == "no" else "-",
        "type": "-" if role == "no" else diff_type,
        "poles": "-" if role == "no" else ("4P" if input_data["system"] == "tri" else "2P"),
        "sensitivity": None,
        "sensitivity_label": "-" if role == "no" else "-",
        "note": (
            "No se propone diferencial automatico en este estudio."
            if role == "no"
            else profile["rcd_note"]
        ),
        "state_text": "No aplica" if role == "no" else "Pendiente",
        "state_tone": "info",
        "touch_voltage": None,
        "ra_limit": None,
        "selectivity_mode": "-" if role == "no" else selectivity_mode,
        "check_tt_touch_voltage": scheme != "TT",
    }
    if role == "no":
        return result

    if advanced["diff_sensitivity_override"]:
        candidates = [advanced["diff_sensitivity_override"]]
    elif role == "personas":
        candidates = [0.03, 0.01]
    elif role == "selectivo":
        candidates = [0.3, 0.1]
    else:
        candidates = [0.3, 0.5]

    suffix = " S" if selectivity_mode == "selectivo" else ""
    if scheme != "TT":
        result["sensitivity"] = candidates[0]
        result["sensitivity_label"] = _format_sensitivity(candidates[0]) + suffix
        result["label"] = f"{diff_type} {result['sensitivity_label']}"
        result["state_text"] = "Criterio por uso"
        result["state_tone"] = "ok"
        result["note"] = _build_diff_note(
            profile["rcd_note"] + " En TN no se aplica la verificacion Ra x Idn <= UL.",
            advanced,
        )
        return result

    ra = input_data["ra"]
    ul = input_data["ul"] or 50
    if not (ra and ra > 0 and ul and ul > 0):
        result["valid"] = False
        result["state_text"] = "Falta Ra / UL"
        result["state_tone"] = "warn"
        result["note"] = "Introduce Ra y UL para verificar la condicion del esquema TT."
        return result

    selected = next((candidate for candidate in candidates if candidate <= (ul / ra)), None)
    if selected is None:
        base_sensitivity = candidates[0]
        result["valid"] = False
        result["sensitivity"] = base_sensitivity
        result["sensitivity_label"] = _format_sensitivity(base_sensitivity) + suffix
        result["label"] = f"{diff_type} {result['sensitivity_label']}"
        result["ra_limit"] = ul / base_sensitivity
        result["state_text"] = "No cumple TT"
        result["state_tone"] = "bad"
        result["note"] = _build_diff_note(
            "Con la Ra actual, la sensibilidad elegida para "
            + RCD_ROLE_LABELS[role]
            + " no cumple Ra x Idn <= UL.",
            advanced,
        )
        return result

    result["sensitivity"] = selected
    result["sensitivity_label"] = _format_sensitivity(selected) + suffix
    result["label"] = f"{diff_type} {result['sensitivity_label']}"
    result["touch_voltage"] = ra * selected
    result["ra_limit"] = ul / selected
    result["state_text"] = "Ra x Idn <= UL"
    result["state_tone"] = "ok"
    result["note"] = _build_diff_note(
        profile["rcd_note"]
        + " Tension de contacto estimada: "
        + _format_voltage(result["touch_voltage"])
        + ".",
        advanced,
    )
    result["check_tt_touch_voltage"] = True
    return result


def _build_observation(magneto, differential):
    if not magneto["valid"]:
        return (
            "Revisa primero el calibre del magnetotermico o la seccion disponible "
            "antes de fijar la proteccion."
        )
    if differential["enabled"] and not differential["valid"]:
        return (
            "La parte magnetotermica es coherente, pero el diferencial requiere "
            "ajustar Ra, UL o la funcion prevista."
        )
    if not differential["enabled"]:
        return (
            "La recomendacion se ha centrado en el magnetotermico; verifica si "
            "reglamentariamente el circuito debe llevar diferencial."
        )
    return (
        "La propuesta es coherente como predimensionado y puede servir como base "
        "de proyecto o comprobacion rapida."
    )


def _build_explanations(input_data, load_data, magneto, differential):
    explanations = [
        "Carga de calculo: "
        + load_data["formula_text"]
        + " -> "
        + load_data["substitution_text"]
        + f" -> Ib = {_format_amp(load_data['ib'])}.",
        "Seleccion del magnetotermico: se toma el primer calibre comercial que cumple "
        + f"Ib <= In <= Iz, con Iz = {_format_amp_compact(input_data['iz'] or 0)} "
        + f"y curva orientativa {magneto['curve']}.",
        "Poder de corte: se comprueba Icn >= Ik, con resultado "
        + magneto["icn_label"]
        + (
            f" frente a Ik = {_format_ka(input_data['ik'])}."
            if input_data["ik"]
            else " y referencia de respaldo al faltar Ik."
        ),
    ]

    if not differential["enabled"]:
        explanations.append("No se ha propuesto diferencial automatico en este escenario.")
    elif input_data["scheme"] == "TT":
        explanations.append(
            "Comprobacion TT: se revisa Ra x Idn <= UL con "
            + f"Ra = {_format_ohm(input_data['ra'] or 0)}, "
            + f"UL = {_format_voltage(input_data['ul'] or 50)} "
            + "y recomendacion resultante "
            + differential["label"]
            + "."
        )
    else:
        explanations.append(
            "En esquema TN, el diferencial se propone por tipologia de carga y "
            + "funcion prevista, sin aplicar la comprobacion de contacto TT."
        )

    advanced_notes = []
    if input_data["advanced"]["location"] == "cabecera":
        advanced_notes.append("Escenario de cabecera.")
    if input_data["advanced"]["curve_override"] != "auto":
        advanced_notes.append(
            "Curva magnetotermica fijada manualmente en "
            + input_data["advanced"]["curve_override"]
            + "."
        )
    if input_data["advanced"]["diff_type_override"] != "auto":
        advanced_notes.append(
            "Tipo RCD fijado manualmente en "
            + input_data["advanced"]["diff_type_override"]
            + "."
        )
    if input_data["advanced"]["diff_sensitivity_override"]:
        advanced_notes.append(
            "Sensibilidad RCD fijada manualmente en "
            + _format_sensitivity(input_data["advanced"]["diff_sensitivity_override"])
            + "."
        )
    if input_data["advanced"]["diff_selectivity"] != "auto":
        advanced_notes.append(
            "Selectividad fijada como "
            + input_data["advanced"]["diff_selectivity"]
            + "."
        )
    if advanced_notes:
        explanations.append("Ajustes avanzados: " + " ".join(advanced_notes))

    return explanations


def _collect_warnings(magneto, differential, input_data):
    warnings = []
    if not input_data["ik"]:
        warnings.append("Sin Ik declarada, se ha tomado 6 kA como referencia minima.")
    if magneto["state_tone"] in {"warn", "bad"} and magneto["note"]:
        warnings.append(magneto["note"])
    if differential["state_tone"] in {"warn", "bad"} and differential["note"]:
        warnings.append(differential["note"])
    return warnings


def run_protecciones(input_data):
    load_data = _calculate_ib(input_data)
    if not load_data["valid"]:
        return {
            "ok": False,
            "summary": load_data["message"],
            "warnings": [load_data["message"]],
            "explanations": [],
            "result": None,
        }

    profile = _get_profile(input_data["use"])
    magneto = _choose_magneto(
        load_data["ib"],
        input_data["iz"],
        input_data["ik"],
        profile,
        input_data["advanced"],
        input_data["system"],
    )
    differential = _choose_differential(input_data, profile)
    observation = _build_observation(magneto, differential)
    warnings = _collect_warnings(magneto, differential, input_data)
    explanations = _build_explanations(input_data, load_data, magneto, differential)

    headline = (
        (magneto["label"] + " · " + magneto["icn_label"])
        if magneto["label"] != "-"
        else "Revisar magnetotermico"
    )
    if differential["enabled"]:
        headline += " + " + differential["label"]

    overall_status = "ok"
    if magneto["state_tone"] == "bad" or differential["state_tone"] == "bad":
        overall_status = "bad"
    elif warnings:
        overall_status = "warn"

    return {
        "ok": True,
        "summary": observation,
        "warnings": warnings,
        "explanations": explanations,
        "result": {
            "headline": headline,
            "status": overall_status,
            "observation": observation,
            "load": {
                "ib": load_data["ib"],
                "formula_text": load_data["formula_text"],
                "substitution_text": load_data["substitution_text"],
            },
            "magneto": magneto,
            "differential": differential,
            "checks": {
                "ib_in_iz": magneto["check_ib_in_iz"],
                "icn_ik": magneto["check_icn_ik"],
                "tt_touch_voltage": differential["check_tt_touch_voltage"],
            },
            "input_snapshot": input_data,
        },
    }
