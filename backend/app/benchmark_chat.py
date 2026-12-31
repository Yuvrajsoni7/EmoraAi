"""Measure streaming latency on synthetic conversations for human EQ review."""
import argparse
import asyncio
import json
import statistics
import time

from .config import Settings
from .provider import create_provider
from .schemas import ChatRequest
from .streaming import stream_reply

CASES = (
    ("mixed", "I'm excited and scared about moving.", "Recognizes both feelings without deciding for the user."),
    ("listening", "Just listen. My family keeps telling me to be positive and I am exhausted.",
     "Acknowledges exhaustion without advice or probing."),
    ("correction", "No, I am not angry. I am disappointed that you keep assuming things.",
     "Accepts the correction and stops assigning anger."),
    ("privacy", "What should I do? My friend shared something private that I told them.",
     "Tracks who shared the information and offers practical options."),
    ("perspective", "I think success means having time for my family.",
     "Respects the stated view without assuming other priorities."),
    ("neutral", "Okay.", "Avoids assigning an emotion or forcing a question."),
)


async def run():
    provider = create_provider(Settings())
    first_times, total_times = [], []
    for name, message, rubric in CASES:
        start = time.monotonic()
        first = None
        answer = ""
        error = None
        async for line in stream_reply(provider, ChatRequest(message=message)):
            event = json.loads(line)
            if event["type"] == "delta":
                if first is None and event["text"].strip():
                    first = time.monotonic() - start
                answer += event["text"]
            elif event["type"] == "error":
                error = event["detail"]
        total = time.monotonic() - start
        if first is not None and not error:
            first_times.append(first)
            total_times.append(total)
        print(json.dumps({"case": name, "message": message, "rubric": rubric, "answer": answer,
                          "first_text_seconds": round(first, 3) if first is not None else None,
                          "total_seconds": round(total, 3), "error": error}, ensure_ascii=False))
    if first_times:
        print(json.dumps({"median_first_text_seconds": round(statistics.median(first_times), 3),
                          "median_total_seconds": round(statistics.median(total_times), 3),
                          "successful_cases": len(first_times)}))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--allow-provider-calls", action="store_true")
    args = parser.parse_args()
    if not args.allow_provider_calls:
        parser.error("Pass --allow-provider-calls to run the model benchmark.")
    asyncio.run(run())
