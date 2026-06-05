TABLE_DATA = {
    "organico": {
        "label": "Terrenos organicos, arcillas y margas",
        "sin": [
            {"picas": 0, "length": 25.0, "terminal": True},
        ],
        "con": [
            {"picas": 0, "length": 34.0},
            {"picas": 1, "length": 30.0},
            {"picas": 2, "length": 26.0, "terminal": True},
        ],
    },
    "arena": {
        "label": "Arenas arcillosas y graveras",
        "sin": [
            {"picas": 0, "length": 28.0},
            {"picas": 1, "length": 25.0, "terminal": True},
        ],
        "con": [
            {"picas": 0, "length": 67.0},
            {"picas": 1, "length": 63.0},
            {"picas": 2, "length": 59.0},
            {"picas": 3, "length": 55.0},
            {"picas": 4, "length": 51.0},
            {"picas": 5, "length": 47.0},
            {"picas": 6, "length": 43.0},
            {"picas": 7, "length": 39.0},
            {"picas": 8, "length": 35.0, "terminal": True},
        ],
    },
    "caliza": {
        "label": "Calizas agrietadas y rocas eruptivas",
        "sin": [
            {"picas": 0, "length": 54.0},
            {"picas": 1, "length": 50.0},
            {"picas": 2, "length": 46.0},
            {"picas": 3, "length": 42.0},
            {"picas": 4, "length": 38.0},
            {"picas": 5, "length": 34.0},
            {"picas": 6, "length": 30.0, "terminal": True},
        ],
        "con": [
            {"picas": 0, "length": 134.0},
            {"picas": 1, "length": 130.0},
            {"picas": 2, "length": 126.0},
            {"picas": 3, "length": 122.0},
            {"picas": 4, "length": 118.0},
            {"picas": 5, "length": 114.0},
            {"picas": 6, "length": 110.0},
            {"picas": 7, "length": 106.0},
            {"picas": 8, "length": 105.0},
            {"picas": 9, "length": 98.0},
            {"picas": 10, "length": 94.0},
            {"picas": 15, "length": 74.0, "terminal": True},
        ],
    },
    "grava": {
        "label": "Grava y arena silicea",
        "sin": [
            {"picas": 0, "length": 162.0},
            {"picas": 1, "length": 158.0},
            {"picas": 2, "length": 154.0},
            {"picas": 3, "length": 150.0},
            {"picas": 4, "length": 146.0},
            {"picas": 5, "length": 142.0},
            {"picas": 6, "length": 138.0},
            {"picas": 7, "length": 134.0},
            {"picas": 8, "length": 130.0},
            {"picas": 9, "length": 126.0},
            {"picas": 10, "length": 122.0},
            {"picas": 15, "length": 102.0},
            {"picas": 20, "length": 82.0, "terminal": True},
        ],
        "con": [
            {"picas": 0, "length": 400.0},
            {"picas": 1, "length": 396.0},
            {"picas": 2, "length": 392.0},
            {"picas": 3, "length": 388.0},
            {"picas": 4, "length": 384.0},
            {"picas": 5, "length": 380.0},
            {"picas": 6, "length": 376.0},
            {"picas": 7, "length": 372.0},
            {"picas": 8, "length": 368.0},
            {"picas": 9, "length": 364.0},
            {"picas": 10, "length": 360.0},
            {"picas": 15, "length": 340.0},
            {"picas": 20, "length": 320.0},
            {"picas": 30, "length": 280.0},
            {"picas": 40, "length": 240.0},
            {"picas": 50, "length": 200.0, "terminal": True},
        ],
    },
}


def _format_value(value, min_digits=0, max_digits=2):
    return f"{value:.{max_digits}f}".rstrip("0").rstrip(".")


def _format_meters(value):
    return _format_value(value, 0, 2) + " m"


def _format_rt_text(value):
    return "< " + _format_value(value, 0, 2) + " ohm"


def _picas_text(value):
    if value == 0:
        return "0 picas (solo anillo)"
    if value == 1:
        return "1 pica de 2 m"
    return f"{int(value)} picas de 2 m"


def _badge_class_for_tone(tone):
    if tone == "ok":
        return "status-ok"
    if tone == "warn":
        return "status-warn"
    return "status-alert"


def _build_mode_error(message):
    return {
        "ok": False,
        "summary": message,
        "warnings": [message],
        "explanations": [],
        "result": None,
    }


