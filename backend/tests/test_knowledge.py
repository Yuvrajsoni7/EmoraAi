import httpx

import app.knowledge as knowledge
from app.knowledge import clean_topic, retrieve_public


async def test_public_lookup_uses_only_explicit_topic():
    requests = []

    def transport(request):
        requests.append(request)
        host = request.url.host
        if host == "en.wikipedia.org":
            return httpx.Response(200, json={"query": {"pages": [
                {"pageid": 12, "title": "Solar energy", "extract": "Energy from the Sun."}]}})
        if host == "api.crossref.org":
            return httpx.Response(200, json={"message": {"items": [
                {"title": ["Solar energy research"], "DOI": "10.1234/example",
                 "published": {"date-parts": [[2025]]}}]}})
        return httpx.Response(200, json={"articles": [
            {"title": "Solar energy update", "url": "https://example.org/story",
             "domain": "example.org", "seendate": "20251201T000000Z"},
            {"title": "Invalid link", "url": "javascript:alert(1)"}]})

    async with httpx.AsyncClient(transport=httpx.MockTransport(transport)) as client:
        sources, status = await retrieve_public("solar energy", client)
    assert status == "complete"
    assert len(sources) == 3
    assert len(requests) == 3
    assert all("solar" in str(request.url).lower() for request in requests)
    assert all(source.url.startswith("https://") for source in sources)


async def test_partial_and_unavailable_sources():
    def transport(request):
        if request.url.host == "en.wikipedia.org":
            return httpx.Response(200, json={"query": {"pages": []}})
        return httpx.Response(503)

    async with httpx.AsyncClient(transport=httpx.MockTransport(transport)) as client:
        sources, status = await retrieve_public("solar", client)
    assert sources == []
    assert status == "partial"
    assert clean_topic('  "solar" OR energy!  ') == "solar OR energy"


async def test_all_sources_unavailable():
    async with httpx.AsyncClient(transport=httpx.MockTransport(lambda _: httpx.Response(503))) as client:
        sources, status = await retrieve_public("solar", client)
    assert sources == []
    assert status == "unavailable"


async def test_news_cache_and_backoff(monkeypatch):
    monkeypatch.setattr(knowledge, "_news_cache", {})
    monkeypatch.setattr(knowledge, "_news_next_request", 0)
    calls = []

    def transport(request):
        calls.append(request)
        if request.url.host == "en.wikipedia.org":
            return httpx.Response(200, json={"query": {"pages": []}})
        if request.url.host == "api.crossref.org":
            return httpx.Response(200, json={"message": {"items": []}})
        return httpx.Response(429)

    async with httpx.AsyncClient(transport=httpx.MockTransport(transport)) as client:
        _, status = await retrieve_public("solar", client, polite=True)
        assert status == "partial"
        _, status = await retrieve_public("wind", client, polite=True)
        assert status == "partial"
    assert sum(request.url.host == "api.gdeltproject.org" for request in calls) == 1
