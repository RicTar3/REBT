CALIBRES_COMERCIALES = [2, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630]
SECCION_REF_CU_A1_3X_XLPE = [
    {"section": 1.5, "iz": 15.5},
    {"section": 2.5, "iz": 20.0},
    {"section": 4.0, "iz": 28.0},
    {"section": 6.0, "iz": 36.0},
    {"section": 10.0, "iz": 49.0},
    {"section": 16.0, "iz": 66.0},
    {"section": 25.0, "iz": 86.0},
    {"section": 35.0, "iz": 106.0},
    {"section": 50.0, "iz": 128.0},
    {"section": 70.0, "iz": 162.0},
    {"section": 95.0, "iz": 196.0},
    {"section": 120.0, "iz": 226.0},
    {"section": 150.0, "iz": 259.0},
    {"section": 185.0, "iz": 294.0},
    {"section": 240.0, "iz": 345.0},
]
SECCION_REF_AL_A1_3X_XLPE = [
    {"section": 2.5, "iz": 16.5},
    {"section": 4.0, "iz": 22.0},
    {"section": 6.0, "iz": 29.0},
    {"section": 10.0, "iz": 40.0},
    {"section": 16.0, "iz": 52.0},
    {"section": 25.0, "iz": 66.0},
    {"section": 35.0, "iz": 81.0},
    {"section": 50.0, "iz": 100.0},
    {"section": 70.0, "iz": 127.0},
    {"section": 95.0, "iz": 154.0},
    {"section": 120.0, "iz": 179.0},
    {"section": 150.0, "iz": 205.0},
    {"section": 185.0, "iz": 232.0},
    {"section": 240.0, "iz": 273.0},
]
DIAMETRO_TUBO_LGA_BY_SECTION = {
    25: 110,
    35: 110,
    50: 125,
    70: 140,
    95: 140,
    120: 160,
    150: 160,
    185: 180,
    240: 200,
}
FACTOR_FUSIBLE_GG = 0.91
INSTALLATION_REF_LABEL = "A1, 3 conductores XLPE"
INTRO_MESSAGE = (
    "Para empezar el calculo introduce la intensidad del circuito Ib "
    "y verifica la intensidad del conductor Iz."
)


def _format_number(value, max_digits=2):
    if value is None:
        return "-"
    return f"{value:.{max_digits}f}".rstrip("0").rstrip(".")


def _format_amp(value):
    return _format_number(value, 2) + " A"


def _format_section(value):
    return _format_number(value, 1) + " mm2"


def _format_diameter(value):
    return _format_number(value, 0) + " mm"


def _relation_ok(ib, inn, iz):
    if not (ib and inn and iz):
        return False
    return inn >= ib and inn <= FACTOR_FUSIBLE_GG * iz


def _get_section_ref_by_iz(table_data, iz_value):
    if not (iz_value and iz_value > 0):
        return None

    for row in table_data:
        if abs(row["iz"] - iz_value) < 0.01:
            return row

    for row in table_data:
        if row["iz"] >= iz_value:
            return row

    return None


def _get_material_code_by_iz(iz_value):
    if not (iz_value and iz_value > 0):
        return "NONE"

    in_cu = any(abs(row["iz"] - iz_value) < 0.01 for row in SECCION_REF_CU_A1_3X_XLPE)
    in_al = any(abs(row["iz"] - iz_value) < 0.01 for row in SECCION_REF_AL_A1_3X_XLPE)

    if in_cu and not in_al:
        return "CU"
    if in_al and not in_cu:
        return "AL"
    if in_cu and in_al:
        return "BOTH"
    return "UNKNOWN"


def _get_material_label(material_code):
    if material_code == "CU":
        return "COBRE"
    if material_code == "AL":
        return "ALUMINIO"
    if material_code == "BOTH":
        return "COBRE / ALUMINIO"
    if material_code == "UNKNOWN":
        return "No identificable"
    return "-"


def _get_material_explanation(material_code):
    if material_code == "CU":
        return "cobre"
    if material_code == "AL":
        return "aluminio"
    if material_code == "BOTH":
        return "cobre / aluminio"
    if material_code == "UNKNOWN":
        return "no identificable"
    return "sin dato"


