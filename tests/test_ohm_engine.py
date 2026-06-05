import os
import sys
import unittest

ROOT_DIR = os.path.dirname(os.path.dirname(__file__))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from rebt_server.services.calculations import run_ohm


class OhmEngineTests(unittest.TestCase):
    def build_input(self, **overrides):
        base = {
            "mode": "tension",
            "voltage_v": 0.0,
            "current_a": 10.0,
            "resistance_ohm": 23.0,
        }
        base.update(overrides)
        return base

    def test_tension_mode_multiplies_current_and_resistance(self):
        result = run_ohm(self.build_input())

        self.assertTrue(result["ok"])
        payload = result["result"]
        self.assertEqual(payload["mode"], "tension")
        self.assertEqual(payload["unit"], "V")
        self.assertAlmostEqual(payload["value"], 230.0, places=2)

    def test_intensidad_mode_divides_voltage_by_resistance(self):
        result = run_ohm(
            self.build_input(
                mode="intensidad",
                voltage_v=230.0,
                current_a=0.0,
                resistance_ohm=46.0,
            )
        )

        self.assertTrue(result["ok"])
        payload = result["result"]
        self.assertEqual(payload["mode"], "intensidad")
        self.assertEqual(payload["unit"], "A")
        self.assertAlmostEqual(payload["value"], 5.0, places=2)

    def test_resistencia_mode_divides_voltage_by_current(self):
        result = run_ohm(
            self.build_input(
                mode="resistencia",
                voltage_v=400.0,
                current_a=8.0,
                resistance_ohm=0.0,
            )
        )

        self.assertTrue(result["ok"])
        payload = result["result"]
        self.assertEqual(payload["mode"], "resistencia")
        self.assertEqual(payload["unit"], "Ω")
        self.assertAlmostEqual(payload["value"], 50.0, places=2)


if __name__ == "__main__":
    unittest.main()
