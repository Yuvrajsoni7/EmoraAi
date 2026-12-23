"""Bounded, opt-in retrieval of public information."""
import asyncio
import re
import time
from urllib.parse import urlsplit

import httpx

from .schemas import KnowledgeSource

_news_lock = asyncio.Lock()
_news_next_request = 0.0
_news_cache: dict[str, tuple[float, list[KnowledgeSource]]] = {}


def https_url(value: object) -> str | None:
    if not isinstance(value, str):
        return None
    parsed = urlsplit(value)
    if parsed.scheme == "https" and parsed.hostname and not parsed.username and not parsed.password:
        return value
    return None


def clean_topic(topic: str) -> str:
    # Search providers receive only the explicitly supplied public topic.
    return " ".join(re.findall(r"[^\W_]+", topic, flags=re.UNICODE))[:100]


async def wikipedia(client: httpx.AsyncClient, topic: str) -> list[KnowledgeSource]:
    response = await client.get("https://en.wikipedia.org/w/api.php", params={
        "action": "query", "generator": "search", "gsrsearch": topic, "gsrlimit": 3,
        "prop": "extracts", "exintro": 1, "explaintext": 1, "exchars": 1000,
        "format": "json", "formatversion": 2,
    })
    response.raise_for_status()
    pages = response.json().get("query", {}).get("pages", [])
    return [KnowledgeSource(title=str(p["title"])[:300],
            url=f"https://en.wikipedia.org/?curid={int(p['pageid'])}",
            publisher="Wikipedia", excerpt=str(p.get("extract", ""))[:1000], published=None)
            for p in pages[:3] if p.get("pageid") and p.get("title") and p.get("extract")]


async def crossref(client: httpx.AsyncClient, topic: str) -> list[KnowledgeSource]:
    response = await client.get("https://api.crossref.org/works", params={
        "query.bibliographic": topic, "rows": 3, "select": "title,DOI,published",
    })
    response.raise_for_status()
    items = response.json().get("message", {}).get("items", [])
    results = []
    for item in items[:3]:
        titles, doi = item.get("title", []), item.get("DOI")
        if not titles or not isinstance(doi, str) or not re.fullmatch(r"10\.\d{4,9}/[^\s]+", doi):
            continue
        date = item.get("published", {}).get("date-parts", [[]])
        published = "-".join(str(x) for x in date[0]) if date and date[0] else None
        results.append(KnowledgeSource(title=str(titles[0])[:300], url=f"https://doi.org/{doi}",
            publisher="Crossref", excerpt="Scholarly record title. Full paper not retrieved.",
            published=published))
    return results


async def gdelt(client: httpx.AsyncClient, topic: str) -> list[KnowledgeSource]:
    response = await client.get("https://api.gdeltproject.org/api/v2/doc/doc", params={
        "query": f'"{topic}"', "mode": "artlist", "format": "json",
        "maxrecords": 5, "timespan": "1week", "sort": "datedesc",
    })
    response.raise_for_status()
    items = response.json().get("articles", [])
    results = []
    seen = set()
    for item in items[:5]:
        url, title = https_url(item.get("url")), item.get("title")
        if not url or not title or url in seen:
            continue
        seen.add(url)
        results.append(KnowledgeSource(title=str(title)[:300], url=url,
            publisher=str(item.get("domain") or "GDELT")[:150],
            excerpt="Indexed news headline. Article text not retrieved.",
            published=str(item["seendate"])[:40] if item.get("seendate") else None))
    return results


async def polite_news(client: httpx.AsyncClient, topic: str) -> list[KnowledgeSource]:
    global _news_next_request
    if _news_lock.locked():
        raise RuntimeError("News provider is busy")
    async with _news_lock:
        now = time.monotonic()
        cached = _news_cache.get(topic.casefold())
        if cached and cached[0] > now:
            return cached[1]
        delay = _news_next_request - now
        if delay > 8:
            raise RuntimeError("News provider temporarily unavailable")
        if delay > 0:
            await asyncio.sleep(delay)
        try:
            results = await gdelt(client, topic)
        except httpx.HTTPStatusError as exc:
            if exc.response.status_code == 429:
                _news_next_request = time.monotonic() + 60
            raise
        finally:
            _news_next_request = max(_news_next_request, time.monotonic() + 5)
        if len(_news_cache) >= 128:
            _news_cache.pop(next(iter(_news_cache)))
        _news_cache[topic.casefold()] = (time.monotonic() + 120, results)
        return results


async def retrieve_public(topic: str, client: httpx.AsyncClient | None = None, *, polite: bool = False):
    topic = clean_topic(topic)
    if not topic:
        return [], "unavailable"
    if client is None:
        async with httpx.AsyncClient(timeout=8, headers={"User-Agent": "EmoraAi/0.1 public research"}) as owned:
            return await retrieve_public(topic, owned, polite=True)
    sources_to_query = (wikipedia, crossref, polite_news if polite else gdelt)
    results = await asyncio.gather(*(source(client, topic) for source in sources_to_query),
                                   return_exceptions=True)
    sources = []
    failures = 0
    for result in results:
        if isinstance(result, Exception):
            failures += 1
        else:
            sources.extend(result)
    status = "unavailable" if failures == 3 else "partial" if failures else "complete"
    return sources[:8], status
