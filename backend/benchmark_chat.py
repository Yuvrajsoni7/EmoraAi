"""Measure the local frontend's streaming chat latency."""
import json
import sys
import time

import httpx

sys.stdout.reconfigure(encoding="utf-8")
message = sys.argv[1] if len(sys.argv) > 1 else "hi"
start = time.monotonic()
first = None
parts = []
with httpx.Client(timeout=370, trust_env=False) as client:
    with client.stream("POST", "http://127.0.0.1:3001/api/chat", json={"message": message}) as response:
        print("HTTP", response.status_code, flush=True)
        response.raise_for_status()
        for line in response.iter_lines():
            if not line:
                continue
            event = json.loads(line)
            if event["type"] == "delta":
                if first is None and event["text"].strip():
                    first = time.monotonic() - start
                    print("First token", round(first, 2), "seconds", flush=True)
                parts.append(event["text"])
            else:
                print(event["type"], flush=True)
print("Total", round(time.monotonic() - start, 2), "seconds", "Reply", "".join(parts)[:400])
