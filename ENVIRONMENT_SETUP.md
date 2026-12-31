# Environment setup

## Local development

Install Python 3.11+, Node.js 22 and pnpm 11.25.0. For local inference, install Ollama and start its service.

From the repository root in PowerShell

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -e "./backend[dev]"
Copy-Item backend/.env.example backend/.env
ollama pull qwen3:4b-instruct
python -m uvicorn app.main:app --app-dir backend --reload
```

In a second terminal

```powershell
Set-Location frontend
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3000. The API documentation is at http://127.0.0.1:8000/docs. Local development opens the workspace without a shared password unless one is configured.

## Model providers

The example backend configuration uses Ollama. Set `EI_MODEL` to an installed model and `EI_OLLAMA_URL` to the Ollama service address. Model loading and hardware affect latency.

For an OpenAI-compatible service, set `EI_PROVIDER=openai`, `EI_MODEL`, `EI_API_KEY` and `EI_BASE_URL` in `backend/.env`. The structured endpoint requires provider support for JSON schema responses. Streaming requires a compatible chat completions stream.

Optional `EI_BRAVE_SEARCH_KEY` enables additional public search coverage. Public research and model inference can incur provider costs. Standalone factual questions may be sent to research services. Conversation content is sent to the configured model.

## Hosted preview

Import the repository root as one Vercel Services project. The root `vercel.json` defines the Next.js frontend and FastAPI backend. The frontend's service binding supplies `BACKEND_URL` at runtime. Public requests go to Next.js, including its chat endpoint.

For independent deployments, create separate projects with roots `backend` and `frontend`, and set `BACKEND_URL` on the frontend to the deployed backend URL.

Configure the backend with a reachable model service. Ollama on your own computer is not reachable through a deployed function's localhost. Set the provider variables for your chosen service.

For the hosted preview, configure `EI_BACKEND_ACCESS_KEY` on the backend and the matching `BACKEND_ACCESS_KEY` on the frontend. Set `STUDIO_ACCESS_PASSWORD` and `STUDIO_SESSION_SECRET` on the frontend. In a single Services project, these variables are project environment settings and the binding supplies `BACKEND_URL`.

Use the environment settings for the intended deployment environment. Verify the landing page, workspace access and a complete streaming response after deployment. Shared preview access does not provide individual accounts. Confirm provider terms, privacy expectations, function duration and costs before inviting users.

## Verification

```powershell
python -m pytest backend/tests
Set-Location frontend
pnpm typecheck
pnpm build
```

Tests use synthetic data and fake providers. Live benchmarks require a configured model and may incur costs.
