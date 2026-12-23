# Architecture

## Decisions
- Start with one FastAPI process and independent Python modules. Keep the engine free of HTTP and frontend dependencies.
- Use an interchangeable asynchronous provider. The initial adapter uses the OpenAI chat completions HTTP API, with credentials exclusively on the server.
- Analyze and plan in one structured model call, then generate a response in a second call. Validate all model output. Treat inferred emotions as tentative.
- Use request-scoped conversation history initially. The client supplies bounded context; it is untrusted and has no authenticated ownership guarantees. Do not persist it.
- Introduce PostgreSQL and pgvector with migrations when persistent, authenticated memory is implemented. Avoid storing sensitive inferences by default.
- Session feedback informs subsequent responses. Add persistent reflection and user-approved preference updates after the core pipeline is verified. No autonomous training.

## Flow
Input validation → safety screening → perception and perspective planning → strategy selection → generation. The structured plan includes the expressed viewpoint, tentative interpretations, uncertainty and explanation style. The API returns a response and a concise structured interpretation and decision. The engine never requests or exposes private reasoning traces.

## Risks and open decisions
- Emotional labels are hypotheses; model confidence is uncalibrated. Evaluate with multiple human annotations.
- Keyword safety screening is incomplete. A production safety assessment requires broader evaluation and escalation design.
- Model calls transmit conversation content to the configured provider. Obtain informed consent and disclose this before production use.
- Choose an authentication provider, retention policy, deployment region and encryption controls before enabling accounts.
- Provider availability and cost affect latency. Streaming and post-response jobs are deferred.
- Demonstrating improvement over a generic prompt requires a controlled comparison, not architecture alone.

## Public research
An optional public topic queries Wikipedia, Crossref and GDELT in parallel. Only the supplied topic is sent to these services. Retrieved excerpts, scholarly titles and news headlines are passed to the model as untrusted context and returned with links. News and scholarly records contain titles only. Failures are reported with partial or unavailable status.

This retrieval path does not train or update model weights. Coverage is limited to the selected sources and may be incomplete or biased. Search results require verification. Production deployment needs source terms, attribution, freshness, privacy and capacity review.
