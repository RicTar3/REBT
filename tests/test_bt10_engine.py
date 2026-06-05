import os
import sys
import unittest

ROOT_DIR = os.path.dirname(os.path.dirname(__file__))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from rebt_server.services.calculations import run_bt10


class Bt10EngineTests(unittest.TestCase):
    def build_input(self, **overrides):
        base = {
            "viviendas": {
                "ks": 8.5,
                "basic_groups": [{"count": 10, "power": 5750}],
                "elevated_groups": [{"count": 2, "power": 9200}],
            },
            "ascensores": [{"power_kw": 7.5}, {"power_kw": 11.5}, {"power_kw": 18.5}],
            "grupo_presion": [{"power": 1000, "unit": "w"}, {"power": 2, "unit": "cv"}],
            "alumbrado": [
                {"area": 100, "coefficient": 10, "lighting_type": "normal"},
                {"area": 50, "coefficient": 8, "lighting_type": "descarga"},
            ],
            "locales": [{"area": 20}, {"area": 50}],
            "garaje": [{"area": 100, "ventilation": "natural"}, {"area": 40, "ventilation": "forzada"}],
            "vehiculos": {"places": 40, "mode": "con"},
        }
        for key, value in overrides.items():
            base[key] = value
        return base

    def test_bt10_engine_aggregates_all_sections(self):
        result = run_bt10(self.build_input())

        self.assertTrue(result["ok"])
        payload = result["result"]
        self.assertAlmostEqual(payload["viviendas"]["average_power"], 6325.0, places=2)
        self.assertAlmostEqual(payload["viviendas"]["total_power"], 53762.5, places=2)
        self.assertAlmostEqual(payload["ascensores"]["total_power"], 43050.0, places=2)
        self.assertAlmostEqual(payload["grupo_presion"]["total_power"], 2840.0, places=2)
        self.assertAlmostEqual(payload["alumbrado"]["total_power"], 1720.0, places=2)
        self.assertAlmostEqual(payload["locales"]["total_power"], 8450.0, places=2)
        self.assertAlmostEqual(payload["garaje"]["total_power"], 3450.0, places=2)
        self.assertAlmostEqual(payload["vehiculos"]["total_power"], 4416.0, places=2)
        self.assertAlmostEqual(payload["summary"]["total"], 117688.5, places=2)

    def test_viviendas_auto_formula_applies_over_21_dwellings(self):
        result = run_bt10(
            self.build_input(
                viviendas={
                    "ks": 0.0,
                    "basic_groups": [{"count": 22, "power": 5750}],
                    "elevated_groups": [],
                }
            )
        )

        viviendas = result["result"]["viviendas"]
        self.assertEqual(viviendas["ks_source"], "auto_formula")
        self.assertAlmostEqual(viviendas["ks_applied"], 15.8, places=2)
        self.assertAlmostEqual(viviendas["total_power"], 90850.0, places=2)
        self.assertEqual(viviendas["warnings"], [])

    def test_missing_manual_ks_warns_without_crashing(self):
        result = run_bt10(
            self.build_input(
                viviendas={
                    "ks": 0.0,
                    "basic_groups": [{"count": 4, "power": 5750}],
                    "elevated_groups": [],
                }
            )
        )

        viviendas = result["result"]["viviendas"]
        self.assertEqual(viviendas["ks_source"], "missing")
        self.assertEqual(viviendas["total_power"], 0.0)
        self.assertEqual(len(viviendas["warnings"]), 1)

    def test_garaje_does_not_apply_minimum_without_real_surface(self):
        result = run_bt10(
            self.build_input(
                garaje=[{"area": 0, "ventilation": "natural"}],
            )
        )

        garaje = result["result"]["garaje"]
        self.assertFalse(garaje["minimum_applied"])
        self.assertEqual(garaje["total_power"], 0.0)


if __name__ == "__main__":
    unittest.main()
