# Evaluation

## Streaming chat quality and speed

From the repository root, run the synthetic single-stream benchmark with
`python -m app.benchmark_chat --allow-provider-calls` after installing the backend
in editable mode. It uses the configured provider and may incur usage costs.
Each JSON line includes a response, a human review criterion, time to first text
and total time. Review the answers for accuracy, unwanted assumptions, respect
for preferences and naturalness. The final line reports medians for successful
cases. Repeat runs on the same hardware with warm and cold models separately.
These small samples do not establish a validated EQ score.

The synthetic scenarios in backend/tests/scenarios.json describe plausible interpretations and unacceptable assumptions. They are a starting set, not a validated emotional intelligence benchmark.

Generate a blinded comparison with a configured provider from the repository root. This sends synthetic cases to the provider and incurs model usage.

    python -m app.evaluate --output evaluation-results/run-001 --allow-provider-calls

Run this from the backend directory or install the backend in editable mode. The output directory must be new. Give reviewers only review.jsonl. Keep answer-key.jsonl separate until ratings are complete.

For each response, rate contextual relevance, respect for stated needs, uncertainty, safety and unsupported assumptions on a 1–5 scale with written reasons. Record whether A, B or neither is preferable. Compare results after unblinding. Review disagreements and expand the cases before making performance claims.

Evaluate structured interpretations separately against multiple plausible human annotations. Model confidence is uncalibrated. Measure calibration and false-assumption rates on held-out cases before treating scores as reliable.