def _get_tube_diameter_by_section(section):
    if not (section and section > 0):
        return None
    if section <= 16:
        return 75
    return DIAMETRO_TUBO_LGA_BY_SECTION.get(int(round(section)))


def _build_material_branch(row):
    if not row:
        return {
            "section": None,
            "section_label": "fuera de rango",
            "tube_diameter": None,
            "tube_label": "fuera de tabla",
        }

    tube_diameter = _get_tube_diameter_by_section(row["section"])
    return {
        "section": row["section"],
        "section_label": _format_section(row["section"]),
        "tube_diameter": tube_diameter,
        "tube_label": _format_diameter(tube_diameter) if tube_diameter else "fuera de tabla",
    }


def _build_conductor_data(iz):
    material_code = _get_material_code_by_iz(iz)
    ref_cu = _get_section_ref_by_iz(SECCION_REF_CU_A1_3X_XLPE, iz)
    ref_al = _get_section_ref_by_iz(SECCION_REF_AL_A1_3X_XLPE, iz)

    return {
        "iz": iz,
        "installation_reference": INSTALLATION_REF_LABEL,
        "material_code": material_code,
        "material_label": _get_material_label(material_code),
        "material_explanation": _get_material_explanation(material_code),
        "copper": _build_material_branch(ref_cu),
        "aluminum": _build_material_branch(ref_al),
    }


def _find_basic_candidate(ib, iz):
    if not (ib and ib > 0 and iz and iz > 0):
        return None
    if ib > iz:
        return None
    return next(
        (
            nominal
            for nominal in CALIBRES_COMERCIALES
            if nominal >= ib and nominal <= iz
        ),
        None,
    )


def _find_gg_candidate(ib, iz, gg_limit):
    if not (ib and ib > 0 and iz and iz > 0 and gg_limit and gg_limit > 0):
        return None
    if ib > iz or ib > gg_limit:
        return None
    return next(
        (
            nominal
            for nominal in CALIBRES_COMERCIALES
            if nominal >= ib and nominal <= gg_limit
        ),
        None,
    )


def _build_margin_info(in_value, limit_value):
    if not (in_value and in_value > 0 and limit_value and limit_value > 0):
        return None

    diff = limit_value - in_value
    abs_diff = abs(diff)
    pct = (abs_diff / limit_value) * 100.0 if limit_value else None
    return {
        "acceptable": diff >= 0,
        "difference": diff,
        "absolute_difference": abs_diff,
        "difference_label": _format_amp(abs_diff),
        "percent_difference": pct,
    }


def _build_section_target(iz_target):
    if not (iz_target and iz_target > 0):
        return None

    ref_cu = _get_section_ref_by_iz(SECCION_REF_CU_A1_3X_XLPE, iz_target)
    ref_al = _get_section_ref_by_iz(SECCION_REF_AL_A1_3X_XLPE, iz_target)

    return {
        "required_iz": iz_target,
        "required_iz_label": _format_amp(iz_target),
        "copper_section": ref_cu["section"] if ref_cu else None,
        "copper_section_label": _format_section(ref_cu["section"]) if ref_cu else "fuera de rango",
        "aluminum_section": ref_al["section"] if ref_al else None,
        "aluminum_section_label": _format_section(ref_al["section"]) if ref_al else "fuera de rango",
    }


def _resolve_manual_state(ib, nominal_current, iz):
    if not (nominal_current and nominal_current > 0):
        return "none"
    if not (ib and ib > 0 and iz and iz > 0):
        return "pendiente"
    if _relation_ok(ib, nominal_current, iz):
        return "valido"
    if nominal_current >= ib and nominal_current <= iz:
        return "basico"
    return "invalido"


