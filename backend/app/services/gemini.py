import json
import os
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


class GeminiServiceError(Exception):
    """A safe, user-facing error from the Gemini provider."""


def _extract_text(response: dict) -> str:
    candidates = response.get("candidates", [])
    if not candidates:
        raise GeminiServiceError("Gemini returned no candidates.")
    parts = candidates[0].get("content", {}).get("parts", [])
    for part in reversed(parts):
        text = part.get("text", "")
        if text:
            return text
    raise GeminiServiceError("Gemini returned no text for this request.")


def _get_model() -> str:
    return os.getenv("GEMINI_MODEL", "gemini-2.0-flash")


def generate_text(prompt: str, schema: dict | None = None) -> str:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise GeminiServiceError("GEMINI_API_KEY is not configured on the server.")

    model = _get_model()
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"

    payload: dict = {
        "contents": [
            {
                "parts": [
                    {"text": prompt}
                ]
            }
        ],
    }

    generation_config: dict = {
        "temperature": 0.7,
        "maxOutputTokens": 2048,
    }

    if schema:
        generation_config["responseMimeType"] = "application/json"
        generation_config["responseSchema"] = schema

    payload["generationConfig"] = generation_config

    request = Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "x-goog-api-key": api_key},
        method="POST",
    )
    try:
        with urlopen(request, timeout=60) as response:
            return _extract_text(json.loads(response.read().decode("utf-8")))
    except HTTPError as error:
        body = ""
        try:
            body = error.read().decode("utf-8", errors="replace")
        except Exception:
            pass
        if error.code in {401, 403}:
            raise GeminiServiceError(f"Gemini rejected the API key. ({error.code})") from error
        if error.code == 429:
            raise GeminiServiceError("Gemini's free-tier limit has been reached. Please try again later.") from error
        raise GeminiServiceError(f"Gemini error {error.code}: {body[:200]}") from error
    except (URLError, TimeoutError) as error:
        raise GeminiServiceError("Gemini is temporarily unavailable. Please try again.") from error


def generate_json(prompt: str, schema: dict) -> dict:
    try:
        return json.loads(generate_text(prompt, schema))
    except json.JSONDecodeError as error:
        raise GeminiServiceError("Gemini returned an invalid JSON response. Please try again.") from error
