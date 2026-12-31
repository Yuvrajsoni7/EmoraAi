"""Automatic, bounded public research for factual chat questions."""
import asyncio
from datetime import datetime, timezone
from html import unescape
from html.parser import HTMLParser
import re
import time

import httpx

from .config import Settings
from .knowledge import https_url, polite_news, wikipedia
from .schemas import KnowledgeSource

_PERSONAL = re.compile(
    r"\b(my|mine|myself|me|i|i'm|i've|our|ours|husband|wife|boyfriend|girlfriend|"
    r"password|address|diagnos\w*)\b|[\w.+-]+@[\w.-]+|\b\d{7,}\b", re.I)
_FACTUAL = re.compile(
    r"\b(who|what|when|where|which|how many|how much|how does|explain|define|"
    r"compare|top \d+|richest|latest|current(?:ly)?|today|news|ranking|population|"
    r"price|weather|statistics|ranked|score|standings)\b", re.I)
_FRESH = re.compile(
    r"\b(current(?:ly)?|today|latest|now|news|live|recent|this (?:year|week|month)|"
    r"richest|ranking|price|weather|score|standings)\b", re.I)
_RICH = re.compile(
    r"\b(?:richest|wealthiest|rich) (?:people|persons?|individuals?|men|women|man|woman)\b|"
    r"\bwho (?:is|are) (?:the )?(?:richest|wealthiest)\b|"
    r"\b(?:top \d+|ranking|ranked) (?:world(?:'s)? )?billionaires\b", re.I)
_STOP = set("who what when where which how many much does is are the a an of in on "
            "for to and please tell give show list me about world worldwide currently "
            "current today now latest top richest wealthiest people all time".split())


def public_query(message: str) -> str | None:
    """Only send a standalone factual question, never chat history or personal text."""
    message = re.sub(r"\b(?:tell|show|give) me\b", "", message, flags=re.I).strip()
    if len(message) > 250 or _PERSONAL.search(message) or not _FACTUAL.search(message):
        return None
    return message


def wiki_topic(question: str) -> str:
    if _RICH.search(question):
        return "The World's Billionaires"
    capital = re.search(r"\bcapital of (.+?)(?:[?!.]|\s+(?:today|currently|now)\b|$)", question, re.I)
    if capital:
        return capital.group(1).strip()[:100]
    words = re.findall(r"[^\W_]+", question, re.UNICODE)
    return " ".join(w for w in words if w.casefold() not in _STOP and not w.isdigit())[:100]


async def wikipedia_entity(client: httpx.AsyncClient, title: str) -> list[KnowledgeSource]:
    response = await client.get("https://en.wikipedia.org/w/api.php", params={
        "action": "query", "titles": title, "redirects": 1, "prop": "extracts",
        "exintro": 1, "explaintext": 1, "exchars": 2000, "format": "json", "formatversion": 2,
    })
    response.raise_for_status()
    pages = response.json().get("query", {}).get("pages", [])
    return [KnowledgeSource(title=str(p["title"])[:300],
        url=f"https://en.wikipedia.org/?curid={int(p['pageid'])}", publisher="Wikipedia",
        excerpt=str(p["extract"])[:2000], published=None)
        for p in pages if p.get("pageid") and p.get("extract") and p.get("title")]


