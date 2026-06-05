import os
import sys
import unittest

ROOT_DIR = os.path.dirname(os.path.dirname(__file__))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from rebt_server.services.calculations import run_fusible


class FusibleEngineTests(unittest.TestCase):
    def build_input(self, **overrides):
        base = {
            "ib": 18.0,
            "nominal_current": 20.0,
            "iz": 28.0,
        }
        base.update(overrides)
        return base

    def test_manual_valid_case_keeps_ok_status(self):
        result = run_fusible(self.build_input())

        self.assertTrue(result["ok"])
        self.assertEqual(result["result"]["status"], "ok")
        self.assertEqual(result["result"]["fuse"]["recommended_nominal"], 20)
        self.assertEqual(result["result"]["fuse"]["manual_state"], "valido")
        self.assertEqual(result["result"]["conductor"]["material_code"], "CU")

    def test_without_manual_nominal_can_fall_back_to_basic_candidate(self):
        result = run_fusible(
            self.build_input(
                ib=22.8,
                nominal_current=None,
                iz=25.0,
            )
        )

        self.assertTrue(result["ok"])
        self.assertEqual(result["result"]["status"], "warn")
        self.assertIsNone(result["result"]["fuse"]["gg_candidate"])
        self.assertEqual(result["result"]["fuse"]["basic_candidate"], 25)
        self.assertEqual(result["result"]["fuse"]["recommended_type"], "basico")

    def test_invalid_manual_nominal_can_require_larger_section(self):
        result = run_fusible(
            self.build_input(
                ib=20.0,
                nominal_current=30.0,
                iz=29.0,
            )
        )

        self.assertTrue(result["ok"])
        self.assertEqual(result["result"]["status"], "bad")
        self.assertEqual(result["result"]["fuse"]["manual_state"], "invalido")
        self.assertEqual(result["result"]["calculation"]["section_target"]["copper_section"], 6.0)
        self.assertIn("subir la seccion", result["result"]["messages"]["detail"]["text"].lower())

    def test_ib_above_iz_marks_result_as_bad(self):
        result = run_fusible(
            self.build_input(
                ib=40.0,
                nominal_current=None,
                iz=28.0,
            )
        )

        self.assertTrue(result["ok"])
        self.assertEqual(result["result"]["status"], "bad")
        self.assertEqual(result["result"]["headline"], "No valido")
        self.assertFalse(result["result"]["checks"]["ib_le_iz"])


if __name__ == "__main__":
    unittest.main()
