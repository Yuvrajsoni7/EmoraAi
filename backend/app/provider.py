import json
from collections.abc import AsyncIterator
from typing import Protocol

import httpx

from .config import Settings
from .model_text import AnswerFilter


class ProviderError(Exception):
    """An unavailable or invalid model response."""


class Provider(Protocol):
    async def generate(self, messages: list[dict[str, str]], schema: dict | None = None) -> str: ...
    def stream(self, messages: list[dict[str, str]]) -> AsyncIterator[str]: ...


class OpenAIProvider:
    def __init__(self, settings: Settings):
        self.settings = settings

    async def stream(self, messages: list[dict[str, str]]) -> AsyncIterator[str]:
        if not self.settings.api_key.get_secret_value() or not self.settings.model:
            raise ProviderError("Model provider is not configured")
        try:
            async with httpx.AsyncClient(timeout=self.settings.timeout) as client:
                async with client.stream("POST", self.settings.base_url.rstrip("/") + "/chat/completions",
                    headers={"Authorization": "Bearer " + self.settings.api_key.get_secret_value()},
                    json={"model": self.settings.model, "messages": messages, "stream": True}) as result:
                    result.raise_for_status()
                    async for line in result.aiter_lines():
                        if not line.startswith("data:"):
                            continue
                        data = line[5:].strip()
                        if data == "[DONE]":
                            return
                        chunk = json.loads(data)
                        content = chunk["choices"][0].get("delta", {}).get("content")
                        if content:
                            yield content
            raise ProviderError("Model stream ended unexpectedly")
        except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError) as exc:
            raise ProviderError("Model provider unavailable") from exc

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

    async def stream(self, messages: list[dict[str, str]]) -> AsyncIterator[str]:
        if not self.settings.model:
            raise ProviderError("Model provider is not configured")
        body = {"model": self.settings.model, "messages": messages, "stream": True,
                "keep_alive": self.settings.keep_alive}
        if self.settings.model.lower().split(":")[0] in {"qwen3", "deepseek-r1"}:
            body["think"] = False
        try:
            answer_filter = AnswerFilter()
            async with httpx.AsyncClient(timeout=self.settings.timeout) as client:
                async with client.stream("POST", self.settings.ollama_url.rstrip("/") + "/api/chat", json=body) as result:
                    result.raise_for_status()
                    async for line in result.aiter_lines():
                        if not line:
                            continue
                        chunk = json.loads(line)
                        if chunk.get("error"):
                            raise ProviderError("Local model unavailable")
                        content = chunk.get("message", {}).get("content")
                        if content:
                            visible = answer_filter.feed(content)
                            if visible:
                                yield visible
                        if chunk.get("done"):
                            tail = answer_filter.feed("", final=True)
                            if tail:
                                yield tail
                            return
            raise ProviderError("Model stream ended unexpectedly")
        except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError) as exc:
            raise ProviderError("Local model unavailable") from exc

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
