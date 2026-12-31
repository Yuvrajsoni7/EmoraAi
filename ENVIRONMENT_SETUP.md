# Environment setup

Install Python 3.11 or newer. From the repository root, create a virtual environment and install the backend.

    python -m venv .venv
    .\.venv\Scripts\Activate.ps1
    python -m pip install -e "./backend[dev]"
    Copy-Item backend/.env.example backend/.env

Set EI_API_KEY and EI_MODEL in backend/.env to values supported by your OpenAI-compatible provider. Configure EI_BASE_URL only for a trusted endpoint. Never commit the environment file. The server reads it from the backend directory.

## Local model with Ollama
Install Ollama and download the default model with `ollama pull qwen3:4b-instruct`. Set EI_PROVIDER=ollama and EI_MODEL=qwen3:4b-instruct in backend/.env. The default Ollama address is http://127.0.0.1:11434. Start Ollama before the backend. Local inference uses your computer's memory and processing power. The backend requests a background warm-up on startup and keeps the model loaded for EI_KEEP_ALIVE, which defaults to 2h.

For Windows, install Ollama from https://ollama.com/download/windows, then open a new PowerShell window and run:

    ollama pull qwen3:4b-instruct

Chat generates every reply with the model, including greetings, and filters tagged thinking text. Cold starts and longer prompts can take longer. To use the distilled DeepSeek model, pull deepseek-r1:1.5b and set EI_MODEL accordingly. Compare local models with `python backend/compare_models.py qwen3:4b-instruct deepseek-r1:1.5b`. Full DeepSeek R1 and V3 weights require substantially more hardware. Local reference clones under vendor/deepseek are excluded from Git.

Keep Ollama running. Restart the backend after editing environment settings. Local models require disk space and memory and have no per-request API credits.

    python -m uvicorn app.main:app --app-dir backend --reload
    python -m pytest backend/tests

Tests use a local fake provider and require no credentials. Live chat requires a valid provider key and may incur costs. Open http://127.0.0.1:8000/docs for the API. This milestone is a local development service.