class _Text(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []

    def handle_data(self, data):
        self.parts.append(data)


def plain_text(value: str) -> str:
    parser = _Text()
    parser.feed(value)
    return " ".join(unescape(" ".join(parser.parts)).split())


class _Table(HTMLParser):
    def __init__(self):
        super().__init__()
        self.depth = 0
        self.rows = []
        self.row = None
        self.cell = None

    def handle_starttag(self, tag, attrs):
        if tag == "table":
            self.depth += 1
        if self.depth == 1 and tag == "tr":
            self.row = []
        if self.depth == 1 and tag in ("td", "th"):
            self.cell = []

    def handle_data(self, data):
        if self.cell is not None:
            self.cell.append(data)

    def handle_endtag(self, tag):
        if self.depth == 1 and tag in ("td", "th") and self.cell is not None:
            if self.row is not None:
                self.row.append(" ".join("".join(self.cell).split()))
            self.cell = None
        if self.depth == 1 and tag == "tr" and self.row is not None:
            self.rows.append(self.row)
            self.row = None
        if tag == "table":
            self.depth -= 1


_ranking_cache: tuple[float, KnowledgeSource] | None = None


async def billionaire_ranking(client: httpx.AsyncClient) -> list[KnowledgeSource]:
    """Read the latest published annual table, explicitly preserving its date."""
    global _ranking_cache
    if _ranking_cache and _ranking_cache[0] > time.monotonic():
        return [_ranking_cache[1]]
    endpoint = "https://en.wikipedia.org/w/api.php"
    base = {"action": "parse", "page": "The World's Billionaires", "format": "json"}
    response = await client.get(endpoint, params={**base, "prop": "sections"})
    response.raise_for_status()
    sections = response.json()["parse"]["sections"]
    year = datetime.now(timezone.utc).year
    annual = [s for s in sections if re.fullmatch(r"\d{4}", s["line"]) and int(s["line"]) <= year]
    if not annual:
        return []
    section = max(annual, key=lambda s: int(s["line"]))
    response = await client.get(endpoint, params={**base, "prop": "text", "section": section["index"]})
    response.raise_for_status()
    parser = _Table()
    parser.feed(response.json()["parse"]["text"]["*"])
    rows = [r for r in parser.rows if len(r) >= 3 and r[0].isdigit() and 1 <= int(r[0]) <= 20]
    if not rows:
        return []
    source = KnowledgeSource(
        title=f"Forbes annual billionaire ranking ({section['line']}) via Wikipedia",
        url="https://en.wikipedia.org/wiki/The_World%27s_Billionaires#" + section["line"],
        publisher="Wikipedia / Forbes annual list", published=section["line"],
        excerpt="Annual snapshot, not live market values. " + "; ".join(
            f"{r[0]}. {r[1]} — {r[2]}" for r in rows),
    )
    _ranking_cache = (time.monotonic() + 3600, source)
    return [source]


async def brave_search(client: httpx.AsyncClient, question: str, key: str) -> list[KnowledgeSource]:
    response = await client.get("https://api.search.brave.com/res/v1/web/search",
        params={"q": question, "count": 6, "extra_snippets": "true"},
        headers={"X-Subscription-Token": key, "Accept": "application/json"})
    response.raise_for_status()
    results = []
    for item in response.json().get("web", {}).get("results", [])[:6]:
        url = https_url(item.get("url"))
        if not url or not item.get("title"):
            continue
        snippets = [item.get("description", ""), *item.get("extra_snippets", [])]
        results.append(KnowledgeSource(title=plain_text(item["title"])[:300], url=url,
            publisher=httpx.URL(url).host or "Web", excerpt=plain_text(" ".join(snippets))[:1800],
            published=None))
    return results


async def research(question: str, settings: Settings | None = None,
                   client: httpx.AsyncClient | None = None):
    settings = settings or Settings()
    if client is None:
        async with httpx.AsyncClient(timeout=4.5, headers={
            "User-Agent": "EmoraAi/0.1 public research"
        }) as owned:
            return await research(question, settings, owned)
    topic = wiki_topic(question)
    jobs = []
    key = settings.brave_search_key.get_secret_value()
    if key:
        jobs.append(brave_search(client, question, key))
    if _RICH.search(question):
        jobs.append(billionaire_ranking(client))
    elif topic:
        if re.search(r"\bcapital of\b", question, re.I):
            jobs.append(wikipedia_entity(client, topic))
        else:
            jobs.append(wikipedia(client, topic))
    if not key and _FRESH.search(question) and re.search(
        r"\b(news|latest|recent|today|updates?|headlines)\b", question, re.I
    ) and topic:
        jobs.append(polite_news(client, " ".join(topic.split()[:5])))
    if not jobs:
        return [], "unavailable"
    # A slow provider must never hold up generation indefinitely.
    results = await asyncio.gather(*(asyncio.wait_for(job, 5) for job in jobs),
                                   return_exceptions=True)
    sources = []
    failures = 0
    seen = set()
    for result in results:
        if isinstance(result, Exception):
            failures += 1
            continue
        for source in result:
            if source.url not in seen:
                sources.append(source)
                seen.add(source.url)
    if not sources:
        return [], "unavailable"
    web_results = bool(key and results and isinstance(results[0], list) and results[0])
    dated_only = bool(_FRESH.search(question)) and not web_results
    return sources[:8], "partial" if failures or dated_only else "complete"
