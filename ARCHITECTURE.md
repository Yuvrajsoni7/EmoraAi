# Architecture

## Components

- **Web** — Next.js renders the landing experience and chat workspace. Its server route forwards chat requests to the backend and streams NDJSON events to the browser.
- **API** — FastAPI validates requests and exposes health, streaming chat and structured chat endpoints.
- **Providers** — An interchangeable adapter supports Ollama and OpenAI-compatible chat completions.
- **Research** — Standalone factual questions can trigger public reference retrieval. Retrieved material is passed to the model and source links are returned to the interface.

## Request flow

1. The workspace sends the message, bounded conversation history and recent explicit feedback to the Next.js chat route.
2. The backend checks for relevant public research and explicit conversational preferences.
3. The provider streams generated text. The service emits delta events followed by source metadata or an error event.
4. The workspace renders the reply incrementally and displays source links separately.

The structured chat endpoint uses a separate perception and planning pipeline before generating a response. Its interpretation fields are hypotheses and confidence scores are uncalibrated.

## State and limitations

Conversation state is held in the workspace's client state. There is no persistent account history or autonomous training. Provider latency, model size and research requests affect response time. Model and research services may receive request content as described in [Environment setup](ENVIRONMENT_SETUP.md).
