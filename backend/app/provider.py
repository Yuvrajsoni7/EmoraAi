from typing import Protocol

import httpx

from .config import Settings


class ProviderError(Exception):
    """An unavailable or invalid model response."""


class Provider(Protocol):
    async def generate(self, messages: list[dict[str, str]], schema: dict | None = None) -> str: ...


class OpenAIProvider:
    def __init__(self, settings: Settings):
        self.settings = settings

    async def generate(self, messages: list[dict[str, str]], schema: dict | None = None) -> str:
        if not self.settings.api_key.get_secret_value() or not self.settings.model:
            raise ProviderError("Model provider is not configured")
        body = {"model": self.settings.model, "messages": messages}
        if schema:
            body["response_format"] = {"type": "json_schema", "json_schema": {
                "name": "emotion_plan", "strict": True, "schema": schema}}
        try:
            async with httpx.AsyncClient(timeout=self.settings.timeout) as client:
                result = await client.post(
                    self.settings.base_url.rstrip("/") + "/chat/completions",
                    headers={"Authorization": "Bearer " + self.settings.api_key.get_secret_value()},
                    json=body,
                )
                result.raise_for_status()
                content = result.json()["choices"][0]["message"]["content"]
                if not isinstance(content, str) or not content.strip():
                    raise ProviderError("Empty model response")
                return content
        except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError) as exc:
            raise ProviderError("Model provider unavailable") from exc


class OllamaProvider:
    def __init__(self, settings: Settings):
        self.settings = settings

    async def generate(self, messages: list[dict[str, str]], schema: dict | None = None) -> str:
        if not self.settings.model:
            raise ProviderError("Model provider is not configured")
        body = {"model": self.settings.model, "messages": messages, "stream": False}
        if self.settings.model.lower().split(":")[0] == "qwen3":
            body["think"] = False
        if schema:
            body["format"] = schema
        try:
            async with httpx.AsyncClient(timeout=self.settings.timeout) as client:
                result = await client.post(self.settings.ollama_url.rstrip("/") + "/api/chat", json=body)
                result.raise_for_status()
                content = result.json()["message"]["content"]
                if not isinstance(content, str) or not content.strip():
                    raise ProviderError("Empty model response")
                return content
        except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError) as exc:
            raise ProviderError("Local model unavailable") from exc


def create_provider(settings: Settings) -> Provider:
    return OllamaProvider(settings) if settings.provider == "ollama" else OpenAIProvider(settings)
