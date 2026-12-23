# Development roadmap

1. Foundation: inspect repository, document scope, contracts and risks. Complete when documentation agrees with the implementation plan.
2. Intelligence MVP: provider adapter, validated perception and plan, strategy selection, safety screening, chat API and synthetic tests. Verify offline with a test provider and separately with a configured live model.
3. Persistence: choose authentication and consent policy, add PostgreSQL/pgvector migrations, ownership checks, explicit memory approval and deletion. Test tenant isolation.
4. Reflection: record rubric evaluations and explicit feedback, offer user-approved preference changes, evaluate against baseline.
5. Web application: Next.js, TypeScript, Tailwind and accessible components. Implement authentication, chat, history, memory controls, insights and settings. Add browser tests and SSE streaming.
6. Research: evaluate uncertainty calibration, false assumptions and response appropriateness with human review. Explore multimodal inputs only after validation.
7. Platform: versioned developer API and deployment with monitoring, quotas and privacy controls.