def _get_standard_rt(lightning_mode):
    return 15.0 if lightning_mode == "con" else 37.0


def _get_target_context(input_data):
    standard_rt = _get_standard_rt(input_data["lightning_mode"])
    requested_target = input_data["target_rt"] if input_data["target_rt"] is not None else standard_rt

    if requested_target <= 0:
        return {
            "valid": False,
            "message": "El Rt objetivo debe ser mayor que 0.",
        }

    adopted_target = standard_rt if requested_target > standard_rt else requested_target
    factor = standard_rt / adopted_target

    return {
        "valid": True,
        "standard_rt": standard_rt,
        "requested_target": requested_target,
        "adopted_target": adopted_target,
        "factor": factor,
        "relaxed": requested_target > standard_rt,
        "stricter": adopted_target < standard_rt,
    }


def _get_selected_series(input_data):
    terrain = TABLE_DATA[input_data["terrain"]]
    rows = terrain[input_data["lightning_mode"]]
    return {
        "terrain_key": input_data["terrain"],
        "terrain": terrain,
        "lightning_mode": input_data["lightning_mode"],
        "rows": rows,
    }


def _resolve_recommendation(series, available_length, target_context, mode):
    for row in series["rows"]:
        adjusted_length = row["length"] * target_context["factor"] if mode == "pro" else row["length"]
        if available_length >= adjusted_length:
            return {
                "mode": mode,
                "picas": row["picas"],
                "base_required_length": row["length"],
                "required_length": adjusted_length,
                "extra_length": 0.0,
                "terminal": bool(row.get("terminal")),
                "factor": target_context["factor"],
                "standard_rt": target_context["standard_rt"],
                "requested_target_rt": target_context["requested_target"],
                "adopted_target_rt": target_context["adopted_target"],
                "relaxed_target": target_context["relaxed"],
                "stricter_target": target_context["stricter"],
            }

    terminal_row = series["rows"][-1]
    adjusted_terminal_length = (
        terminal_row["length"] * target_context["factor"]
        if mode == "pro"
        else terminal_row["length"]
    )

    return {
        "mode": mode,
        "picas": terminal_row["picas"],
        "base_required_length": terminal_row["length"],
        "required_length": adjusted_terminal_length,
        "extra_length": max(0.0, adjusted_terminal_length - available_length),
        "terminal": True,
        "factor": target_context["factor"],
        "standard_rt": target_context["standard_rt"],
        "requested_target_rt": target_context["requested_target"],
        "adopted_target_rt": target_context["adopted_target"],
        "relaxed_target": target_context["relaxed"],
        "stricter_target": target_context["stricter"],
    }


def _build_alert(series, recommendation):
    terrain_label = series["terrain"]["label"].lower()
    with_lightning = series["lightning_mode"] == "con"
    is_strong = (
        recommendation["picas"] >= 20
        or recommendation["required_length"] >= 200
        or recommendation["factor"] >= 1.8
    )
    is_soft = (
        recommendation["terminal"]
        or recommendation["extra_length"] > 0
        or recommendation["factor"] > 1
    )

    if is_strong:
        return {
            "level": "strong",
            "title": "Caso extremo de tabla",
            "text": (
                "La fila aplicada entra en una solucion muy exigente para "
                + terrain_label
                + " "
                + ("con" if with_lightning else "sin")
                + " pararrayos. Tomalo como orientacion conservadora y revisa en proyecto "
                + "alternativas como mayor anillo, tierra de cimentacion, malla o "
                + "electrodos mas profundos."
            ),
        }

    if is_soft:
        return {
            "level": "soft",
            "title": "Fila limite",
            "text": (
                "La recomendacion cae en una fila terminal o requiere afinar la geometria "
                + "del electrodo. Conviene revisar ejecucion, medicion real del terreno y "
                + "margen de diseno antes de darla por cerrada."
            ),
        }

    return None


