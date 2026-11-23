import unittest

from sentinel_ai_gateway import MockProvider


class MockProviderTests(unittest.TestCase):
    def test_returns_fixed_response_without_echoing_input(self):
        self.assertEqual(
            MockProvider().summarize("private test input"),
            "Mock response. No model was called.",
        )
