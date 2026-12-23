# Emora Studio

An experimental emotional intelligence workspace with a modular Python engine and a Next.js conversation studio.

The product aims for credit-free access and context-aware explanations. See [Product principles](PRODUCT_PRINCIPLES.md) for the intended experience and infrastructure considerations.

## What works

- Contextual chat with validated, tentative emotional interpretations and response strategies.
- A responsive studio with session-only conversations, interpretation views and privacy controls.
- A provider adapter, initial safety assessment and synthetic backend tests.
- A shared-password gate for hosted previews. Individual accounts and persistent memory are planned.

Emotional interpretations are fallible. Confidence values are uncalibrated model estimates. This system does not diagnose or provide professional mental health care.

## Run locally

Install Python 3.11+ and Node.js 22.13+. From the repository root, in PowerShell:

    python -m venv .venv
    .\.venv\Scripts\Activate.ps1
    python -m pip install -e "./backend[dev]"
    Copy-Item backend/.env.example backend/.env
    python -m uvicorn app.main:app --app-dir backend --reload

Set EI_API_KEY and EI_MODEL in backend/.env first. Use a model that supports strict JSON schema responses through the chat completions API. A trusted OpenAI-compatible endpoint can be set with EI_BASE_URL.

In a second terminal:

    Set-Location frontend
    corepack enable
    pnpm install --frozen-lockfile
    pnpm dev

Open http://localhost:3000. Local development permits access without a password unless STUDIO_ACCESS_PASSWORD is set. The browser calls the Next.js server, which forwards requests to the backend at http://127.0.0.1:8000.

## GitHub and Vercel

Create your GitHub repository yourself, then push this folder to it. No remote or deployment has been created by this project.

Create two Vercel projects from the same GitHub repository using the root directories below. This uses Vercel's monorepo support.

1. Backend project — root directory `backend`, framework FastAPI. Set EI_API_KEY, EI_MODEL and EI_BACKEND_ACCESS_KEY in the project environment. Use a long random value for the access key. Deploy and copy the backend URL.
2. Frontend project — root directory `frontend`, framework Next.js. Set BACKEND_URL to the backend URL, BACKEND_ACCESS_KEY to the same random key, STUDIO_ACCESS_PASSWORD to a strong shared password and STUDIO_SESSION_SECRET to a separate long random value. Deploy.
3. Configure environment variables for each intended environment. Preview deployments need their own values and backend URL. Restrict access and configure rate limits in Vercel before sharing. The shared password is suitable for a small controlled preview and does not provide individual account isolation.

The backend refuses chat requests without a matching key on Vercel. The frontend requires its access settings in production. Messages are sent to the configured model provider. Review provider retention and consent requirements before inviting users.

See [Vercel monorepos](https://vercel.com/docs/monorepos) and [FastAPI deployment](https://vercel.com/docs/frameworks/backend/fastapi).

## Verify

    python -m pytest backend/tests
    Set-Location frontend
    pnpm typecheck
    pnpm build

Tests use a fake provider. A live model call requires credentials and may incur costs. See [ARCHITECTURE.md](ARCHITECTURE.md), [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) and [API_SPECIFICATION.md](API_SPECIFICATION.md) for scope and open risks.