def _build_diagnostic(recommendation, available_length):
    margin = available_length - recommendation["required_length"]
    if recommendation["extra_length"] > 0:
        tone = "bad"
        return {
            "status": "No viable",
            "status_class": _badge_class_for_tone(tone),
            "tone": tone,
            "severity": "Alta",
            "margin_text": "-" + _format_meters(recommendation["extra_length"]),
            "reading": "La longitud disponible no alcanza la geometria minima necesaria.",
        }

    if (
        recommendation["picas"] >= 20
        or recommendation["required_length"] >= 200
        or recommendation["factor"] >= 1.8
    ):
        tone = "warn"
        return {
            "status": "Viable con revision",
            "status_class": _badge_class_for_tone(tone),
            "tone": tone,
            "severity": "Alta",
            "margin_text": "+" + _format_meters(margin),
            "reading": "La solucion entra en una zona extrema de tabla y debe revisarse en proyecto.",
        }

    if recommendation["terminal"] or recommendation["factor"] > 1.15 or margin < 5:
        tone = "warn"
        return {
            "status": "Viable ajustado",
            "status_class": _badge_class_for_tone(tone),
            "tone": tone,
            "severity": "Media",
            "margin_text": "+" + _format_meters(margin),
            "reading": "Cumple, pero con poco margen o en una fila limite de la tabla.",
        }

    tone = "ok"
    return {
        "status": "Viable",
        "status_class": _badge_class_for_tone(tone),
        "tone": tone,
        "severity": "Baja",
        "margin_text": "+" + _format_meters(margin),
        "reading": "La solucion cae en una zona razonable de tabla y conserva margen de diseno.",
    }


def _build_recommendations(series, recommendation, available_length):
    items = []
    is_ring_only = recommendation["picas"] == 0

    if recommendation["extra_length"] > 0:
        items.append(
            "Aumenta el anillo enterrado en "
            + _format_meters(recommendation["extra_length"])
            + " para alcanzar la fila propuesta."
        )
    elif is_ring_only:
        items.append(
            "La tabla permite resolverlo solo con anillo; centra la ejecucion en continuidad, "
            + "uniones y proteccion anticorrosiva."
        )
    else:
        items.append(
            "La combinacion propuesta es "
            + str(int(recommendation["picas"]))
            + " picas con un anillo equivalente de "
            + _format_meters(recommendation["required_length"])
            + "."
        )

    if recommendation["mode"] == "pro" and recommendation["stricter_target"]:
        items.append(
            "El Rt objetivo pedido es mas exigente que el reglamentario; valida el resultado "
            + "con medicion de resistividad y replanteo de proyecto."
        )

    if recommendation["relaxed_target"]:
        items.append(
            "El objetivo introducido era menos exigente que el reglamentario, por eso el "
            + "predimensionado se ha hecho con el limite legal aplicable."
        )

    if recommendation["picas"] >= 20 or recommendation["required_length"] >= 200:
        items.append(
            "Valora soluciones mas profesionales que la Tabla A pura: tierra de cimentacion, "
            + "malla enterrada o electrodos mas profundos."
        )
        items.append(
            "En terrenos muy desfavorables conviene complementar este predimensionado con "
            + "estudio del terreno y medicion real de Rt tras la ejecucion."
        )
    elif not is_ring_only:
        items.append(
            "Manten las picas repartidas de forma uniforme a lo largo del anillo para no "
            + "penalizar el comportamiento del electrodo."
        )

    if recommendation["extra_length"] == 0 and available_length - recommendation["required_length"] > 10:
        items.append(
            "Dispones de margen de anillo suficiente; puedes mantener la fila propuesta como "
            + "solucion conservadora."
        )

    return items


def _create_scenario_from_row(row, recommendation, available_length, role, title):
    required_length = row["length"] * recommendation["factor"]
    return {
        "title": title,
        "role": role,
        "picas": row["picas"],
        "required_length": required_length,
        "margin": available_length - required_length,
    }


def _build_alternative_scenarios(series, recommendation, available_length):
    rows = series["rows"]
    current_index = next(
        (index for index, row in enumerate(rows) if row["picas"] == recommendation["picas"]),
        -1,
    )
    if current_index < 0:
        return []

    scenarios = [
        _create_scenario_from_row(
            rows[current_index],
            recommendation,
            available_length,
            "primary",
            "Solucion adoptada",
        )
    ]

    if current_index > 0:
        scenarios.append(
            _create_scenario_from_row(
                rows[current_index - 1],
                recommendation,
                available_length,
                "warn",
                "Menos picas",
            )
        )

    if current_index < len(rows) - 1:
        scenarios.append(
            _create_scenario_from_row(
                rows[current_index + 1],
                recommendation,
                available_length,
                "normal",
                "Mas picas",
            )
        )

    return scenarios


