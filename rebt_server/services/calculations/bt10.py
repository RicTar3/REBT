KS_REFERENCE_TABLE = {
    1: 1.0,
    2: 2.0,
    3: 3.0,
    4: 3.8,
    5: 4.6,
    6: 5.4,
    7: 6.2,
    8: 7.0,
    9: 7.8,
    10: 8.5,
    11: 9.2,
    12: 9.9,
    13: 10.6,
    14: 11.3,
    15: 11.9,
    16: 12.5,
    17: 13.1,
    18: 13.7,
    19: 14.3,
    20: 14.8,
    21: 15.3,
}

ITA_CATALOG = [
    {"type": "ITA-1", "kw": 4.5},
    {"type": "ITA-2", "kw": 7.5},
    {"type": "ITA-3", "kw": 11.5},
    {"type": "ITA-4", "kw": 18.5},
    {"type": "ITA-5", "kw": 29.5},
    {"type": "ITA-6", "kw": 46.0},
]

CV_TO_W = 736.0
GARAGE_MINIMUM_POWER = 3450.0
LOCALS_MINIMUM_POWER = 3450.0
VE_BASE_POWER_PER_PLACE = 3680.0


def _to_number(value):
    if value is None:
        return 0.0
    return float(value)


def _closest_ita(kw):
    if not kw > 0:
        return None

    closest = ITA_CATALOG[0]
    for candidate in ITA_CATALOG[1:]:
        if abs(candidate["kw"] - kw) < abs(closest["kw"] - kw):
            closest = candidate
    return closest


def _format_compact(value):
    return f"{value:.2f}".rstrip("0").rstrip(".")


def _format_ita_label(kw, index):
    label = f"A{index}: "
    if not kw > 0:
        return label + "-"

    detected = _closest_ita(kw)
    if detected is None:
        return label + "-"

    if abs(kw - detected["kw"]) <= 0.35:
        return label + detected["type"]

    return label + "fuera (" + _format_compact(kw) + " kW)"


def _reference_ks(total_dwellings):
    rounded = int(total_dwellings)
    if total_dwellings != rounded:
        return None
    return KS_REFERENCE_TABLE.get(rounded)


def _build_viviendas(input_data):
    basic_groups = input_data["viviendas"]["basic_groups"]
    elevated_groups = input_data["viviendas"]["elevated_groups"]
    ks_input = _to_number(input_data["viviendas"].get("ks"))

    basic_count = 0.0
    elevated_count = 0.0
    weighted_power_sum = 0.0

    normalized_basic = []
    for group in basic_groups:
        count = _to_number(group["count"])
        power = _to_number(group["power"])
        basic_count += count
        weighted_power_sum += count * power
        normalized_basic.append(
            {
                "count": count,
                "power": power,
                "subtotal_power": count * power,
            }
        )

    normalized_elevated = []
    for group in elevated_groups:
        count = _to_number(group["count"])
        power = _to_number(group["power"])
        elevated_count += count
        weighted_power_sum += count * power
        normalized_elevated.append(
            {
                "count": count,
                "power": power,
                "subtotal_power": count * power,
            }
        )

    total_dwellings = basic_count + elevated_count
    average_power = weighted_power_sum / total_dwellings if total_dwellings > 0 else 0.0
    auto_formula = total_dwellings > 21
    ks_reference = _reference_ks(total_dwellings)
    warnings = []

    if auto_formula:
        ks_applied = 15.3 + (total_dwellings - 21.0) * 0.5
        ks_source = "auto_formula"
    else:
        ks_applied = ks_input
        ks_source = "manual" if ks_input > 0 else "missing"
        if total_dwellings > 0 and ks_input <= 0:
            warnings.append(
                "Falta definir el coeficiente de simultaneidad ks para el bloque de viviendas."
            )

    return {
        "basic_groups": normalized_basic,
        "elevated_groups": normalized_elevated,
        "basic_count": basic_count,
        "elevated_count": elevated_count,
        "total_dwellings": total_dwellings,
        "weighted_power_sum": weighted_power_sum,
        "average_power": average_power,
        "ks_input": ks_input,
        "ks_reference": ks_reference,
        "ks_applied": ks_applied,
        "ks_source": ks_source,
        "auto_formula": auto_formula,
        "formula_n": total_dwellings if auto_formula else None,
        "formula_value": ks_applied if auto_formula else None,
        "total_power": average_power * ks_applied,
        "warnings": warnings,
    }


def _build_ascensores(input_data):
    entries = []
    entered_kw = []
    total_kw = 0.0
    max_kw = 0.0

    for index, entry in enumerate(input_data["ascensores"], start=1):
        input_kw = _to_number(entry["power_kw"])
        total_kw += input_kw
        if input_kw > max_kw:
            max_kw = input_kw
        if input_kw > 0:
            entered_kw.append(input_kw)
        entries.append(
            {
                "index": index,
                "input_kw": input_kw,
                "ita_label": _format_ita_label(input_kw, index),
            }
        )

    base_kw = total_kw - max_kw
    applied_total_kw = base_kw + max_kw * 1.3 if total_kw > 0 else 0.0

    return {
        "entries": entries,
        "ita_labels": [item["ita_label"] for item in entries],
        "entered_kw": entered_kw,
        "sum_kw": total_kw,
        "max_kw": max_kw,
        "base_kw": base_kw,
        "total_kw": applied_total_kw,
        "total_power": applied_total_kw * 1000.0,
        "ita_summary": " | ".join(item["ita_label"] for item in entries) if entries else "-",
    }


