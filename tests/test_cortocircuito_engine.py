import os
import sys
import unittest

ROOT_DIR = os.path.dirname(os.path.dirname(__file__))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from rebt_server.services.calculations import run_cortocircuito


class CortocircuitoEngineTests(unittest.TestCase):
    def build_input(self, **overrides):
        base = {
            "method": "scc",
            "system": "tri",
            "source_value": 500.0,
            "source_unit": "kva",
            "voltage": 400.0,
        }
        base.update(overrides)
        return base

    def test_scc_trifasico_is_resolved_from_short_circuit_power(self):
        result = run_cortocircuito(self.build_input())

        self.assertTrue(result["ok"])
        payload = result["result"]
        self.assertEqual(payload["method"], "scc")
        self.assertEqual(payload["system"], "tri")
        self.assertAlmostEqual(payload["inputs"]["normalized_value"], 500000.0, places=2)
        self.assertAlmostEqual(payload["current"]["a"], 721.6878, places=3)

    def test_zeq_monofasico_converts_milliohms(self):
        result = run_cortocircuito(
            self.build_input(
                method="zeq",
                system="mono",
                source_value=80.0,
                source_unit="mohm",
                voltage=230.0,
            )
        )

        self.assertTrue(result["ok"])
        payload = result["result"]
        self.assertEqual(payload["method"], "zeq")
        self.assertEqual(payload["system"], "mono")
        self.assertAlmostEqual(payload["inputs"]["normalized_value"], 0.08, places=4)
        self.assertAlmostEqual(payload["current"]["a"], 2875.0, places=2)
        self.assertEqual(payload["formula"]["text"], "Icc = U / Zeq")


if __name__ == "__main__":
    unittest.main()
