import os
import sys
import unittest

ROOT_DIR = os.path.dirname(os.path.dirname(__file__))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from rebt_server.services.calculations import run_consumo


class ConsumoEngineTests(unittest.TestCase):
    def build_input(self, **overrides):
        base = {
            "power_value": 2000.0,
            "power_unit": "W",
            "time_value": 30.0,
            "time_unit": "min",
            "price_per_kwh": 0.20,
        }
        base.update(overrides)
        return base

    def test_consumo_engine_normalizes_units_and_cost(self):
        result = run_consumo(self.build_input())

        self.assertTrue(result["ok"])
        payload = result["result"]
        self.assertAlmostEqual(payload["inputs"]["power_kw"], 2.0, places=3)
        self.assertAlmostEqual(payload["inputs"]["time_hours"], 0.5, places=3)
        self.assertAlmostEqual(payload["energy"]["day_kwh"], 1.0, places=3)
        self.assertAlmostEqual(payload["energy"]["month_kwh"], 30.0, places=3)
        self.assertAlmostEqual(payload["cost"]["day_eur"], 0.2, places=3)
        self.assertAlmostEqual(payload["cost"]["year_eur"], 73.0, places=3)

    def test_consumo_without_price_disables_cost(self):
        result = run_consumo(
            self.build_input(
                power_value=1.5,
                power_unit="kW",
                time_value=2.0,
                time_unit="h",
                price_per_kwh=0.0,
            )
        )

        self.assertTrue(result["ok"])
        payload = result["result"]
        self.assertFalse(payload["cost"]["enabled"])
        self.assertAlmostEqual(payload["energy"]["day_kwh"], 3.0, places=3)
        self.assertEqual(payload["cost"]["month_eur"], 0.0)


if __name__ == "__main__":
    unittest.main()
