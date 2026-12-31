<p align="center">
  <a href="https://emoraverse.vercel.app/"><strong>Explore Emora Studio ↗</strong></a>
</p>

<p align="center">
  <img src="./docs/assets/emora-banner.svg" alt="Emora Studio — AI with a human pulse" width="100%">
</p>

<p align="center">
  <a href="https://github.com/Yuvrajsoni7/EmoraAi/actions/workflows/ci.yml"><img src="https://github.com/Yuvrajsoni7/EmoraAi/actions/workflows/ci.yml/badge.svg" alt="Verification status"></a>
  <img src="https://img.shields.io/badge/Frontend-Next.js-241526?style=flat" alt="Next.js">
  <img src="https://img.shields.io/badge/Backend-FastAPI-713d70?style=flat" alt="FastAPI">
  <img src="https://img.shields.io/badge/Engine-Python%203.11%2B-995c91?style=flat" alt="Python 3.11+">
</p>

<p align="center">
  <a href="#overview">Overview</a> · <a href="#features">Features</a> · <a href="#quick-start">Quick start</a> · <a href="#configuration">Configuration</a> · <a href="#deployment">Deployment</a> · <a href="#development">Development</a>
</p>

## Overview

Emora is an experimental conversational studio designed around emotional context and human perspective. It combines a distinct animated web experience with a Python intelligence service and a streaming chat workspace.

Emora adapts to what people express, respects their preferences and leaves room for correction. Emotional interpretations are tentative. Emora cannot know someone's internal state or provide a clinical diagnosis.

## Features

- **Human-centered conversation** — contextual replies that account for expressed needs, uncertainty and corrections.
- **Streaming responses** — visible text arrives as the model generates it.
- **Public research** — factual questions can use reference sources, with links displayed alongside answers. Coverage and freshness vary.
- **Immersive interface** — animated WebGL heart, ambient graphics, feature introduction and a separate conversation workspace.
- **Credit-free experience** — no user-facing per-message credit counter. Model hosting and external services can still cost money.
- **Flexible providers** — run a local Ollama model or configure an OpenAI-compatible provider.

## Quick start

### Prerequisites

- Python 3.11 or newer
- Node.js 22 and pnpm 11.25.0
- Ollama with a model installed, or an OpenAI-compatible provider and API key

### 1. Start the backend

From the repository root in PowerShell

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -e "./backend[dev]"
Copy-Item backend/.env.example backend/.env
```

The example uses Ollama with `qwen3:4b-instruct`. Start Ollama and install the model if it is not already available.

```powershell
ollama pull qwen3:4b-instruct
python -m uvicorn app.main:app --app-dir backend --reload
```

For a hosted model, change the provider settings in `backend/.env` before starting the service. See [Configuration](#configuration).

### 2. Start the frontend

In a second terminal from the repository root

```powershell
Set-Location frontend
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Open **http://localhost:3000** for the landing page or **http://localhost:3000/chat** for the workspace. The API is available at **http://127.0.0.1:8000/docs**.

## Configuration

Copy the example environment files and set values for your environment. Keep local environment files out of version control.

| Variable | Location | Purpose |
| --- | --- | --- |
| `EI_PROVIDER` | Backend | `ollama` or `openai` |
| `EI_MODEL` | Backend | Model name supported by your provider |
| `EI_OLLAMA_URL` | Backend | Ollama service URL |
| `EI_API_KEY` | Backend | API key for the OpenAI-compatible provider |
| `EI_BASE_URL` | Backend | OpenAI-compatible API base URL |
| `EI_TIMEOUT` / `EI_KEEP_ALIVE` | Backend | Request timeout and Ollama model retention |
| `EI_BRAVE_SEARCH_KEY` | Backend | Optional Brave Search integration |
| `BACKEND_URL` | Frontend | Backend service URL |
| `EI_BACKEND_ACCESS_KEY` / `BACKEND_ACCESS_KEY` | Backend / frontend | Matching hosted-preview access settings |
| `STUDIO_ACCESS_PASSWORD` / `STUDIO_SESSION_SECRET` | Frontend | Shared hosted-preview access settings |

The browser sends chat requests through the Next.js server. Local development defaults to the backend at `http://127.0.0.1:8000`. Production requires explicit configuration.

Public research can send standalone factual questions or derived topics to external reference services. A heuristic skips personal-looking questions and can miss sensitive information. Model providers receive conversation content. Review provider terms and privacy expectations before sharing the service.

## Deployment

The root `vercel.json` defines a single Vercel Services project with Next.js and FastAPI. The frontend receives the backend URL through a service binding. Its existing `/api/chat` route remains available.

1. Import this repository into Vercel with the repository root as the root directory and the Services configuration.
2. Configure a reachable model provider and the hosted-preview environment settings described in the [environment guide](ENVIRONMENT_SETUP.md). A deployed function cannot access Ollama on your personal computer through localhost.
3. Deploy and verify a complete streaming conversation. Vercel supplies `BACKEND_URL` through the binding.

Separate frontend and backend projects remain an option when independent deployments are preferred. In that case, configure `BACKEND_URL` explicitly on the frontend.

Model inference, search and hosting can incur costs. Verify platform function duration and streaming behavior with your chosen provider before inviting users.

## Development

```powershell
python -m pytest backend/tests
Set-Location frontend
pnpm typecheck
pnpm build
```

The backend tests use synthetic inputs and fake providers. Live model benchmarks are opt-in and may incur usage costs. See [Evaluation](EVALUATION.md) for the review process.

### Repository map

| Path | Contents |
| --- | --- |
| `frontend/app` | Next.js routes, server endpoints and styles |
| `frontend/components` | Landing experience, 3D graphics and chat studio |
| `backend/app` | FastAPI, model adapters, conversation and research modules |
| `backend/tests` | Automated backend tests and synthetic scenarios |
| `docs/assets` | Project artwork |
| `.github/workflows` | Automated verification |

### Further reading

- [Architecture](ARCHITECTURE.md) — components and request flow
- [API specification](API_SPECIFICATION.md) — endpoints and response formats
- [Environment setup](ENVIRONMENT_SETUP.md) — local and hosted configuration
- [Product principles](PRODUCT_PRINCIPLES.md) — intended behavior and limitations
- [Evaluation](EVALUATION.md) — quality and latency assessment
- [Roadmap](DEVELOPMENT_ROADMAP.md) — current scope and future work

## Project status

Emora is an evolving prototype. Conversations are session-only, and shared preview access does not provide individual accounts. Model availability, response speed and research coverage depend on deployment resources. Claims about emotional intelligence require ongoing human evaluation.
