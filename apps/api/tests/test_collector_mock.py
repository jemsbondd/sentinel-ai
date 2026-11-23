import asyncio
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
from pydantic import ValidationError

from sentinel_api.collector_mock import (
    Policy,
    SnmpV3Profile,
    Target,
    check,
    mock_snmpv3,
)
from sentinel_api.main import app


class MockCollectorTests(unittest.IsolatedAsyncioTestCase):
    def test_accepts_only_explicit_fixtures_and_protocols(self):
        for address in ("localhost", "192.0.2.0/24", "127.0.0.1", "192.0.2.99"):
            with self.subTest(address=address), self.assertRaises(ValidationError):
                Target(address=address, protocol="icmp")
        with self.assertRaises(ValidationError):
            Target(address="192.0.2.5", protocol="snmpv2c")
        target = Target(address="192.0.2.5", protocol="snmpv3")
        with self.assertRaises(ValidationError):
            Policy(enabled=True, targets=[target, target])

    async def test_snmp_authpriv_failure_and_recovery(self):
        target = Target(address="192.0.2.5", protocol="snmpv3")
        with patch(
            "sentinel_api.collector_mock.mock_snmpv3", wraps=mock_snmpv3
        ) as mock:
            self.assertEqual((await check(target, 0)).error, "unreachable")
            self.assertTrue((await check(target, 1)).availability.reachable)
            self.assertEqual(mock.call_args.args[2], SnmpV3Profile())

    async def test_timeouts_are_bounded_and_report_a_safe_code(self):
        async def delayed(*_args):
            await asyncio.sleep(1)

        with patch(
            "sentinel_api.collector_mock.mock_icmp", side_effect=delayed
        ) as mock:
            result = await check(
                Target(address="192.0.2.1", protocol="icmp"), 0, timeout=0.001
            )
        self.assertEqual(mock.call_count, 2)
        self.assertEqual(result.error, "timeout")
        self.assertFalse(result.availability.reachable)

    def test_policy_validation_does_not_echo_credentials(self):
        with TestClient(app) as client:
            response = client.put(
                "/collector",
                content='{"secret":"fixture-not-a-secret",',
                headers={"Content-Type": "application/json"},
            )
            self.assertEqual(client.get("/collector").status_code, 401)
        self.assertEqual(response.status_code, 422)
        self.assertEqual(response.json(), {"detail": "Invalid collector policy"})
