import json

import pytest
from fastapi.testclient import TestClient

from app.intelligence import IntelligenceEngine, select_strategy
from app.safety import has_immediate_safety_cue
from app.main import app, get_engine
from app.provider import ProviderError
from app.schemas import ChatRequest, Plan


def example_plan():
    return {
        "analysis": {
            "primary_emotion": "exhaustion", "secondary_emotions": ["frustration"],
            "intensity": 0.6, "confidence": 0.55, "ambiguity": "Physical or emotional",
            "evidence": ["exhausted"], "possible_interpretations": ["Feeling worn out"],
            "clarification_needed": True,
        },
        "decision": {"strategy": "problem_solving", "rationale": "Offer practical help."},
        "perspective": {
            "expressed_view": "The user says they feel exhausted.",
            "tentative_interpretations": ["They may want to discuss the workload."],
            "uncertainty": "The cause is unclear.",
            "explanation_mode": "explore",
        },
        "safety": {"risk": "none", "basis": "No immediate risk expressed."},
    }


class FakeProvider:
    def __init__(self, plan=None):
        self.plan = example_plan() if plan is None else plan
        self.calls = []

    async def generate(self, messages, schema=None):
        self.calls.append((messages, schema))
        return json.dumps(self.plan) if schema else "That sounds tiring. What has it been like?"


async def test_pipeline_validates_and_uses_context():
    provider = FakeProvider()
    result = await IntelligenceEngine(provider).respond(ChatRequest(
        message="I am exhausted. I just want to talk.",
        history=[{"role": "user", "content": "Work has been busy."}],
    ))
    assert result.analysis.confidence == 0.55
    assert result.decision.strategy == "listening"
    assert len(provider.calls) == 2
    assert "Work has been busy." in provider.calls[0][0][1]["content"]
    assert "listening" in provider.calls[1][0][0]["content"]
    assert result.perspective.explanation_mode == "explore"
    assert "tentative_perspective" in provider.calls[1][0][1]["content"]


async def test_invalid_model_output_fails_closed():
    plan = example_plan()
    plan["analysis"]["confidence"] = 2
    with pytest.raises(ProviderError):
        await IntelligenceEngine(FakeProvider(plan)).respond(ChatRequest(message="Hello"))


async def test_feedback_and_safety_are_used():
    provider = FakeProvider()
    request = ChatRequest(message="Please try again", feedback=[
        {"response": "Here are some steps.", "rating": "not_helpful"}])
    await IntelligenceEngine(provider).respond(request)
    assert "not_helpful" in provider.calls[0][0][1]["content"]
    plan = example_plan()
    plan["safety"]["risk"] = "immediate"
    provider = FakeProvider(plan)
    result = await IntelligenceEngine(provider).respond(ChatRequest(message="I might be in danger now"))
    assert len(provider.calls) == 2
    assert result.safety.risk == "immediate"
    assert '"risk": "immediate"' in provider.calls[1][0][1]["content"]


async def test_explicit_danger_cue():
    provider = FakeProvider()
    result = await IntelligenceEngine(provider).respond(
        ChatRequest(message="I'm going to kill myself"))
    assert provider.calls
    assert has_immediate_safety_cue("I'm going to kill myself")


def test_strategy_and_uncertainty():
    plan = Plan.model_validate(example_plan())
    assert select_strategy(plan, "Please, no advice") == "listening"
    assert not has_immediate_safety_cue("I am excited about tomorrow")


def test_api_validation_and_success():
    app.dependency_overrides[get_engine] = lambda: IntelligenceEngine(FakeProvider())
    try:
        with TestClient(app) as client:
            assert client.get("/health").status_code == 200
            assert client.post("/api/chat", json={"message": ""}).status_code == 422
            response = client.post("/api/chat", json={"message": "I feel exhausted"})
            assert response.status_code == 200
            assert response.json()["analysis"]["primary_emotion"] == "exhaustion"
    finally:
        app.dependency_overrides.clear()


def test_api_provider_failure():
    class BrokenProvider:
        async def generate(self, messages, schema=None):
            raise ProviderError("private provider detail")

    app.dependency_overrides[get_engine] = lambda: IntelligenceEngine(BrokenProvider())
    try:
        with TestClient(app) as client:
            response = client.post("/api/chat", json={"message": "Hello"})
            assert response.status_code == 503
            assert "private provider detail" not in response.text
    finally:
        app.dependency_overrides.clear()
