from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True)
class Generation:
    text: str
    provider: str


class AIGateway(Protocol):
    def generate(self, prompt: str) -> Generation:
        """Generate text using the configured provider."""


class EchoGateway:
    def generate(self, prompt: str) -> Generation:
        return Generation(text=prompt, provider="echo")


def get_gateway() -> AIGateway:
    return EchoGateway()
