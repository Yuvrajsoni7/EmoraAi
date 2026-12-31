import json

from .perception import analyze
from .knowledge import retrieve_public
from .provider import Provider
from .reasoning import select_strategy
from .response import generate_response
from .schemas import ChatRequest, ChatResponse


class IntelligenceEngine:
    def __init__(self, provider: Provider):
        self.provider = provider

    async def respond(self, request: ChatRequest) -> ChatResponse:
        sources, lookup_status = (await retrieve_public(request.public_topic)
                                  if request.public_topic else ([], "not_requested"))
        context = json.dumps({"history": [t.model_dump() for t in request.history],
                              "message": request.message,
                              "public_sources": [s.model_dump() for s in sources],
                              "feedback": [f.model_dump() for f in request.feedback]}, ensure_ascii=False)
        plan = await analyze(self.provider, context)
        plan.decision.strategy = select_strategy(plan, request.message)
        if plan.decision.strategy == "listening":
            plan.decision.rationale = "Prioritize listening when the user requests it."
        answer = await generate_response(self.provider, context, plan)
        return ChatResponse(response=answer, sources=sources, lookup_status=lookup_status, **plan.model_dump())