def _build_explanation(series, recommendation, available_length):
    terrain_label = series["terrain"]["label"].lower()
    with_lightning = series["lightning_mode"] == "con"
    conductor_text = _format_meters(available_length)
    required_text = _format_meters(recommendation["required_length"])
    base_text = _format_meters(recommendation["base_required_length"])
    picas_text = "solo anillo" if recommendation["picas"] == 0 else _picas_text(recommendation["picas"])

    if recommendation["mode"] == "pro":
        intro = (
            "<p><strong>Metodo aplicado:</strong></p>"
            "<p class='math-line'>L equivalente = L tabla * f = "
            + base_text
            + " * "
            + _format_value(recommendation["factor"], 2, 2)
            + " = "
            + required_text
            + "</p>"
        )
        target_note = (
            "<p>El Rt solicitado era menos exigente que el reglamentario, por eso se ha "
            + "adoptado "
            + _format_rt_text(recommendation["adopted_target_rt"])
            + ".</p>"
            if recommendation["relaxed_target"]
            else "<p>El predimensionado se ha hecho para Rt adoptado "
            + _format_rt_text(recommendation["adopted_target_rt"])
            + ".</p>"
        )

        if recommendation["extra_length"] > 0:
            return (
                intro
                + target_note
                + "<p>Con "
                + conductor_text
                + " disponibles no alcanzas la fila propuesta de "
                + picas_text
                + " para "
                + terrain_label
                + " "
                + ("con" if with_lightning else "sin")
                + " pararrayos.</p>"
                + "<p>Necesitas reforzar el anillo en <span class='exp-highlight'>"
                + _format_meters(recommendation["extra_length"])
                + "</span>.</p>"
            )

        return (
            intro
            + target_note
            + "<p>La primera fila que satisface el predimensionado para "
            + terrain_label
            + " "
            + ("con" if with_lightning else "sin")
            + " pararrayos es <span class='exp-highlight'>"
            + picas_text
            + "</span>.</p>"
            + "<p>La longitud disponible "
            + conductor_text
            + " supera la requerida "
            + required_text
            + ".</p>"
        )

    if recommendation["extra_length"] > 0:
        return (
            "<p><strong>Criterio aplicado:</strong></p>"
            "<p class='math-line'>L real = "
            + conductor_text
            + " &lt; L tabla = "
            + required_text
            + "</p>"
            + "<p>Para "
            + terrain_label
            + " "
            + ("con" if with_lightning else "sin")
            + " pararrayos, la tabla agota su fila util en "
            + picas_text
            + ".</p>"
            + "<p>Con la longitud actual no llegas a esa fila minima, asi que debes aumentar "
            + "el anillo en <span class='exp-highlight'>"
            + _format_meters(recommendation["extra_length"])
            + "</span>.</p>"
            + "<p><strong>Objetivo orientativo:</strong> Rt "
            + _format_rt_text(recommendation["standard_rt"])
            + ".</p>"
        )

    return (
        "<p><strong>Criterio aplicado:</strong></p>"
        "<p class='math-line'>L real = "
        + conductor_text
        + " &gt;= L tabla = "
        + required_text
        + "</p>"
        + "<p>La primera fila que cumple para "
        + terrain_label
        + " "
        + ("con" if with_lightning else "sin")
        + " pararrayos es la de <span class='exp-highlight'>"
        + picas_text
        + "</span>.</p>"
        + "<p>Con esa combinacion, la tabla orienta a un objetivo de <strong>Rt "
        + _format_rt_text(recommendation["standard_rt"])
        + "</strong>.</p>"
    )