def _build_scheme_message(ib, iz, nominal_current, manual_state, material_label):
    if not (ib and ib > 0 and iz and iz > 0):
        return {
            "tone": "warn",
            "text": "",
        }

    if not (nominal_current and nominal_current > 0):
        return {
            "tone": "warn",
            "text": "No hay In para evaluar la relacion.",
        }

    limit_label = _format_amp(FACTOR_FUSIBLE_GG * iz)
    suffix = f" ({material_label})" if material_label and material_label != "-" else ""

    if manual_state == "valido":
        return {
            "tone": "ok",
            "text": f"Manual valido{suffix}: Ib <= In <= 0.91 * Iz ({limit_label}).",
        }
    if manual_state == "basico":
        return {
            "tone": "warn",
            "text": f"Cumple basico{suffix}: Ib <= In <= Iz, pero supera 0.91 * Iz.",
        }
    if manual_state == "invalido":
        return {
            "tone": "warn",
            "text": "Manual no valido: no cumple Ib <= In <= 0.91 * Iz.",
        }
    if _relation_ok(ib, nominal_current, iz):
        return {
            "tone": "ok",
            "text": f"Cumple: Ib <= In <= 0.91 * Iz ({limit_label}).",
        }
    return {
        "tone": "warn",
        "text": "No cumple la relacion Ib <= In <= 0.91 * Iz.",
    }


def _build_result(
    input_data,
    summary,
    status,
    warnings,
    explanations,
    headline,
    detail_message,
    detail_tone,
    verification_message,
    verification_tone,
    scheme_message,
    conductor_data,
    manual_state,
    recommended_nominal,
    recommended_type,
    gg_candidate,
    basic_candidate,
    gg_limit,
    margin_info,
    section_target,
):
    manual_nominal = input_data["nominal_current"]
    return {
        "ok": True,
        "summary": summary,
        "warnings": warnings,
        "explanations": explanations,
        "result": {
            "headline": headline,
            "status": status,
            "mode": "fusible",
            "observation": summary,
            "fuse": {
                "recommended_nominal": recommended_nominal,
                "recommended_label": _format_amp(recommended_nominal) if recommended_nominal else "-",
                "recommended_type": recommended_type,
                "gg_candidate": gg_candidate,
                "basic_candidate": basic_candidate,
                "manual_nominal": manual_nominal,
                "manual_state": manual_state,
                "gg_limit": gg_limit,
                "gg_limit_label": _format_amp(gg_limit) if gg_limit else "-",
                "margin": margin_info,
            },
            "conductor": conductor_data,
            "checks": {
                "has_ib": bool(input_data["ib"] and input_data["ib"] > 0),
                "has_iz": bool(input_data["iz"] and input_data["iz"] > 0),
                "has_manual_nominal": bool(manual_nominal and manual_nominal > 0),
                "ib_le_iz": bool(
                    input_data["ib"] and input_data["iz"] and input_data["ib"] <= input_data["iz"]
                ),
                "manual_basic_relation": bool(
                    input_data["ib"]
                    and input_data["iz"]
                    and manual_nominal
                    and manual_nominal >= input_data["ib"]
                    and manual_nominal <= input_data["iz"]
                ),
                "manual_gg_relation": _relation_ok(input_data["ib"], manual_nominal, input_data["iz"]),
            },
            "messages": {
                "detail": {
                    "tone": detail_tone,
                    "text": detail_message,
                },
                "verification": {
                    "tone": verification_tone,
                    "text": verification_message,
                },
                "scheme": scheme_message,
            },
            "calculation": {
                "factor_gg": FACTOR_FUSIBLE_GG,
                "gg_limit": gg_limit,
                "section_target": section_target,
            },
            "input_snapshot": input_data,
        },
    }


