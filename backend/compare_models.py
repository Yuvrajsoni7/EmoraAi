"""Compare visible streaming latency on synthetic conversational prompts."""
import asyncio
import sys
import time

from app.config import Settings
from app.provider import OllamaProvider, ProviderError
from app.streaming import SYSTEM_PROMPT

PROMPTS = [
    "Hi!",
    "I feel nervous about starting a new job tomorrow. How can I prepare?",
    "My friend disagreed with me and I feel dismissed. Help me see both perspectives.",
]


async def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    for model in sys.argv[1:]:
        provider = OllamaProvider(Settings(provider="ollama", model=model))
        for prompt in PROMPTS:
            start = time.monotonic()
            first = None
            parts = []
            try:
                async for chunk in provider.stream([
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": prompt},
                ]):
                    if first is None and chunk.strip():
                        first = time.monotonic() - start
                    parts.append(chunk)
                print(model, repr(prompt[:38]), "first", round(first or 0, 2),
                      "total", round(time.monotonic() - start, 2),
                      "reply", repr("".join(parts)[:260]), flush=True)
            except ProviderError:
                print(model, "unavailable after", round(time.monotonic() - start, 2), flush=True)


if __name__ == "__main__":
    asyncio.run(main())
