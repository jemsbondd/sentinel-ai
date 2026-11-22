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