def _build_grupo_presion(input_data):
    entries = []
    sum_power = 0.0
    max_power = 0.0

    for index, entry in enumerate(input_data["grupo_presion"], start=1):
        input_value = _to_number(entry["power"])
        unit = entry["unit"]
        power_w = input_value * CV_TO_W if unit == "cv" else input_value
        sum_power += power_w
        if power_w > max_power:
            max_power = power_w
        entries.append(
            {
                "index": index,
                "input_value": input_value,
                "unit": unit,
                "power_w": power_w,
            }
        )

    total_power = sum_power + max_power * 0.25 if entries else 0.0

    return {
        "entries": entries,
        "sum_power": sum_power,
        "max_power": max_power,
        "total_power": total_power,
    }


def _build_alumbrado(input_data):
    entries = []
    incandescent_power = 0.0
    discharge_base_power = 0.0
    discharge_extra_power = 0.0

    for index, entry in enumerate(input_data["alumbrado"], start=1):
        area = _to_number(entry["area"])
        coefficient = _to_number(entry["coefficient"])
        lighting_type = entry["lighting_type"]
        base_power = area * coefficient
        extra_power = base_power * 0.8 if lighting_type == "descarga" else 0.0
        applied_power = base_power + extra_power

        if lighting_type == "descarga":
            discharge_base_power += base_power
            discharge_extra_power += extra_power
        else:
            incandescent_power += base_power

        entries.append(
            {
                "index": index,
                "area": area,
                "coefficient": coefficient,
                "lighting_type": lighting_type,
                "base_power": base_power,
                "extra_power": extra_power,
                "applied_power": applied_power,
            }
        )

    total_power = incandescent_power + discharge_base_power + discharge_extra_power

    return {
        "entries": entries,
        "incandescent_power": incandescent_power,
        "discharge_base_power": discharge_base_power,
        "discharge_extra_power": discharge_extra_power,
        "show_discharge_extra": discharge_extra_power > 0,
        "total_power": total_power,
    }


def _build_locales(input_data):
    rows = []
    total_power = 0.0

    for index, row in enumerate(input_data["locales"], start=1):
        area = _to_number(row["area"])
        raw_power = area * 100.0
        minimum_applied = raw_power > 0 and raw_power < LOCALS_MINIMUM_POWER
        applied_power = LOCALS_MINIMUM_POWER if minimum_applied else max(raw_power, 0.0)
        total_power += applied_power
        rows.append(
            {
                "index": index,
                "area": area,
                "raw_power": raw_power,
                "applied_power": applied_power,
                "minimum_applied": minimum_applied,
            }
        )

    return {
        "rows": rows,
        "total_power": total_power,
    }


def _garage_row_factor(entry):
    ventilation = entry["ventilation"]
    if ventilation == "natural":
        return 10.0
    return 20.0


def _build_garaje(input_data):
    rows = []
    raw_power = 0.0
    natural_area = 0.0
    forced_area = 0.0
    natural_power = 0.0
    forced_power = 0.0

    for index, row in enumerate(input_data["garaje"], start=1):
        area = _to_number(row["area"])
        ventilation = row["ventilation"]
        factor = _garage_row_factor(row)
        power = area * factor
        raw_power += power

        if ventilation == "natural":
            natural_area += area
            natural_power += power
        else:
            forced_area += area
            forced_power += power

        rows.append(
            {
                "index": index,
                "area": area,
                "ventilation": ventilation,
                "factor": factor,
                "power": power,
            }
        )

    minimum_applied = raw_power > 0 and raw_power < GARAGE_MINIMUM_POWER
    total_power = GARAGE_MINIMUM_POWER if minimum_applied else raw_power

    return {
        "rows": rows,
        "natural_area": natural_area,
        "forced_area": forced_area,
        "natural_power": natural_power,
        "forced_power": forced_power,
        "raw_power": raw_power,
        "minimum_applied": minimum_applied,
        "minimum_power": GARAGE_MINIMUM_POWER,
        "total_power": total_power,
    }


def _build_vehiculos(input_data):
    plazas = _to_number(input_data["vehiculos"]["places"])
    mode = input_data["vehiculos"]["mode"]
    simultaneity_factor = 0.3 if mode == "con" else 1.0
    base_power = 0.1 * plazas * VE_BASE_POWER_PER_PLACE
    total_power = base_power * simultaneity_factor

    return {
        "places": plazas,
        "mode": mode,
        "simultaneity_factor": simultaneity_factor,
        "base_power": base_power,
        "total_power": total_power,
    }


def run_bt10(input_data):
    viviendas = _build_viviendas(input_data)
    ascensores = _build_ascensores(input_data)
    grupo_presion = _build_grupo_presion(input_data)
    alumbrado = _build_alumbrado(input_data)
    locales = _build_locales(input_data)
    garaje = _build_garaje(input_data)
    vehiculos = _build_vehiculos(input_data)

    summary = {
        "pv": viviendas["total_power"],
        "asc": ascensores["total_power"],
        "gp": grupo_presion["total_power"],
        "al": alumbrado["total_power"],
        "lc": locales["total_power"],
        "g": garaje["total_power"],
        "ve": vehiculos["total_power"],
    }
    summary["total"] = (
        summary["pv"]
        + summary["asc"]
        + summary["gp"]
        + summary["al"]
        + summary["lc"]
        + summary["g"]
        + summary["ve"]
    )

    warnings = list(viviendas["warnings"])

    return {
        "ok": True,
        "result": {
            "viviendas": viviendas,
            "ascensores": ascensores,
            "grupo_presion": grupo_presion,
            "alumbrado": alumbrado,
            "locales": locales,
            "garaje": garaje,
            "vehiculos": vehiculos,
            "summary": summary,
            "warnings": warnings,
        },
    }
