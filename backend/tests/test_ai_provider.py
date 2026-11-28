"""Unit tests for SalesMindAI's 4-provider LLM fallback router."""

import json
import os
from io import BytesIO
from unittest.mock import MagicMock, patch
from urllib.error import HTTPError

import pytest

from app.services import ai_provider


def _mock_http_response(payload: dict):
    raw = json.dumps(payload).encode("utf-8")
    cm = MagicMock()
    cm.__enter__.return_value.read.return_value = raw
    cm.__exit__.return_value = False
    return cm


def test_resolve_providers_default_and_preferred(monkeypatch):
    monkeypatch.delenv("AI_PROVIDER", raising=False)
    assert ai_provider._resolve_providers() == ["groq", "openrouter", "cerebras", "gemini"]
    assert ai_provider._resolve_providers("gemini") == ["gemini", "groq", "openrouter", "cerebras"]
    assert ai_provider._resolve_providers("unknown") == ["groq", "openrouter", "cerebras", "gemini"]


def test_generate_text_falls_back_from_groq_429_to_openrouter(monkeypatch):
    monkeypatch.setenv("GROQ_API_KEY", "test-groq")
    monkeypatch.setenv("OPENROUTER_API_KEY", "test-openrouter")
    monkeypatch.delenv("CEREBRAS_API_KEY", raising=False)
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)

    rate_limit = HTTPError(
        url="https://api.groq.com/openai/v1/chat/completions",
        code=429,
        msg="Too Many Requests",
        hdrs=None,
        fp=BytesIO(b'{"error":"rate_limit"}'),
    )
    ok_resp = _mock_http_response({"choices": [{"message": {"content": "Follow up tomorrow."}}]})

    with patch("app.services.ai_provider.urlopen", side_effect=[rate_limit, ok_resp]) as mock_open:
        result = ai_provider.generate_text("Draft a follow-up")
        assert result == "Follow up tomorrow."
        assert mock_open.call_count == 2


def test_generate_json_skips_invalid_json_and_falls_back_to_gemini(monkeypatch):
    monkeypatch.setenv("GROQ_API_KEY", "test-groq")
    monkeypatch.delenv("OPENROUTER_API_KEY", raising=False)
    monkeypatch.delenv("CEREBRAS_API_KEY", raising=False)
    monkeypatch.setenv("GEMINI_API_KEY", "test-gemini")

    bad_json_resp = _mock_http_response({"choices": [{"message": {"content": "not valid json {"}}]})
    gemini_resp = _mock_http_response(
        {"candidates": [{"content": {"parts": [{"text": '{"score": 82, "label": "High"}'}]}}]}
    )

    with patch("app.services.ai_provider.urlopen", side_effect=[bad_json_resp, gemini_resp]):
        parsed = ai_provider.generate_json("Score this lead", schema={"type": "object"})
        assert parsed == {"score": 82, "label": "High"}


def test_generate_text_raises_when_all_providers_unconfigured(monkeypatch):
    for key in ("GROQ_API_KEY", "OPENROUTER_API_KEY", "CEREBRAS_API_KEY", "GEMINI_API_KEY"):
        monkeypatch.delenv(key, raising=False)

    with pytest.raises(ai_provider.AIServiceError, match="All AI providers failed"):
        ai_provider.generate_text("Hello")
