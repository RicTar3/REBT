import os
import sys
import unittest

ROOT_DIR = os.path.dirname(os.path.dirname(__file__))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from rebt_server.services.calculations import run_protecciones


class ProteccionesEngineTests(unittest.TestCase):
    def build_input(self, **overrides):
        base = {
            "mode": "potencia",
            "system": "mono",
            "use": "tomas",
            "scheme": "TT",
            "diff_role": "personas",
            "power": 3200.0,
            "current": None,
            "voltage": 230.0,
            "cos_phi": 1.0,
            "efficiency": 1.0,
            "iz": 20.0,
            "ik": 4.5,
            "ra": 100.0,
            "ul": 50.0,
            "advanced": {
                "location": "final",
                "curve_override": "auto",
                "diff_type_override": "auto",
                "diff_sensitivity_override": None,
                "diff_selectivity": "auto",
            },
        }
        for key, value in overrides.items():
            if key == "advanced":
                base["advanced"].update(value)
            else:
                base[key] = value
        return base

    def test_typical_tt_case_returns_coherent_recommendation(self):
        result = run_protecciones(self.build_input())

        self.assertTrue(result["ok"])
        self.assertEqual(result["result"]["status"], "ok")
        self.assertEqual(result["result"]["magneto"]["label"], "C16")
        self.assertEqual(result["result"]["magneto"]["icn"], 4.5)
        self.assertEqual(result["result"]["differential"]["type"], "A")
        self.assertEqual(result["result"]["differential"]["sensitivity"], 0.03)
        self.assertTrue(result["result"]["checks"]["tt_touch_voltage"])

    def test_missing_ik_keeps_result_but_marks_warning(self):
        result = run_protecciones(self.build_input(ik=None))

        self.assertTrue(result["ok"])
        self.assertEqual(result["result"]["status"], "warn")
        self.assertEqual(result["result"]["magneto"]["icn"], 6)
        self.assertIn("Sin Ik declarada", result["warnings"][0])

    def test_tt_non_compliance_marks_bad_status(self):
        result = run_protecciones(self.build_input(ra=6000.0))

        self.assertTrue(result["ok"])
        self.assertEqual(result["result"]["status"], "bad")
        self.assertFalse(result["result"]["differential"]["valid"])
        self.assertEqual(result["result"]["differential"]["state_text"], "No cumple TT")

    def test_direct_current_mode_supports_manual_overrides(self):
        result = run_protecciones(
            self.build_input(
                mode="intensidad",
                current=37.0,
                power=None,
                use="motor",
                advanced={
                    "location": "cabecera",
                    "curve_override": "D",
                    "diff_type_override": "B",
                    "diff_sensitivity_override": 0.3,
                    "diff_selectivity": "selectivo",
                },
            )
        )

        self.assertTrue(result["ok"])
        self.assertEqual(result["result"]["magneto"]["label"], "D40")
        self.assertEqual(result["result"]["differential"]["type"], "B")
        self.assertEqual(result["result"]["differential"]["sensitivity"], 0.3)
        self.assertIn("Escenario de cabecera", " ".join(result["explanations"]))


if __name__ == "__main__":
    unittest.main()
