import os
import sys
import tempfile
import unittest

ROOT_DIR = os.path.dirname(os.path.dirname(__file__))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from werkzeug.security import generate_password_hash

from rebt_server import create_app
from rebt_server.database import get_db


class ApiTests(unittest.TestCase):
    def setUp(self):
        self.tempdir = tempfile.TemporaryDirectory()
        self.app = create_app(
            {
                "TESTING": True,
                "DATABASE": os.path.join(self.tempdir.name, "test.db"),
                "SECRET_KEY": "test-secret",
            }
        )
        self.client = self.app.test_client()

        with self.app.app_context():
            db = get_db()
            db.execute(
                "INSERT INTO users (username, password_hash) VALUES (?, ?)",
                ("ric", generate_password_hash("secret123")),
            )
            db.commit()
            self.user_id = db.execute(
                "SELECT id FROM users WHERE username = ?",
                ("ric",),
            ).fetchone()["id"]

    def tearDown(self):
        self.tempdir.cleanup()

    def login_session(self):
        with self.client.session_transaction() as session:
            session["user_id"] = self.user_id
            session["_csrf_token"] = "test-csrf"

    def api_headers(self):
        return {
            "Content-Type": "application/json",
            "X-CSRF-Token": "test-csrf",
        }

    def test_me_reports_guest_and_authenticated_user(self):
        guest_response = self.client.get("/api/v1/me")
        guest_payload = guest_response.get_json()
        self.assertEqual(guest_response.status_code, 200)
        self.assertFalse(guest_payload["authenticated"])
        self.assertIsNone(guest_payload["user"])
        self.assertTrue(guest_payload["csrf_token"])

        self.login_session()
        auth_response = self.client.get("/api/v1/me")
        auth_payload = auth_response.get_json()
        self.assertEqual(auth_response.status_code, 200)
        self.assertTrue(auth_payload["authenticated"])
        self.assertEqual(auth_payload["user"]["id"], self.user_id)
        self.assertEqual(auth_payload["user"]["username"], "ric")

    def test_unauthenticated_api_returns_401_json(self):
        response = self.client.get("/api/v1/projects")
        payload = response.get_json()
        self.assertEqual(response.status_code, 401)
        self.assertEqual(payload["error"], "authentication_required")

    def test_projects_and_calculations_crud(self):
        self.login_session()

        create_project = self.client.post(
            "/api/v1/projects",
            headers=self.api_headers(),
            json={
                "name": "Obra centro",
                "site_name": "Local 3",
                "description": "Proyecto inicial",
            },
        )
        self.assertEqual(create_project.status_code, 201)
        project = create_project.get_json()["item"]
        self.assertEqual(project["name"], "Obra centro")

        list_projects = self.client.get("/api/v1/projects")
        self.assertEqual(list_projects.status_code, 200)
        self.assertEqual(len(list_projects.get_json()["items"]), 1)

        create_calculation = self.client.post(
            "/api/v1/calculations",
            headers=self.api_headers(),
            json={
                "tool_id": "Protecciones",
                "project_id": project["id"],
                "title": "Cuadro PB",
                "input_payload": {"ib": 32, "iz": 40},
                "result_payload": {"magnetotermico": "C40"},
                "summary_text": "Seleccion orientativa",
            },
        )
        self.assertEqual(create_calculation.status_code, 201)
        calculation = create_calculation.get_json()["item"]
        self.assertEqual(calculation["tool_id"], "Protecciones")

        update_calculation = self.client.patch(
            f"/api/v1/calculations/{calculation['id']}",
            headers=self.api_headers(),
            json={
                "title": "Cuadro planta baja",
                "is_pinned": True,
            },
        )
        self.assertEqual(update_calculation.status_code, 200)
        updated = update_calculation.get_json()["item"]
        self.assertTrue(updated["is_pinned"])
        self.assertEqual(updated["title"], "Cuadro planta baja")

        filtered_list = self.client.get(
            f"/api/v1/calculations?project_id={project['id']}&pinned=true"
        )
        self.assertEqual(filtered_list.status_code, 200)
        items = filtered_list.get_json()["items"]
        self.assertEqual(len(items), 1)
        self.assertEqual(items[0]["id"], calculation["id"])

        delete_calculation = self.client.delete(
            f"/api/v1/calculations/{calculation['id']}",
            headers={"X-CSRF-Token": "test-csrf"},
        )
        self.assertEqual(delete_calculation.status_code, 204)

    def test_scenarios_crud(self):
        self.login_session()

        create_project = self.client.post(
            "/api/v1/projects",
            headers=self.api_headers(),
            json={
                "name": "Nave industrial",
                "site_name": "Parcela A",
            },
        )
        self.assertEqual(create_project.status_code, 201)
        project = create_project.get_json()["item"]

        create_scenario = self.client.post(
            "/api/v1/scenarios",
            headers=self.api_headers(),
            json={
                "tool_id": "Seccion",
                "project_id": project["id"],
                "name": "Linea principal 45 m",
                "state_payload": {
                    "length": 45,
                    "material": "cobre",
                    "drop_limit": 3,
                },
                "context_signature": "seccion|mono|230|45m",
            },
        )
        self.assertEqual(create_scenario.status_code, 201)
        scenario = create_scenario.get_json()["item"]
        self.assertEqual(scenario["tool_id"], "Seccion")
        self.assertEqual(scenario["name"], "Linea principal 45 m")

        list_scenarios = self.client.get(
            f"/api/v1/scenarios?project_id={project['id']}&tool_id=Seccion"
        )
        self.assertEqual(list_scenarios.status_code, 200)
        items = list_scenarios.get_json()["items"]
        self.assertEqual(len(items), 1)
        self.assertEqual(items[0]["id"], scenario["id"])

        update_scenario = self.client.patch(
            f"/api/v1/scenarios/{scenario['id']}",
            headers=self.api_headers(),
            json={
                "name": "Linea principal 52 m",
                "state_payload": {
                    "length": 52,
                    "material": "cobre",
                    "drop_limit": 3,
                },
            },
        )
        self.assertEqual(update_scenario.status_code, 200)
        updated = update_scenario.get_json()["item"]
        self.assertEqual(updated["name"], "Linea principal 52 m")
        self.assertEqual(updated["state_payload"]["length"], 52)

        get_scenario = self.client.get(f"/api/v1/scenarios/{scenario['id']}")
        self.assertEqual(get_scenario.status_code, 200)
        self.assertEqual(get_scenario.get_json()["item"]["id"], scenario["id"])

        delete_scenario = self.client.delete(
            f"/api/v1/scenarios/{scenario['id']}",
            headers={"X-CSRF-Token": "test-csrf"},
        )
        self.assertEqual(delete_scenario.status_code, 204)

    def test_favorites_upsert_and_recents_deduplicate(self):
        self.login_session()

        first_save = self.client.put(
            "/api/v1/favorites/tools/Seccion",
            headers=self.api_headers(),
            json={"sort_order": 5},
        )
        self.assertEqual(first_save.status_code, 200)

        second_save = self.client.put(
            "/api/v1/favorites/tools/Seccion",
            headers=self.api_headers(),
            json={"sort_order": 2},
        )
        self.assertEqual(second_save.status_code, 200)

        favorites = self.client.get("/api/v1/favorites/tools")
        favorite_items = favorites.get_json()["items"]
        self.assertEqual(len(favorite_items), 1)
        self.assertEqual(favorite_items[0]["sort_order"], 2)

        first_recent = self.client.post(
            "/api/v1/recents",
            headers=self.api_headers(),
            json={
                "tool_id": "Seccion",
                "activity_type": "open_tool",
            },
        )
        self.assertEqual(first_recent.status_code, 201)

        second_recent = self.client.post(
            "/api/v1/recents",
            headers=self.api_headers(),
            json={
                "tool_id": "Seccion",
                "activity_type": "open_tool",
            },
        )
        self.assertEqual(second_recent.status_code, 201)

        recents = self.client.get("/api/v1/recents?activity_type=open_tool")
        recent_items = recents.get_json()["items"]
        self.assertEqual(len(recent_items), 1)
        self.assertEqual(recent_items[0]["tool_id"], "Seccion")

    def test_protecciones_engine_route_is_available_for_guest_with_csrf(self):
        me_response = self.client.get("/api/v1/me")
        csrf_token = me_response.get_json()["csrf_token"]

        response = self.client.post(
            "/api/v1/engines/protecciones/run",
            headers={
                "Content-Type": "application/json",
                "X-CSRF-Token": csrf_token,
            },
            json={
                "mode": "potencia",
                "system": "mono",
                "use": "tomas",
                "scheme": "TT",
                "diff_role": "personas",
                "power": 3200,
                "voltage": 230,
                "cos_phi": 1,
                "efficiency": 1,
                "iz": 20,
                "ik": 4.5,
                "ra": 100,
                "ul": 50,
            },
        )

        self.assertEqual(response.status_code, 200)
        payload = response.get_json()
        self.assertTrue(payload["ok"])
        self.assertEqual(payload["result"]["magneto"]["label"], "C16")
        self.assertEqual(payload["result"]["differential"]["type"], "A")

    def test_fusible_engine_route_is_available_for_guest_with_csrf(self):
        me_response = self.client.get("/api/v1/me")
        csrf_token = me_response.get_json()["csrf_token"]

        response = self.client.post(
            "/api/v1/engines/fusible/run",
            headers={
                "Content-Type": "application/json",
                "X-CSRF-Token": csrf_token,
            },
            json={
                "ib": 18,
                "in": 20,
                "iz": 28,
            },
        )

        self.assertEqual(response.status_code, 200)
        payload = response.get_json()
        self.assertTrue(payload["ok"])
        self.assertEqual(payload["result"]["mode"], "fusible")
        self.assertEqual(payload["result"]["status"], "ok")
        self.assertEqual(payload["result"]["fuse"]["recommended_nominal"], 20)

    def test_seccion_engine_route_is_available_for_guest_with_csrf(self):
        me_response = self.client.get("/api/v1/me")
        csrf_token = me_response.get_json()["csrf_token"]

        response = self.client.post(
            "/api/v1/engines/seccion/run",
            headers={
                "Content-Type": "application/json",
                "X-CSRF-Token": csrf_token,
            },
            json={
                "mode": "seccion",
                "system": "mono",
                "length": 30,
                "power": 3200,
                "voltage": 230,
                "drop_value": 3,
                "drop_type": "porcentaje",
                "material": "cobre",
                "temperature": 20,
                "installation_method": "B",
                "grouping": 1,
                "simultaneity": 1,
                "service": "normal",
            },
        )

        self.assertEqual(response.status_code, 200)
        payload = response.get_json()
        self.assertTrue(payload["ok"])
        self.assertEqual(payload["result"]["mode"], "seccion")
        self.assertEqual(payload["result"]["calculation"]["final_section"], 2.5)

    def test_tierra_engine_route_is_available_for_guest_with_csrf(self):
        me_response = self.client.get("/api/v1/me")
        csrf_token = me_response.get_json()["csrf_token"]

        response = self.client.post(
            "/api/v1/engines/tierra/run",
            headers={
                "Content-Type": "application/json",
                "X-CSRF-Token": csrf_token,
            },
            json={
                "mode": "verificacion",
                "terrain": "organico",
                "lightning_mode": "sin",
                "length": 30,
            },
        )

        self.assertEqual(response.status_code, 200)
        payload = response.get_json()
        self.assertTrue(payload["ok"])
        self.assertEqual(payload["result"]["mode"], "verificacion")
        self.assertEqual(payload["result"]["recommendation"]["picas"], 0)

    def test_bt10_engine_route_is_available_for_guest_with_csrf(self):
        me_response = self.client.get("/api/v1/me")
        csrf_token = me_response.get_json()["csrf_token"]

        response = self.client.post(
            "/api/v1/engines/bt10/run",
            headers={
                "Content-Type": "application/json",
                "X-CSRF-Token": csrf_token,
            },
            json={
                "viviendas": {
                    "ks": 8.5,
                    "basic_groups": [{"count": 10, "power": 5750}],
                    "elevated_groups": [{"count": 2, "power": 9200}],
                },
                "ascensores": [{"power_kw": 7.5}, {"power_kw": 11.5}, {"power_kw": 18.5}],
                "grupo_presion": [{"power": 1000, "unit": "w"}],
                "alumbrado": [{"area": 100, "coefficient": 10, "lighting_type": "normal"}],
                "locales": [{"area": 20}],
                "garaje": [{"area": 100, "ventilation": "natural"}],
                "vehiculos": {"places": 40, "mode": "con"},
            },
        )

        self.assertEqual(response.status_code, 200)
        payload = response.get_json()
        self.assertTrue(payload["ok"])
        self.assertAlmostEqual(payload["result"]["summary"]["pv"], 53762.5, places=2)
        self.assertAlmostEqual(payload["result"]["summary"]["total"], 110378.5, places=2)

    def test_cortocircuito_engine_route_is_available_for_guest_with_csrf(self):
        me_response = self.client.get("/api/v1/me")
        csrf_token = me_response.get_json()["csrf_token"]

        response = self.client.post(
            "/api/v1/engines/cortocircuito/run",
            headers={
                "Content-Type": "application/json",
                "X-CSRF-Token": csrf_token,
            },
            json={
                "metodo": "zeq",
                "sistema": "mono",
                "zeqValorMono": 80,
                "zeqUnidadMono": "mohm",
                "tensionIccZeq": 230,
            },
        )

        self.assertEqual(response.status_code, 200)
        payload = response.get_json()
        self.assertTrue(payload["ok"])
        self.assertEqual(payload["result"]["mode"], "cortocircuito")
        self.assertEqual(payload["result"]["system"], "mono")
        self.assertAlmostEqual(payload["result"]["current"]["a"], 2875.0, places=2)

    def test_consumo_engine_route_is_available_for_guest_with_csrf(self):
        me_response = self.client.get("/api/v1/me")
        csrf_token = me_response.get_json()["csrf_token"]

        response = self.client.post(
            "/api/v1/engines/consumo/run",
            headers={
                "Content-Type": "application/json",
                "X-CSRF-Token": csrf_token,
            },
            json={
                "potencia": 1200,
                "unidadPotencia": "W",
                "tiempo": 45,
                "unidadTiempo": "min",
                "precio": 0.25,
            },
        )

        self.assertEqual(response.status_code, 200)
        payload = response.get_json()
        self.assertTrue(payload["ok"])
        self.assertEqual(payload["result"]["mode"], "consumo")
        self.assertAlmostEqual(payload["result"]["energy"]["day_kwh"], 0.9, places=3)
        self.assertAlmostEqual(payload["result"]["cost"]["month_eur"], 6.75, places=3)

    def test_intensidad_engine_route_is_available_for_guest_with_csrf(self):
        me_response = self.client.get("/api/v1/me")
        csrf_token = me_response.get_json()["csrf_token"]

        response = self.client.post(
            "/api/v1/engines/intensidad/run",
            headers={
                "Content-Type": "application/json",
                "X-CSRF-Token": csrf_token,
            },
            json={
                "modo": "intensidad",
                "sistema": "tri",
                "intP": 11000,
                "intU": 400,
                "cosphi": 0.9,
                "otrosParametros": True,
                "tipoCarga": "motor",
                "incluirEta": True,
                "rendimiento": 0.92,
                "metodoInstalacion": "B",
                "agrupamiento": 2,
            },
        )

        self.assertEqual(response.status_code, 200)
        payload = response.get_json()
        self.assertTrue(payload["ok"])
        self.assertEqual(payload["result"]["mode"], "intensidad")
        self.assertEqual(payload["result"]["unit"], "A")
        self.assertAlmostEqual(payload["result"]["factors"]["grouping_factor"], 0.8, places=2)
        self.assertAlmostEqual(payload["result"]["value"], 23.9691, places=2)

    def test_ohm_engine_route_is_available_for_guest_with_csrf(self):
        me_response = self.client.get("/api/v1/me")
        csrf_token = me_response.get_json()["csrf_token"]

        response = self.client.post(
            "/api/v1/engines/ohm/run",
            headers={
                "Content-Type": "application/json",
                "X-CSRF-Token": csrf_token,
            },
            json={
                "modo": "resistencia",
                "inputUOhm": 230,
                "inputIOhm": 4.6,
            },
        )

        self.assertEqual(response.status_code, 200)
        payload = response.get_json()
        self.assertTrue(payload["ok"])
        self.assertEqual(payload["result"]["mode"], "resistencia")
        self.assertEqual(payload["result"]["unit"], "Ω")
        self.assertAlmostEqual(payload["result"]["value"], 50.0, places=2)


if __name__ == "__main__":
    unittest.main()
