"""Offline provider contracts for the Sentinel AI Gateway."""

from typing import Protocol


class Provider(Protocol):
    def summarize(self, text: str) -> str: ...


class OllamaProvider(Provider, Protocol):
    """Contract for a future local Ollama adapter."""


class ExternalProvider(Provider, Protocol):
    """Future adapters must enforce tenant opt-in and redact input before egress."""


class MockProvider:
    def summarize(self, text: str) -> str:
        return "Mock response. No model was called."
