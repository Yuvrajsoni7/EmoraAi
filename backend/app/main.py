from secrets import compare_digest
import os
import asyncio
from contextlib import asynccontextmanager

import httpx

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.responses import StreamingResponse

from .config import Settings
from .intelligence import IntelligenceEngine
from .provider import create_provider, ProviderError
from .schemas import ChatRequest, ChatResponse
from .streaming import stream_reply

async def warm_local_model():
    settings = Settings()
    if settings.provider != "ollama" or not settings.model:
        return
    try:
        async with httpx.AsyncClient(timeout=300, trust_env=False) as client:
            response = await client.post(settings.ollama_url.rstrip("/") + "/api/generate",
                json={"model": settings.model, "keep_alive": settings.keep_alive, "stream": False})
            response.raise_for_status()
    except httpx.HTTPError:
        # Chat can still retry normally if the local service starts later.
        pass


@asynccontextmanager
async def lifespan(app: FastAPI):
    warmup = asyncio.create_task(warm_local_model()) if os.environ.get("PYTEST_CURRENT_TEST") is None else None
    yield
    if warmup and not warmup.done():
        warmup.cancel()


app = FastAPI(title="Emotional Intelligence API", version="0.1.0", lifespan=lifespan)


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


@app.post("/api/chat/stream", dependencies=[Depends(require_backend_access)])
async def chat_stream(request: ChatRequest):
    return StreamingResponse(stream_reply(create_provider(Settings()), request),
                             media_type="application/x-ndjson",
                             headers={"Cache-Control": "no-cache"})
