# API specification

## Implemented
GET /health returns service status without contacting a model.

POST /api/chat accepts JSON with a nonempty message and optional history of user/assistant messages. History is limited to 20 messages. Optional feedback contains up to 10 objects with response and rating fields. The response contains response, analysis, decision and safety. Analysis includes primary_emotion, secondary_emotions, intensity, confidence, ambiguity, evidence, possible_interpretations and clarification_needed. Decision includes strategy and rationale, a short user-readable explanation. Safety contains a risk category and brief basis.

Validation errors return 422. Provider failures or invalid structured outputs return 503 without provider secrets. Interactive schemas are available at /docs.

The response also includes perspective with expressed_view, tentative_interpretations, uncertainty and explanation_mode. Modes are direct, step_by_step, examples, compare_views and explore. Interpretations are provisional and may be incorrect.

An optional public_topic field requests public research. It must contain only a public search topic. The response includes sources with title, url, publisher, excerpt and published, plus lookup_status with not_requested, complete, partial or unavailable. A complete search may return no matches.

## Planned
Authentication, conversation persistence, memory, feedback, insights and settings endpoints follow the master specification once ownership and storage are implemented. They are currently unavailable.
