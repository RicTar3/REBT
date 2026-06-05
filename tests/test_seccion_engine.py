import os
import sys
import unittest

ROOT_DIR = os.path.dirname(os.path.dirname(__file__))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from rebt_server.services.calculations import run_seccion


class SeccionEngineTests(unittest.TestCase):
    def build_input(self, **overrides):
        base = {
            "mode": "seccion",
            "system": "mono",
            "length": 30.0,
            "power": 3200.0,
            "voltage": 230.0,
            "section": 6.0,
            "drop_value": 3.0,
            "drop_type": "porcentaje",
            "material": "cobre",
            "temperature": 20.0,
            "gamma_input": None,
            "rho_input": None,
            "alpha_input": None,
            "installation_method": "B",
            "grouping": 1,
            "simultaneity": 1.0,
            "service": "normal",
        }
        base.update(overrides)
        return base

    def test_section_mode_combines_drop_and_intensity(self):
        result = run_seccion(self.build_input())

        self.assertTrue(result["ok"])
        self.assertEqual(result["result"]["status"], "ok")
        self.assertEqual(result["result"]["calculation"]["commercial_section"], 2.5)
        self.assertEqual(result["result"]["calculation"]["intensity_section"], 1.5)
        self.assertEqual(result["result"]["calculation"]["final_section"], 2.5)
        self.assertEqual(result["result"]["calculation"]["governing_criterion"], "caida")

    def test_section_mode_without_drop_falls_back_to_current(self):
        result = run_seccion(self.build_input(drop_value=0.0))

        self.assertTrue(result["ok"])
        self.assertEqual(result["result"]["status"], "warn")
        self.assertEqual(result["result"]["calculation"]["final_section"], 1.5)
        self.assertIn("solo por intensidad admisible", result["warnings"][0])

    def test_drop_mode_returns_voltage_drop(self):
        result = run_seccion(
            self.build_input(
                mode="caida",
                section=6.0,
                drop_value=0.0,
            )
        )

        self.assertTrue(result["ok"])
        self.assertEqual(result["result"]["mode"], "caida")
        self.assertAlmostEqual(result["result"]["calculation"]["value"], 2.48, places=2)

    def test_ufinal_requires_positive_result(self):
        result = run_seccion(
            self.build_input(
                mode="ufinal",
                voltage=10.0,
                drop_value=20.0,
                drop_type="voltios",
            )
        )

        self.assertFalse(result["ok"])
        self.assertIn("tension resultante no es valida", result["summary"].lower())


if __name__ == "__main__":
    unittest.main()
