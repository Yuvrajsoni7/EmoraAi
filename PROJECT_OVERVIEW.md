# Project overview

Emora Studio is an experimental conversational application focused on human perspective, emotional context and useful explanations.

## Current experience

The Next.js application opens with an animated landing page, a feature introduction and a transition into the chat workspace. The workspace streams responses and keeps conversations in the current browser session.

The FastAPI service supports Ollama and OpenAI-compatible providers. The streaming path uses a context-aware prompt, explicit preference guidance and optional public research. A separate structured endpoint returns validated interpretations and response decisions.

## Boundaries

Emora cannot directly observe feelings or diagnose conditions. Interpretations are tentative. Public sources may be incomplete or outdated. No model training takes place during chat.

## Success criteria

Evaluate helpfulness, fidelity to the user's words, responsiveness to corrections, unsupported assumptions and latency using synthetic cases and human review. See [Evaluation](EVALUATION.md).
