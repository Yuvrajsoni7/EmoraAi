import json

from app.schemas import ChatRequest
from app.streaming import stream_reply
from app.provider import ProviderError


class StreamingProvider:
    def __init__(self, fail=False):
        self.messages = None
        self.fail = fail

    async def stream(self, messages):
        self.messages = messages
        if self.fail:
            raise ProviderError("offline")
        yield "Hello"
        yield " there"


async def test_stream_returns_incremental_text_with_context():
    provider = StreamingProvider()
    events = [json.loads(line) async for line in stream_reply(provider, ChatRequest(
        message="Hi", history=[{"role": "user", "content": "Earlier"}]))]
    assert [e["type"] for e in events] == ["delta", "delta", "done"]
    assert events[0]["text"] == "Hello"
    assert provider.messages[-2]["content"] == "Earlier"
    assert provider.messages[-1]["content"] == "Hi"


async def test_stream_reports_provider_failure():
    events = [json.loads(line) async for line in stream_reply(StreamingProvider(fail=True), ChatRequest(message="Help me reflect"))]
    assert events[0]["type"] == "error"


async def test_standalone_greeting_does_not_wait_for_model():
    provider = StreamingProvider(fail=True)
    events = [json.loads(line) async for line in stream_reply(provider, ChatRequest(message="Hi!"))]
    assert [e["type"] for e in events] == ["delta", "done"]
    assert provider.messages is None
