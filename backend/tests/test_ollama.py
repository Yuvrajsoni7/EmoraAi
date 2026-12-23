import httpx
import pytest

from app.config import Settings
from app.provider import OllamaProvider, ProviderError, create_provider


async def test_local_provider_sends_schema(monkeypatch):
    requests = []
    original_client = httpx.AsyncClient

    def transport(request):
        requests.append(request)
        return httpx.Response(200, json={"message": {"content": '{"answer":"ok"}'}})

    monkeypatch.setattr(httpx, "AsyncClient", lambda **kwargs: original_client(
        transport=httpx.MockTransport(transport), **kwargs))
    provider = create_provider(Settings(provider="ollama", model="qwen3:4b"))
    assert isinstance(provider, OllamaProvider)
    result = await provider.generate([{"role": "user", "content": "Hello"}], {"type": "object"})
    assert result == '{"answer":"ok"}'
    import json
    body = json.loads(requests[0].content)
    assert requests[0].url.path == "/api/chat"
    assert body["format"] == {"type": "object"}
    assert body["stream"] is False
    assert body["think"] is False


async def test_local_provider_requires_model():
    with pytest.raises(ProviderError):
        await OllamaProvider(Settings(provider="ollama", model="")).generate([])
