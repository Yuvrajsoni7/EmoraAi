"""Check two real streaming turns through the local frontend."""
import json

import httpx

history = []
with httpx.Client(timeout=120, trust_env=False) as client:
    for message in ("I feel nervous about my interview tomorrow.",
                    "How can I explain that to my friend without sounding negative?"):
        with client.stream("POST", "http://127.0.0.1:3001/api/chat",
                           json={"message": message, "history": history, "feedback": []}) as response:
            print("HTTP", response.status_code, flush=True)
            response.raise_for_status()
            parts = []
            done = False
            for line in response.iter_lines():
                if not line:
                    continue
                event = json.loads(line)
                if event["type"] == "delta":
                    parts.append(event["text"])
                elif event["type"] == "error":
                    raise RuntimeError(event["detail"])
                elif event["type"] == "done":
                    done = True
            answer = "".join(parts)
            if not done or not answer.strip():
                raise RuntimeError("Incomplete or empty response")
            print("Reply characters", len(answer), flush=True)
            history.extend([{"role": "user", "content": message},
                            {"role": "assistant", "content": answer[:8000]}])
print("Both turns completed.")
