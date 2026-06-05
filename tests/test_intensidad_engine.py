import os
import sys
import unittest

ROOT_DIR = os.path.dirname(os.path.dirname(__file__))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from rebt_server.services.calculations import run_intensidad


class IntensidadEngineTests(unittest.TestCase):
    def build_input(self, **overrides):
        base = {
            "mode": "intensidad",
            "system": "mono",
            "power_w": 4600.0,
            "current_a": None,
            "voltage_v": 230.0,
            "cos_phi": 1.0,
            "efficiency": 0.9,
            "include_efficiency": False,
            "advanced_enabled": False,
            "load_type": "resistiva",
            "installation_method": "B",
            "grouping": 1,
        }
        base.update(overrides)
        return base

    def test_monofasico_intensidad_uses_basic_formula(self):
        result = run_intensidad(self.build_input())

        self.assertTrue(result["ok"])
        payload = result["result"]
        self.assertEqual(payload["mode"], "intensidad")
        self.assertEqual(payload["unit"], "A")
        self.assertAlmostEqual(payload["value"], 20.0, places=2)
        self.assertEqual(payload["factors"]["label"], "No aplicados")

    def test_trifasico_power_with_factors_and_efficiency(self):
        result = run_intensidad(
            self.build_input(
                mode="potencia",
                system="tri",
                power_w=None,
                current_a=32.0,
                voltage_v=400.0,
                cos_phi=0.9,
                efficiency=0.92,
                include_efficiency=True,
                advanced_enabled=True,
                load_type="motor",
                installation_method="A",
                grouping=3,
            )
        )

        self.assertTrue(result["ok"])
        payload = result["result"]
        self.assertEqual(payload["mode"], "potencia")
        self.assertEqual(payload["unit"], "W")
        self.assertAlmostEqual(payload["factors"]["combined_factor"], 0.63, places=2)
        self.assertAlmostEqual(payload["value"], 11564.8893, places=2)
        self.assertIn("Fm = 0.9 ; Fa = 0.7", payload["factors"]["label"])

    def test_resistive_load_ignores_efficiency_even_if_requested(self):
        result = run_intensidad(
            self.build_input(
                mode="intensidad",
                power_w=3000.0,
                voltage_v=230.0,
                cos_phi=0.95,
                efficiency=0.4,
                include_efficiency=True,
                advanced_enabled=True,
                load_type="resistiva",
            )
        )

        self.assertTrue(result["ok"])
        payload = result["result"]
        self.assertFalse(payload["inputs"]["include_efficiency"])
        self.assertEqual(payload["inputs"]["efficiency"], 1.0)


if __name__ == "__main__":
    unittest.main()
