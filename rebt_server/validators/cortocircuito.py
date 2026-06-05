from .common import as_required_choice, as_required_number, expect_json_object


METHOD_CHOICES = {"scc", "zeq"}
SYSTEM_CHOICES = {"tri", "mono"}
SCC_UNIT_CHOICES = {"va", "kva", "mva"}
ZEQ_UNIT_CHOICES = {"ohm", "mohm"}


def _read_alias(data, *names):
    for name in names:
        if name in data:
            return data.get(name)
    return None


def validate_cortocircuito_input(payload):
    data = expect_json_object(payload)
    method = as_required_choice(
        _read_alias(data, "method", "metodo", "modo"),
        "method",
        METHOD_CHOICES,
    )
    system = as_required_choice(
        _read_alias(data, "system", "sistema"),
        "system",
        SYSTEM_CHOICES,
    )

    if method == "scc":
        value = as_required_number(
            _read_alias(
                data,
                "source_value",
                "value",
                "scc_value",
                "sccValor",
                "scc_valor",
                "scc",
            ),
            "source_value",
            min_value=0,
        )
        unit = as_required_choice(
            _read_alias(
                data,
                "source_unit",
                "unit",
                "scc_unit",
                "sccUnidad",
                "scc_unidad",
            ),
            "source_unit",
            SCC_UNIT_CHOICES,
        )
        voltage = as_required_number(
            _read_alias(
                data,
                "voltage",
                "scc_voltage",
                "tension_scc",
                "tensionIccScc",
                "scc_voltage_mono",
                "tension_scc_mono",
                "tensionIccSccMono",
                "u",
            ),
            "voltage",
            min_value=0,
        )
    else:
        value = as_required_number(
            _read_alias(
                data,
                "source_value",
                "value",
                "zeq_value",
                "zeqValor",
                "zeq_valor",
                "zeqValorMono",
                "zeq_valor_mono",
                "zeq",
            ),
            "source_value",
            min_value=0,
        )
        unit = as_required_choice(
            _read_alias(
                data,
                "source_unit",
                "unit",
                "zeq_unit",
                "zeqUnidad",
                "zeq_unidad",
                "zeqUnidadMono",
                "zeq_unidad_mono",
            ),
            "source_unit",
            ZEQ_UNIT_CHOICES,
        )
        voltage = as_required_number(
            _read_alias(
                data,
                "voltage",
                "zeq_voltage",
                "tension_zeq",
                "tensionIccZeq",
                "u",
            ),
            "voltage",
            min_value=0,
        )

    return {
        "method": method,
        "system": system,
        "source_value": value,
        "source_unit": unit,
        "voltage": voltage,
    }
