import unittest

from fastapi.testclient import TestClient

from sentinel_api.credentials import derive_password, verify_password
from sentinel_api.main import app


class AuthTests(unittest.TestCase):
    def test_password_verification_uses_salt(self):
        password = "synthetic password"
        salt = bytes(16)
        password_hash = derive_password(password, salt)
        self.assertTrue(verify_password(password, salt, password_hash))
        self.assertFalse(verify_password("incorrect", salt, password_hash))
        self.assertFalse(verify_password(password, bytes([1]) * 16, password_hash))

    def test_protected_endpoints_require_valid_bearer_format(self):
        with TestClient(app) as client:
            for method, path in (("GET", "/auth/me"), ("POST", "/auth/logout")):
                for headers in ({}, {"Authorization": "Bearer short"}):
                    with self.subTest(path=path, headers=headers):
                        response = client.request(method, path, headers=headers)
                        self.assertEqual(response.status_code, 401)
                        self.assertEqual(response.headers["WWW-Authenticate"], "Bearer")

    def test_validation_response_omits_password(self):
        password = "synthetic-secret-" * 40
        with TestClient(app) as client:
            response = client.post(
                "/auth/login", json={"username": "demo", "password": password}
            )
        self.assertEqual(response.status_code, 422)
        self.assertEqual(response.json(), {"detail": "Invalid login payload"})
        self.assertEqual(response.headers["Cache-Control"], "no-store")

    def test_login_rejects_extra_fields(self):
        with TestClient(app) as client:
            response = client.post(
                "/auth/login",
                json={"username": "demo", "password": "synthetic", "unexpected": True},
            )
        self.assertEqual(response.status_code, 422)
        self.assertEqual(response.json(), {"detail": "Invalid login payload"})

    def test_login_limits_streamed_body_before_parsing(self):
        def body():
            yield b" " * 4096
            yield b" " * 4096
            yield b" "

        with TestClient(app) as client:
            response = client.post(
                "/auth/login",
                content=body(),
                headers={"Content-Type": "application/json"},
            )
        self.assertEqual(response.status_code, 413)
        self.assertEqual(response.headers["Cache-Control"], "no-store")

    def test_global_rate_limit_precedes_account_lookup(self):
        from unittest.mock import patch

        with (
            TestClient(app) as client,
            patch("sentinel_api.auth.connect_redis"),
            patch("sentinel_api.auth.increment_attempts", return_value=31) as increment,
            patch("sentinel_api.auth.connect_postgres") as connect,
        ):
            response = client.post(
                "/auth/login", json={"username": "demo", "password": "synthetic"}
            )
        self.assertEqual(response.status_code, 429)
        self.assertEqual(response.headers["Retry-After"], "60")
        increment.assert_called_once()
        connect.assert_not_called()
