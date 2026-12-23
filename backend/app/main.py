from secrets import compare_digest
import os

from fastapi import Depends, FastAPI, Header, HTTPException

from .config import Settings
from .intelligence import IntelligenceEngine
from .provider import create_provider, ProviderError
from .schemas import ChatRequest, ChatResponse

app = FastAPI(title="Emotional Intelligence API", version="0.1.0")


def get_engine() -> IntelligenceEngine:
    settings = Settings()
    return IntelligenceEngine(create_provider(settings))


def require_backend_access(x_backend_key: str = Header(default="")) -> None:
    key = Settings().backend_access_key.get_secret_value()
    if not key:
        if os.environ.get("VERCEL"):
            raise HTTPException(status_code=503, detail="Backend access is not configured")
        return
    if not compare_digest(x_backend_key.encode(), key.encode()):
        raise HTTPException(status_code=401, detail="Access required")


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/chat", response_model=ChatResponse, dependencies=[Depends(require_backend_access)])
async def chat(request: ChatRequest, engine: IntelligenceEngine = Depends(get_engine)) -> ChatResponse:
    try:
        return await engine.respond(request)
    except ProviderError as exc:
        raise HTTPException(status_code=503, detail="Model service unavailable") from exc
