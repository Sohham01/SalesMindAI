import json
import os
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


class GeminiServiceError(Exception):
    """A safe, user-facing error from the Gemini provider."""


def _extract_text(response: dict) -> str:
    for step in reversed(response.get("steps", [])):
        for content in reversed(step.get("content", [])):
            if content.get("type") == "text" and content.get("text"):
                return content["text"]
    raise GeminiServiceError("Gemini returned no text for this request.")


def generate_text(prompt: str, schema: dict | None = None) -> str:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise GeminiServiceError("GEMINI_API_KEY is not configured on the server.")

    payload = {
        "model": os.getenv("GEMINI_MODEL", "gemini-3.5-flash"),
        "input": prompt,
    }
    if schema:
        payload["response_format"] = {
            "type": "text",
            "mime_type": "application/json",
            "schema": schema,
        }

    request = Request(
        "https://generativelanguage.googleapis.com/v1beta/interactions",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "x-goog-api-key": api_key},
        method="POST",
    )
    try:
        with urlopen(request, timeout=45) as response:
            return _extract_text(json.loads(response.read().decode("utf-8")))
    except HTTPError as error:
        if error.code in {401, 403}:
            raise GeminiServiceError("Gemini rejected the server API key.") from error
        if error.code == 429:
            raise GeminiServiceError("Gemini's free-tier limit has been reached. Please try again later.") from error
        raise GeminiServiceError("Gemini could not complete this request. Please try again.") from error
    except (URLError, TimeoutError) as error:
        raise GeminiServiceError("Gemini is temporarily unavailable. Please try again.") from error


def generate_json(prompt: str, schema: dict) -> dict:
    try:
        return json.loads(generate_text(prompt, schema))
    except json.JSONDecodeError as error:
        raise GeminiServiceError("Gemini returned an invalid response. Please try again.") from error
