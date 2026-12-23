from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

Emotion = Literal["happiness", "sadness", "frustration", "anger", "anxiety",
                  "fear", "excitement", "disappointment", "loneliness",
                  "confusion", "stress", "relief", "curiosity", "motivation",
                  "embarrassment", "guilt", "gratitude", "exhaustion", "mixed", "unknown"]
Strategy = Literal["listening", "acknowledgement", "clarification", "reflection",
                   "problem_solving", "encouragement", "information", "reassurance",
                   "guidance", "space"]


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid")


class EmotionAnalysis(StrictModel):
    primary_emotion: Emotion
    secondary_emotions: list[Emotion] = Field(max_length=4)
    intensity: float = Field(ge=0, le=1)
    confidence: float = Field(ge=0, le=1)
    ambiguity: str
    evidence: list[str] = Field(max_length=5)
    possible_interpretations: list[str] = Field(max_length=4)
    clarification_needed: bool


class Decision(StrictModel):
    strategy: Strategy
    rationale: str = Field(max_length=500)


ExplanationMode = Literal["direct", "step_by_step", "examples", "compare_views", "explore"]


class Perspective(StrictModel):
    expressed_view: str = Field(max_length=600)
    tentative_interpretations: list[str] = Field(max_length=3)
    uncertainty: str = Field(max_length=500)
    explanation_mode: ExplanationMode


class SafetyAssessment(StrictModel):
    risk: Literal["none", "uncertain", "immediate"]
    basis: str = Field(max_length=500)


class Plan(StrictModel):
    analysis: EmotionAnalysis
    perspective: Perspective
    decision: Decision
    safety: SafetyAssessment


class Turn(StrictModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=8000)


class FeedbackSignal(StrictModel):
    response: str = Field(min_length=1, max_length=8000)
    rating: Literal["helpful", "not_helpful"]


class ChatRequest(StrictModel):
    message: str = Field(min_length=1, max_length=8000)
    history: list[Turn] = Field(default_factory=list, max_length=20)
    feedback: list[FeedbackSignal] = Field(default_factory=list, max_length=10)
    public_topic: str | None = Field(default=None, min_length=2, max_length=100)


class KnowledgeSource(StrictModel):
    title: str
    url: str
    publisher: str
    excerpt: str
    published: str | None


class ChatResponse(Plan):
    response: str = Field(min_length=1)
    sources: list[KnowledgeSource] = Field(default_factory=list)
    lookup_status: Literal["not_requested", "complete", "partial", "unavailable"] = "not_requested"
