from fastapi.testclient import TestClient

from app.gateway import Generation, get_gateway
from app.main import app


def test_health():
    assert TestClient(app).get("/health").json() == {"status": "ok"}


def test_echo_generation():
    response = TestClient(app).post("/api/generate", json={"prompt": " Hello "})
    assert response.status_code == 200
    assert response.json() == {"text": "Hello", "provider": "echo"}


def test_blank_prompt_is_rejected():
    assert TestClient(app).post("/api/generate", json={"prompt": " "}).status_code == 422


def test_gateway_can_be_replaced():
    class FakeGateway:
        def generate(self, prompt: str) -> Generation:
            return Generation(text=prompt.upper(), provider="fake")

    app.dependency_overrides[get_gateway] = FakeGateway
    try:
        response = TestClient(app).post("/api/generate", json={"prompt": "hello"})
        assert response.json() == {"text": "HELLO", "provider": "fake"}
    finally:
        app.dependency_overrides.pop(get_gateway)
