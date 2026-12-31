import json

import httpx

from app.config import Settings
from app.research import billionaire_ranking, public_query, research, wiki_topic
from app.schemas import ChatRequest, KnowledgeSource
from app.streaming import stream_reply


def test_public_routing_and_privacy():
    assert public_query("Who are the top 10 rich people in the world currently?")
    assert wiki_topic("Who are the top 10 rich people in the world currently?") == "The World's Billionaires"
    assert public_query("Hi!") is None
    assert public_query("What should I do about my relationship?") is None
    assert public_query("What is my email address?") is None


async def test_annual_ranking_is_dated(monkeypatch):
    import app.research as module
    monkeypatch.setattr(module, "_ranking_cache", None)

    def transport(request):
        if request.url.params["prop"] == "sections":
            return httpx.Response(200, json={"parse": {"sections": [{"line": "2024", "index": "1"}]}})
        return httpx.Response(200, json={"parse": {"text": {"*":
            "<table><tr><th>No.</th><th>Name</th><th>Worth</th></tr>"
            "<tr><td>1</td><td>Example</td><td>$100 billion</td></tr></table>"}}})

    async with httpx.AsyncClient(transport=httpx.MockTransport(transport)) as client:
        sources, status = await research("Who is the richest person currently?", Settings(brave_search_key=""), client)
    assert status == "partial"
    assert sources[0].published == "2024"
    assert "not live" in sources[0].excerpt
    assert "Example" in sources[0].excerpt


async def test_brave_results_and_wikipedia(monkeypatch):
    def transport(request):
        if request.url.host == "api.search.brave.com":
            assert request.headers["X-Subscription-Token"] == "test"
            return httpx.Response(200, json={"web": {"results": [
                {"title": "<b>Example</b>", "url": "https://example.org/page",
                 "description": "A <b>current</b> report"}]}})
        return httpx.Response(200, json={"query": {"pages": []}})

    async with httpx.AsyncClient(transport=httpx.MockTransport(transport)) as client:
        sources, _ = await research("What is the latest population of France?",
                                    Settings(brave_search_key="test"), client)
    assert sources[0].title == "Example"
    assert sources[0].excerpt == "A current report"


async def test_chat_automatically_injects_research(monkeypatch):
    import app.streaming as streaming
    source = KnowledgeSource(title="Example", url="https://example.org", publisher="Example",
                             excerpt="A dated fact", published="2024")

    async def lookup(question):
        assert "richest" in question
        return [source], "partial"

    class Provider:
        async def stream(self, messages):
            assert any("A dated fact" in m["content"] for m in messages)
            yield "Answer"

    monkeypatch.setattr(streaming, "research", lookup)
    events = [json.loads(line) async for line in stream_reply(
        Provider(), ChatRequest(message="Who is the richest person currently?"))]
    assert events[-1]["sources"][0]["title"] == "Example"
