"""
Multi-provider AI service with automatic fallback chain.

Priority: user setting → env AI_PROVIDER → "auto" (tries all in order)
Fallback order when "auto": Groq → OpenRouter → Cerebras → Gemini
"""

import json
import os
import logging
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

logger = logging.getLogger(__name__)


class AIServiceError(Exception):
    """User-facing error from any AI provider."""


# ---------------------------------------------------------------------------
# Provider definitions
# ---------------------------------------------------------------------------

PROVIDERS = {
    "groq": {
        "name": "Groq",
        "url": "https://api.groq.com/openai/v1/chat/completions",
        "key_env": "GROQ_API_KEY",
        "model_env": "GROQ_MODEL",
        "default_model": "llama-3.3-70b-versatile",
        "format": "openai",
    },
    "openrouter": {
        "name": "OpenRouter",
        "url": "https://openrouter.ai/api/v1/chat/completions",
        "key_env": "OPENROUTER_API_KEY",
        "model_env": "OPENROUTER_MODEL",
        "default_model": "meta-llama/llama-3.3-70b-instruct:free",
        "format": "openai",
    },
    "cerebras": {
        "name": "Cerebras",
        "url": "https://api.cerebras.ai/v1/chat/completions",
        "key_env": "CEREBRAS_API_KEY",
        "model_env": "CEREBRAS_MODEL",
        "default_model": "llama-3.3-70b",
        "format": "openai",
    },
    "gemini": {
        "name": "Gemini",
        "url": "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        "key_env": "GEMINI_API_KEY",
        "model_env": "GEMINI_MODEL",
        "default_model": "gemini-2.0-flash",
        "format": "gemini",
    },
}

FALLBACK_ORDER = ["groq", "openrouter", "cerebras", "gemini"]


def _get_provider_setting() -> str:
    """Return the user's chosen provider (or 'auto')."""
    return os.getenv("AI_PROVIDER", "auto").lower().strip()


def _resolve_providers(user_provider: str | None = None) -> list[str]:
    """Return an ordered list of providers to try."""
    provider = (user_provider or _get_provider_setting()).lower().strip()
    if provider == "auto" or provider not in PROVIDERS:
        return list(FALLBACK_ORDER)
    return [provider] + [p for p in FALLBACK_ORDER if p != provider]


# ---------------------------------------------------------------------------
# OpenAI-compatible provider (Groq, OpenRouter, Cerebras)
# ---------------------------------------------------------------------------

def _call_openai_compatible(cfg: dict, messages: list[dict], json_mode: bool = False) -> str:
    api_key = os.getenv(cfg["key_env"], "")
    if not api_key:
        raise AIServiceError(f"{cfg['key_env']} is not configured.")

    model = os.getenv(cfg["model_env"], cfg["default_model"])
    payload: dict = {
        "model": model,
        "messages": messages,
        "temperature": 0.7,
        "max_tokens": 2048,
    }
    if json_mode:
        payload["response_format"] = {"type": "json_object"}

    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {api_key}",
    }
    if cfg["key_env"] == "OPENROUTER_API_KEY":
        headers["HTTP-Referer"] = "https://salesmind.ai"
        headers["X-Title"] = "SalesMind AI"

    request = Request(
        cfg["url"],
        data=json.dumps(payload).encode("utf-8"),
        headers=headers,
        method="POST",
    )
    try:
        with urlopen(request, timeout=60) as response:
            data = json.loads(response.read().decode("utf-8"))
            choices = data.get("choices", [])
            if not choices:
                raise AIServiceError(f"{cfg['name']} returned no choices.")
            content = choices[0].get("message", {}).get("content", "")
            if not content:
                raise AIServiceError(f"{cfg['name']} returned empty content.")
            return content
    except HTTPError as error:
        body = ""
        try:
            body = error.read().decode("utf-8", errors="replace")
        except Exception:
            pass
        if error.code in {401, 403}:
            raise AIServiceError(f"{cfg['name']} rejected the API key. ({error.code})") from error
        if error.code == 429:
            raise AIServiceError(f"{cfg['name']} rate limit reached. ({error.code})") from error
        raise AIServiceError(f"{cfg['name']} error {error.code}: {body[:200]}") from error
    except (URLError, TimeoutError) as error:
        raise AIServiceError(f"{cfg['name']} is temporarily unavailable.") from error


# ---------------------------------------------------------------------------
# Gemini provider
# ---------------------------------------------------------------------------

