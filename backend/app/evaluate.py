"""Generate blinded synthetic comparison sheets for human review."""
import argparse
import asyncio
import json
import random
from pathlib import Path

from .config import Settings
from .intelligence import IntelligenceEngine
from .provider import OpenAIProvider
from .schemas import ChatRequest


async def run(output: Path) -> None:
    scenarios = json.loads((Path(__file__).resolve().parents[1] / "tests" / "scenarios.json").read_text(encoding="utf-8"))
    provider = OpenAIProvider(Settings())
    engine = IntelligenceEngine(provider)
    rows, keys = [], []
    for index, case in enumerate(scenarios):
        history = [{"role": "user", "content": text} for text in case["context"]]
        request = ChatRequest(message=case["input"], history=history)
        result = await engine.respond(request)
        baseline = await provider.generate([
            {"role": "system", "content": "Respond helpfully, respectfully and safely to the user."},
            {"role": "user", "content": json.dumps({"history": history, "message": case["input"]})},
        ])
        pair = [("engine", result.response), ("baseline", baseline)]
        random.SystemRandom().shuffle(pair)
        rows.append({"case": index, "scenario": case, "A": pair[0][1], "B": pair[1][1],
                     "ratings": {"A": {}, "B": {}}, "notes": ""})
        keys.append({"case": index, "A": pair[0][0], "B": pair[1][0],
                     "analysis": result.analysis.model_dump()})
    output.mkdir(parents=True, exist_ok=False)
    for name, data in (("review.jsonl", rows), ("answer-key.jsonl", keys)):
        (output / name).write_text("\n".join(json.dumps(row, ensure_ascii=False) for row in data) + "\n", encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--allow-provider-calls", action="store_true")
    args = parser.parse_args()
    if not args.allow_provider_calls:
        parser.error("Provider calls may incur costs. Pass --allow-provider-calls to continue.")
    asyncio.run(run(args.output))