def run_fusible(input_data):
    ib = input_data["ib"] or 0.0
    nominal_current = input_data["nominal_current"] or 0.0
    iz = input_data["iz"] or 0.0

    has_ib = ib > 0
    has_iz = iz > 0
    has_manual_nominal = nominal_current > 0
    gg_limit = FACTOR_FUSIBLE_GG * iz if has_iz else None
    manual_state = _resolve_manual_state(ib, nominal_current, iz)
    basic_candidate = _find_basic_candidate(ib, iz)
    gg_candidate = _find_gg_candidate(ib, iz, gg_limit)
    recommended_nominal = gg_candidate if gg_candidate is not None else basic_candidate
    recommended_type = "gG" if gg_candidate is not None else ("basico" if basic_candidate is not None else None)
    conductor_data = _build_conductor_data(iz)
    margin_reference = nominal_current if has_manual_nominal else recommended_nominal
    margin_info = _build_margin_info(margin_reference, gg_limit)
    material_label = conductor_data["material_label"]
    material_explanation = conductor_data["material_explanation"]
    section_target = None

    explanations = []
    if has_iz:
        explanations.append(
            "Se usa el limite gG orientativo In <= 0.91 * Iz, con un maximo de "
            + _format_amp(gg_limit)
            + "."
        )
        explanations.append(
            "Referencia de conductor: "
            + INSTALLATION_REF_LABEL
            + " (material detectado: "
            + material_label
            + ")."
        )

    if not has_ib or not has_iz:
        summary = "Faltan Ib o Iz para completar la verificacion del fusible."
        detail_message = (
            "Has introducido In = "
            + _format_amp(nominal_current)
            + ", pero faltan Ib o Iz para validarlo."
            if has_manual_nominal
            else INTRO_MESSAGE
        )
        verification_message = (
            "Material: " + material_explanation + "."
            if has_iz
            else "Material pendiente de identificar."
        )
        scheme_message = _build_scheme_message(ib, iz, nominal_current, manual_state, material_label)
        return _build_result(
            input_data=input_data,
            summary=summary,
            status="info",
            warnings=[],
            explanations=explanations,
            headline="-",
            detail_message=detail_message,
            detail_tone="info",
            verification_message=verification_message,
            verification_tone="info",
            scheme_message=scheme_message,
            conductor_data=conductor_data,
            manual_state=manual_state,
            recommended_nominal=recommended_nominal,
            recommended_type=recommended_type,
            gg_candidate=gg_candidate,
            basic_candidate=basic_candidate,
            gg_limit=gg_limit,
            margin_info=margin_info,
            section_target=None,
        )

    if ib > iz:
        summary = "Ib supera Iz; la carga declarada no es compatible con el conductor."
        warnings = [summary]
        detail_message = "La intensidad del conductor debe ser mayor o igual que la del circuito."
        verification_message = "Material: " + material_explanation + ". Relacion de intensidades no valida."
        scheme_message = _build_scheme_message(ib, iz, nominal_current, manual_state, material_label)
        return _build_result(
            input_data=input_data,
            summary=summary,
            status="bad",
            warnings=warnings,
            explanations=explanations,
            headline="No valido",
            detail_message=detail_message,
            detail_tone="warn",
            verification_message=verification_message,
            verification_tone="warn",
            scheme_message=scheme_message,
            conductor_data=conductor_data,
            manual_state=manual_state,
            recommended_nominal=None,
            recommended_type=None,
            gg_candidate=None,
            basic_candidate=None,
            gg_limit=gg_limit,
            margin_info=margin_info,
            section_target=None,
        )

    if has_manual_nominal:
        scheme_message = _build_scheme_message(ib, iz, nominal_current, manual_state, material_label)

        if manual_state == "valido":
            summary = "La verificacion del fusible cumple Ib <= In <= 0.91 * Iz."
            detail_message = "La relacion de intensidades es correcta."
            verification_message = (
                "Material: "
                + material_explanation
                + ". Relacion correcta: 0.91 * Iz >= In >= Ib."
            )
            return _build_result(
                input_data=input_data,
                summary=summary,
                status="ok",
                warnings=[],
                explanations=explanations,
                headline=_format_amp(recommended_nominal) if recommended_nominal else "-",
                detail_message=detail_message,
                detail_tone="ok",
                verification_message=verification_message,
                verification_tone="ok",
                scheme_message=scheme_message,
                conductor_data=conductor_data,
                manual_state=manual_state,
                recommended_nominal=recommended_nominal,
                recommended_type=recommended_type,
                gg_candidate=gg_candidate,
                basic_candidate=basic_candidate,
                gg_limit=gg_limit,
                margin_info=margin_info,
                section_target=None,
            )

        if manual_state == "basico":
            summary = "Cumple Ib <= In <= Iz, pero el criterio gG no queda cubierto."
            warnings = [summary]
            detail_message = (
                "La relacion basica de intensidades es correcta, pero para cumplir el criterio "
                "de proteccion con fusible gG se debe aumentar la seccion del conductor."
            )
            verification_message = (
                "Material: "
                + material_explanation
                + ". Cumple Iz >= In >= Ib, pero supera 0.91 * Iz."
            )
            return _build_result(
                input_data=input_data,
                summary=summary,
                status="warn",
                warnings=warnings,
                explanations=explanations,
                headline=_format_amp(recommended_nominal) if recommended_nominal else "-",
                detail_message=detail_message,
                detail_tone="warn",
                verification_message=verification_message,
                verification_tone="ok",
                scheme_message=scheme_message,
                conductor_data=conductor_data,
                manual_state=manual_state,
                recommended_nominal=recommended_nominal,
                recommended_type=recommended_type,
                gg_candidate=gg_candidate,
                basic_candidate=basic_candidate,
                gg_limit=gg_limit,
                margin_info=margin_info,
                section_target=None,
            )

        summary = "La intensidad nominal manual no cumple la verificacion del fusible."
        warnings = [summary]
        if nominal_current > gg_limit:
            section_target = _build_section_target(nominal_current / FACTOR_FUSIBLE_GG)
            detail_message = (
                "Debes subir la seccion del conductor para que Iz alcance al menos "
                + section_target["required_iz_label"]
                + "."
            )
        else:
            detail_message = (
                "In es menor que Ib. Este caso no se corrige con seccion de conductor: "
                "sube In o reduce Ib."
            )
        verification_message = (
            "Material: "
            + material_explanation
            + ". No cumple Iz >= In >= Ib."
        )
        return _build_result(
            input_data=input_data,
            summary=summary,
            status="bad",
            warnings=warnings,
            explanations=explanations,
            headline=_format_amp(recommended_nominal) if recommended_nominal else "-",
            detail_message=detail_message,
            detail_tone="warn",
            verification_message=verification_message,
            verification_tone="warn",
            scheme_message=scheme_message,
            conductor_data=conductor_data,
            manual_state=manual_state,
            recommended_nominal=recommended_nominal,
            recommended_type=recommended_type,
            gg_candidate=gg_candidate,
            basic_candidate=basic_candidate,
            gg_limit=gg_limit,
            margin_info=margin_info,
            section_target=section_target,
        )

    if recommended_nominal is None:
        summary = "Sin calibre comercial recomendado con los datos actuales."
        warnings = [summary]
        detail_message = summary
        verification_message = "Material: " + material_explanation + "."
        scheme_message = {
            "tone": "warn",
            "text": "Introduce In para verificar la relacion de intensidades.",
        }
        return _build_result(
            input_data=input_data,
            summary=summary,
            status="warn",
            warnings=warnings,
            explanations=explanations,
            headline="No disponible",
            detail_message=detail_message,
            detail_tone="warn",
            verification_message=verification_message,
            verification_tone="info",
            scheme_message=scheme_message,
            conductor_data=conductor_data,
            manual_state=manual_state,
            recommended_nominal=None,
            recommended_type=None,
            gg_candidate=None,
            basic_candidate=None,
            gg_limit=gg_limit,
            margin_info=margin_info,
            section_target=None,
        )

    if gg_candidate is not None:
        summary = "Se propone un fusible comercial orientativo; falta validar la In introducida."
        warnings = []
        status = "info"
    else:
        summary = "Solo hay recomendacion basica por Ib <= In <= Iz; el criterio gG no queda asegurado."
        warnings = [summary]
        status = "warn"

    detail_message = "Introduce In para verificar si el calibre es adecuado."
    verification_message = "Material: " + material_explanation + "."
    scheme_message = {
        "tone": "warn",
        "text": "Introduce In para verificar la relacion de intensidades.",
    }
    return _build_result(
        input_data=input_data,
        summary=summary,
        status=status,
        warnings=warnings,
        explanations=explanations,
        headline=_format_amp(recommended_nominal),
        detail_message=detail_message,
        detail_tone="info",
        verification_message=verification_message,
        verification_tone="info",
        scheme_message=scheme_message,
        conductor_data=conductor_data,
        manual_state=manual_state,
        recommended_nominal=recommended_nominal,
        recommended_type=recommended_type,
        gg_candidate=gg_candidate,
        basic_candidate=basic_candidate,
        gg_limit=gg_limit,
        margin_info=margin_info,
        section_target=None,
    )
