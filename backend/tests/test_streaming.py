import json

from app.schemas import ChatRequest
from app.streaming import stream_reply
from app.streaming import CitationFilter, conversation_messages, recent_history
from app.schemas import Turn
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
    assert provider.messages[-1]["content"] == "Earlier\n\nHi"


async def test_stream_reports_provider_failure():
    events = [json.loads(line) async for line in stream_reply(StreamingProvider(fail=True), ChatRequest(message="Help me reflect"))]
    assert events[0]["type"] == "error"


async def test_standalone_greeting_is_generated_by_model():
    provider = StreamingProvider()
    events = [json.loads(line) async for line in stream_reply(provider, ChatRequest(message="Hi!"))]
    assert [e["type"] for e in events] == ["delta", "delta", "done"]
    assert provider.messages[-1]["content"] == "Hi!"


def test_recent_history_keeps_latest_context_within_budget():
    turns = [Turn(role="user", content="old"), Turn(role="assistant", content="newer")]
    assert recent_history(turns, 5) == [{"role": "assistant", "content": "newer"}]


def test_interrupted_turns_are_merged_for_model_templates():
    turns = [Turn(role="user", content="First question")]
    assert conversation_messages(turns, "Follow-up") == [
        {"role": "user", "content": "First question\n\nFollow-up"}]


async def test_empty_model_output_reports_error():
    class EmptyProvider:
        async def stream(self, messages):
            yield " "

    events = [json.loads(line) async for line in stream_reply(EmptyProvider(), ChatRequest(message="Hello"))]
    assert events[-1]["type"] == "error"


def test_citation_filter_handles_split_markers_and_preserves_links():
    chunks = ["A fact ", "[", "1", "]", ". Another ", "[2]", " example. ",
              "array[1] and ", "[3]", "(https://example.org)"]
    citations = CitationFilter()
    result = "".join(citations.feed(chunk) for chunk in chunks) + citations.feed("", final=True)
    assert result == "A fact. Another example. array[1] and [3](https://example.org)"
