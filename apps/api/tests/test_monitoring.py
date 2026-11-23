import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
from pydantic import ValidationError

from sentinel_api.main import app
from sentinel_api.monitoring import ScheduleInput
from sentinel_api.monitoring_worker import process_due_organization


class MonitoringTests(unittest.TestCase):
    def test_schedule_is_bounded_and_does_not_accept_a_tenant(self):
        for payload in [
            {"enabled": True, "interval_seconds": 4},
            {"enabled": True, "interval_seconds": 3601},
            {"enabled": True, "interval_seconds": "5"},
            {"enabled": 1, "interval_seconds": 60},
            {"enabled": True, "interval_seconds": 60, "org_id": "override"},
        ]:
            with self.subTest(payload=payload), self.assertRaises(ValidationError):
                ScheduleInput.model_validate(payload)

    def test_worker_does_no_work_when_no_organization_is_due(self):
        with patch("sentinel_api.monitoring_worker.connect_postgres") as connect:
            db = connect.return_value.__enter__.return_value
            db.execute.return_value.fetchone.return_value = None
            self.assertFalse(process_due_organization())
            db.execute.assert_called_once()
            self.assertIn("FOR UPDATE SKIP LOCKED", db.execute.call_args.args[0])

    def test_monitoring_requires_a_session(self):
        with TestClient(app) as client:
            self.assertEqual(client.get("/monitoring").status_code, 401)
            self.assertEqual(client.get("/monitoring/alerts").status_code, 401)
            self.assertEqual(
                client.put(
                    "/monitoring/schedule",
                    json={"enabled": True, "interval_seconds": 60},
                ).status_code,
                401,
            )
