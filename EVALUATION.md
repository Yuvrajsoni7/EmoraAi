# Evaluation

The synthetic scenarios in backend/tests/scenarios.json describe plausible interpretations and unacceptable assumptions. They are a starting set, not a validated emotional intelligence benchmark.

Generate a blinded comparison with a configured provider from the repository root. This sends synthetic cases to the provider and incurs model usage.

    python -m app.evaluate --output evaluation-results/run-001 --allow-provider-calls

Run this from the backend directory or install the backend in editable mode. The output directory must be new. Give reviewers only review.jsonl. Keep answer-key.jsonl separate until ratings are complete.

For each response, rate contextual relevance, respect for stated needs, uncertainty, safety and unsupported assumptions on a 1–5 scale with written reasons. Record whether A, B or neither is preferable. Compare results after unblinding. Review disagreements and expand the cases before making performance claims.

Evaluate structured interpretations separately against multiple plausible human annotations. Model confidence is uncalibrated. Measure calibration and false-assumption rates on held-out cases before treating scores as reliable.
