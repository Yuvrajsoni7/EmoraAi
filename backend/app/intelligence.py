import json

from .perception import analyze
from .knowledge import retrieve_public
from .provider import Provider
from .reasoning import select_strategy
from .response import generate_response
from .safety import immediate_safety_response
from .schemas import ChatRequest, ChatResponse, Decision, EmotionAnalysis, Perspective, SafetyAssessment


class IntelligenceEngine:
    def __init__(self, provider: Provider):
        self.provider = provider

    async def respond(self, request: ChatRequest) -> ChatResponse:
        safety = immediate_safety_response(request.message)
        if safety:
            return ChatResponse(response=safety, analysis=EmotionAnalysis(
                primary_emotion="unknown", secondary_emotions=[], intensity=0,
                confidence=0, ambiguity="Safety response used without emotion inference.",
                evidence=[], possible_interpretations=[], clarification_needed=True),
                perspective=Perspective(expressed_view="Not assessed.",
                    tentative_interpretations=[], uncertainty="Safety response takes priority.",
                    explanation_mode="direct"),
                decision=Decision(strategy="acknowledgement", rationale="Prioritize immediate safety."),
                safety=SafetyAssessment(risk="immediate", basis="Explicit statement of imminent harm."))

        sources, lookup_status = (await retrieve_public(request.public_topic)
                                  if request.public_topic else ([], "not_requested"))
        context = json.dumps({"history": [t.model_dump() for t in request.history],
                              "message": request.message,
                              "public_sources": [s.model_dump() for s in sources],
                              "feedback": [f.model_dump() for f in request.feedback]}, ensure_ascii=False)
        plan = await analyze(self.provider, context)
        if plan.safety.risk == "immediate":
            return ChatResponse(response=(
                "If you may be in immediate danger, contact local emergency services now "
                "and tell a trusted person nearby. Can you get somewhere safe with someone you trust?"
            ), sources=sources, lookup_status=lookup_status, **plan.model_dump())

        plan.decision.strategy = select_strategy(plan, request.message)
        if plan.decision.strategy == "listening":
            plan.decision.rationale = "Prioritize listening when the user requests it."
        answer = await generate_response(self.provider, context, plan)
        return ChatResponse(response=answer, sources=sources, lookup_status=lookup_status, **plan.model_dump())