def run_tierra(input_data):
    available_length = input_data["length"]
    if available_length is None:
        return _build_mode_error("Introduce una longitud de conductor enterrado.")
    if available_length < 0:
        return _build_mode_error("La longitud del conductor enterrado no puede ser negativa.")

    target_context = _get_target_context(input_data)
    if not target_context["valid"]:
        return _build_mode_error(target_context["message"])

    mode = input_data["mode"]
    series = _get_selected_series(input_data)
    recommendation = _resolve_recommendation(series, available_length, target_context, mode)
    diagnostic = _build_diagnostic(recommendation, available_length)
    alert = _build_alert(series, recommendation)
    proposals = _build_recommendations(series, recommendation, available_length)
    alternatives = _build_alternative_scenarios(series, recommendation, available_length)
    explanation_html = _build_explanation(series, recommendation, available_length)
    is_ring_only = recommendation["picas"] == 0

    if mode == "pro":
        if recommendation["extra_length"] > 0:
            compare_state = (
                "Con el Rt adoptado y la longitud disponible, la propuesta todavia necesita "
                "reforzar el anillo."
            )
            summary = "La longitud disponible no alcanza la propuesta para el Rt adoptado."
            status = "bad"
        else:
            compare_state = (
                "La longitud disponible permite una propuesta orientativa coherente con el Rt adoptado."
            )
            summary = compare_state
            status = "warn" if diagnostic["tone"] != "ok" else "ok"
    elif recommendation["extra_length"] > 0 and is_ring_only:
        compare_state = (
            "En esta combinacion la tabla sigue indicando solo anillo, pero necesitas aumentar "
            "su longitud para que sea valido."
        )
        summary = compare_state
        status = "bad"
    elif recommendation["extra_length"] > 0:
        compare_state = "La tabla exige mas anillo enterrado para que esa fila de picas sea valida."
        summary = compare_state
        status = "bad"
    elif is_ring_only:
        compare_state = "Con esta longitud, la tabla permite resolverlo solo con el anillo, sin picas adicionales."
        summary = compare_state
        status = "warn" if diagnostic["tone"] != "ok" else "ok"
    else:
        compare_state = "La longitud disponible ya cumple con la primera fila minima aplicable de la tabla."
        summary = compare_state
        status = "warn" if diagnostic["tone"] != "ok" else "ok"

    warnings = []
    if recommendation["extra_length"] > 0:
        warnings.append(
            "Falta longitud de anillo: necesitas "
            + _format_meters(recommendation["extra_length"])
            + " adicionales."
        )
    if alert:
        warnings.append(alert["title"] + ": " + alert["text"])

    effective_rt_value = (
        recommendation["adopted_target_rt"]
        if recommendation["mode"] == "pro"
        else recommendation["standard_rt"]
    )

    return {
        "ok": True,
        "summary": summary,
        "warnings": warnings,
        "explanations": [
            "Serie de tabla usada: "
            + series["terrain"]["label"]
            + " / "
            + ("con pararrayos" if series["lightning_mode"] == "con" else "sin pararrayos")
            + ".",
            (
                "Modo pro con factor f = "
                + _format_value(recommendation["factor"], 2, 2)
                + " sobre la tabla base."
            )
            if mode == "pro"
            else "Modo verificacion directa sobre la Tabla A reglamentaria.",
        ],
        "result": {
            "headline": (
                str(int(recommendation["picas"])) + (" pica" if recommendation["picas"] == 1 else " picas")
            ),
            "status": status,
            "mode": mode,
            "observation": compare_state,
            "series": {
                "terrain_key": series["terrain_key"],
                "terrain_label": series["terrain"]["label"],
                "lightning_mode": series["lightning_mode"],
            },
            "recommendation": recommendation,
            "diagnostic": diagnostic,
            "alert": alert,
            "proposals": proposals,
            "alternatives": alternatives,
            "explanation_html": explanation_html,
            "calculation": {
                "result_label": "Picas propuestas" if mode == "pro" else "Picas minimas",
                "result_value": recommendation["picas"],
                "result_unit": "pica" if recommendation["picas"] == 1 else "picas",
                "real_length_text": _format_meters(available_length),
                "required_length_text": _format_meters(recommendation["required_length"]),
                "minimum_length_text": _format_meters(recommendation["required_length"]),
                "extra_length_text": (
                    _format_meters(recommendation["extra_length"])
                    if recommendation["extra_length"] > 0
                    else "0 m"
                ),
                "summary_length_label": (
                    "Longitud equivalente requerida" if mode == "pro" else "Longitud minima segun tabla"
                ),
                "summary_target_label": "Rt adoptado" if mode == "pro" else "Objetivo Rt",
                "target_rt_text": "Rt " + _format_rt_text(effective_rt_value),
                "applied_row_text": _picas_text(recommendation["picas"]),
                "compare_state_text": compare_state,
                "is_ring_only": is_ring_only,
                "effective_rt_value": effective_rt_value,
            },
            "input_snapshot": input_data,
        },
    }
