# API specification

The FastAPI interactive documentation is available at `/docs` when the service is running.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | Service status without a model call |
| POST | `/api/chat/stream` | Streaming NDJSON chat |
| POST | `/api/chat` | Structured, non-streaming response |

## Request

Both chat endpoints accept a JSON object with a required `message` and optional `history`, `feedback` and `public_topic`.

```json
{
  "message": "Can you explain how a rainbow forms?",
  "history": [],
  "feedback": []
}
```

History contains up to 20 objects with a user or assistant role and content. Feedback contains up to 10 response and rating objects. Ratings are `helpful` or `not_helpful`. Messages and turn content are limited to 8,000 characters. An explicit public topic should contain only a public search topic.

## Streaming response

Each line is a JSON object. A `delta` event carries text. A `done` event carries sources and lookup status. An `error` event carries a user-facing detail when generation fails. Clients should handle an interrupted stream.

## Structured response

The non-streaming endpoint returns `response`, `analysis`, `perspective`, `decision`, `safety`, `sources` and `lookup_status`. Interpretations are provisional. See the interactive schema for field constraints.

Validation errors return 422. Provider errors on the non-streaming endpoint return 503. Hosted preview requests require the configured access setting.