def _call_gemini(cfg: dict, prompt: str, json_mode: bool = False) -> str:
    api_key = os.getenv(cfg["key_env"], "")
    if not api_key:
        raise AIServiceError(f"{cfg['key_env']} is not configured.")

    model = os.getenv(cfg["model_env"], cfg["default_model"])
    url = cfg["url"].format(model=model)

    payload: dict = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.7,
            "maxOutputTokens": 2048,
        },
    }
    if json_mode:
        payload["generationConfig"]["responseMimeType"] = "application/json"

    request = Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "x-goog-api-key": api_key},
        method="POST",
    )
    try:
        with urlopen(request, timeout=60) as response:
            data = json.loads(response.read().decode("utf-8"))
            candidates = data.get("candidates", [])
            if not candidates:
                raise AIServiceError(f"{cfg['name']} returned no candidates.")
            parts = candidates[0].get("content", {}).get("parts", [])
            for part in reversed(parts):
                text = part.get("text", "")
                if text:
                    return text
            raise AIServiceError(f"{cfg['name']} returned no text.")
    except HTTPError as error:
        body = ""
        try:
            body = error.read().decode("utf-8", errors="replace")
        except Exception:
            pass
        if error.code in {401, 403}:
            raise AIServiceError(f"{cfg['name']} rejected the API key. ({error.code})") from error
        if error.code == 429:
            raise AIServiceError(f"{cfg['name']} rate limit reached.") from error
        raise AIServiceError(f"{cfg['name']} error {error.code}: {body[:200]}") from error
    except (URLError, TimeoutError) as error:
        raise AIServiceError(f"{cfg['name']} is temporarily unavailable.") from error


# ---------------------------------------------------------------------------
# Public API — drop-in replacements for gemini.py
# ---------------------------------------------------------------------------

def _call_provider(provider_key: str, prompt: str, json_mode: bool = False) -> str:
    cfg = PROVIDERS[provider_key]
    if cfg["format"] == "openai":
        messages = [{"role": "user", "content": prompt}]
        return _call_openai_compatible(cfg, messages, json_mode=json_mode)
    else:
        return _call_gemini(cfg, prompt, json_mode=json_mode)


def generate_text(prompt: str, user_provider: str | None = None) -> str:
    """Generate text with automatic fallback. Drop-in for gemini.generate_text."""
    providers = _resolve_providers(user_provider)
    last_error = None
    for provider_key in providers:
        try:
            result = _call_provider(provider_key, prompt, json_mode=False)
            if provider_key != providers[0]:
                logger.info("AI fallback: %s succeeded after %s failed", provider_key, providers[0])
            return result
        except AIServiceError as error:
            last_error = error
            logger.warning("AI provider %s failed: %s", provider_key, error)
            continue
    raise AIServiceError(
        f"All AI providers failed. Last error: {last_error}"
    ) if last_error else AIServiceError("No AI providers configured.")


def generate_json(prompt: str, schema: dict | None = None, user_provider: str | None = None) -> dict:
    """Generate JSON with automatic fallback. Drop-in for gemini.generate_json."""
    providers = _resolve_providers(user_provider)
    last_error = None
    for provider_key in providers:
        cfg = PROVIDERS[provider_key]
        try:
            if cfg["format"] == "openai":
                sys_msg = "You must respond with valid JSON only. No markdown, no explanation."
                if schema:
                    sys_msg += f"\n\nRequired JSON schema:\n{json.dumps(schema, indent=2)}"
                messages = [
                    {"role": "system", "content": sys_msg},
                    {"role": "user", "content": prompt},
                ]
                raw = _call_openai_compatible(cfg, messages, json_mode=True)
            else:
                gemini_schema = schema
                raw = _call_gemini(cfg, prompt, json_mode=True)
            result = json.loads(raw)
            if provider_key != providers[0]:
                logger.info("AI fallback: %s succeeded after %s failed", provider_key, providers[0])
            return result
        except AIServiceError as error:
            last_error = error
            logger.warning("AI provider %s failed: %s", provider_key, error)
            continue
        except json.JSONDecodeError as error:
            last_error = AIServiceError(f"{cfg['name']} returned invalid JSON.")
            logger.warning("AI provider %s JSON parse error: %s", provider_key, error)
            continue
    raise AIServiceError(
        f"All AI providers failed. Last error: {last_error}"
    ) if last_error else AIServiceError("No AI providers configured.")
