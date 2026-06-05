from flask import Blueprint, jsonify, request

from ..services.calculations import (
    run_bt10,
    run_consumo,
    run_cortocircuito,
    run_fusible,
    run_intensidad,
    run_ohm,
    run_protecciones,
    run_seccion,
    run_tierra,
)
from ..validators.bt10 import validate_bt10_input
from ..validators.consumo import validate_consumo_input
from ..validators.cortocircuito import validate_cortocircuito_input
from ..validators.fusible import validate_fusible_input
from ..validators.intensidad import validate_intensidad_input
from ..validators.ohm import validate_ohm_input
from ..validators.protecciones import validate_protecciones_input
from ..validators.seccion import validate_seccion_input
from ..validators.tierra import validate_tierra_input


def register_engine_routes(api: Blueprint):
    @api.post("/engines/bt10/run")
    def run_bt10_engine():
        payload = validate_bt10_input(request.get_json(silent=True))
        return jsonify(run_bt10(payload))

    @api.post("/engines/cortocircuito/run")
    def run_cortocircuito_engine():
        payload = validate_cortocircuito_input(request.get_json(silent=True))
        return jsonify(run_cortocircuito(payload))

    @api.post("/engines/consumo/run")
    def run_consumo_engine():
        payload = validate_consumo_input(request.get_json(silent=True))
        return jsonify(run_consumo(payload))

    @api.post("/engines/fusible/run")
    def run_fusible_engine():
        payload = validate_fusible_input(request.get_json(silent=True))
        return jsonify(run_fusible(payload))

    @api.post("/engines/intensidad/run")
    def run_intensidad_engine():
        payload = validate_intensidad_input(request.get_json(silent=True))
        return jsonify(run_intensidad(payload))

    @api.post("/engines/ohm/run")
    def run_ohm_engine():
        payload = validate_ohm_input(request.get_json(silent=True))
        return jsonify(run_ohm(payload))

    @api.post("/engines/protecciones/run")
    def run_protecciones_engine():
        payload = validate_protecciones_input(request.get_json(silent=True))
        return jsonify(run_protecciones(payload))

    @api.post("/engines/seccion/run")
    def run_seccion_engine():
        payload = validate_seccion_input(request.get_json(silent=True))
        return jsonify(run_seccion(payload))

    @api.post("/engines/tierra/run")
    def run_tierra_engine():
        payload = validate_tierra_input(request.get_json(silent=True))
        return jsonify(run_tierra(payload))
