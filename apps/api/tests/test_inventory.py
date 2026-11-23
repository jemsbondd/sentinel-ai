import unittest

from fastapi.testclient import TestClient

from sentinel_api.collector import DEVICES, SimulatedIcmpProvider, discover
from sentinel_api.main import app


class InventoryTests(unittest.TestCase):
    def test_offline_scope_requires_explicit_demo_allowlist(self):
        for scope, allowlist in (
            ("192.0.2.0/24", ""),
            ("192.0.2.0/24", "192.0.2.0/25"),
            ("192.0.2.0/24", "0.0.0.0/0"),
            ("10.0.0.0/24", "10.0.0.0/24"),
            ("::/0", "::/0"),
            ("192.0.2.2/24", "192.0.2.0/24"),
        ):
            with (
                self.subTest(scope=scope, allowlist=allowlist),
                self.assertRaises(ValueError),
            ):
                discover(scope, allowlist)
        self.assertEqual(discover("192.0.2.0/29", "192.0.2.0/24"), DEVICES)
        self.assertEqual(discover("192.0.2.5/32", "192.0.2.0/24"), (DEVICES[4],))

    def test_simulated_availability_reports_status_and_latency(self):
        provider = SimulatedIcmpProvider()
        self.assertTrue(provider.sample(DEVICES[0], 0).reachable)
        self.assertIsNone(provider.sample(DEVICES[4], 0).latency_ms)

    def test_inventory_and_discovery_require_a_session(self):
        with TestClient(app) as client:
            for path in (
                "/assets",
                "/topology",
                "/inventory/access",
                "/discovery/audit",
            ):
                self.assertEqual(client.get(path).status_code, 401)
            self.assertEqual(
                client.post("/discovery", json={"cidr": "192.0.2.0/24"}).status_code,
                401,
            )
