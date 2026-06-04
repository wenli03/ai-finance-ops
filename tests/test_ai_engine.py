import pytest
from unittest.mock import patch
from fastapi_app.core.ai_engine import AIEngine


@pytest.fixture
def ai_engine():
    return AIEngine()


class TestAIEngine:
    def test_extract_json_parsed(self, ai_engine):
        with patch.object(ai_engine, "_call_api") as mock:
            mock.return_value = '{"invoice_number": "123", "total_amount": 1000}'
            r = ai_engine.extract_json("prompt", "text")
            assert r["invoice_number"] == "123"

    def test_extract_json_markdown(self, ai_engine):
        with patch.object(ai_engine, "_call_api") as mock:
            mock.return_value = '```json\n{"key": "val"}\n```'
            r = ai_engine.extract_json("prompt", "text")
            assert r["key"] == "val"

    def test_detect_intent(self, ai_engine):
        with patch.object(ai_engine, "_call_api") as mock:
            mock.return_value = '{"intent": "query_invoice", "params": {"id": "1"}}'
            r = ai_engine.detect_intent("check invoice 1")
            assert r["intent"] == "query_invoice"