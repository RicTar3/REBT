import os
import sys
import unittest

ROOT_DIR = os.path.dirname(os.path.dirname(__file__))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from rebt_server.services.calculations import run_tierra


class TierraEngineTests(unittest.TestCase):
    def build_input(self, **overrides):
        base = {
            "mode": "verificacion",
            "terrain": "organico",
            "lightning_mode": "sin",
            "length": 30.0,
            "target_rt": None,
        }
        base.update(overrides)
        return base

    def test_verificacion_can_resolve_ring_only_case(self):
        result = run_tierra(self.build_input())

        self.assertTrue(result["ok"])
        self.assertEqual(result["result"]["status"], "warn")
        self.assertEqual(result["result"]["recommendation"]["picas"], 0)
        self.assertEqual(result["result"]["calculation"]["required_length_text"], "25 m")

    def test_pro_mode_applies_target_factor(self):
        result = run_tierra(
            self.build_input(
                mode="pro",
                terrain="arena",
                lightning_mode="con",
                length=100.0,
                target_rt=10.0,
            )
        )

        self.assertTrue(result["ok"])
        self.assertEqual(result["result"]["status"], "warn")
        self.assertEqual(result["result"]["recommendation"]["picas"], 1)
        self.assertAlmostEqual(result["result"]["recommendation"]["factor"], 1.5, places=2)
        self.assertAlmostEqual(result["result"]["recommendation"]["required_length"], 94.5, places=2)

    def test_insufficient_length_marks_result_as_bad(self):
        result = run_tierra(
            self.build_input(
                terrain="arena",
                lightning_mode="con",
                length=20.0,
            )
        )

        self.assertTrue(result["ok"])
        self.assertEqual(result["result"]["status"], "bad")
        self.assertEqual(result["result"]["recommendation"]["picas"], 8)
        self.assertAlmostEqual(result["result"]["recommendation"]["extra_length"], 15.0, places=2)

    def test_extreme_case_is_marked_for_revision(self):
        result = run_tierra(
            self.build_input(
                terrain="grava",
                lightning_mode="con",
                length=260.0,
            )
        )

        self.assertTrue(result["ok"])
        self.assertEqual(result["result"]["status"], "warn")
        self.assertEqual(result["result"]["recommendation"]["picas"], 40)
        self.assertEqual(result["result"]["diagnostic"]["severity"], "Alta")
        self.assertEqual(result["result"]["alert"]["level"], "strong")


if __name__ == "__main__":
    unittest.main()
