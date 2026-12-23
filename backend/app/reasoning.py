from .schemas import Plan, Strategy


def select_strategy(plan: Plan, message: str) -> Strategy:
    # Explicit communication requests take precedence over inferred needs.
    text = message.lower()
    if any(p in text for p in ("no advice", "don't give me advice", "just listen", "just want to talk")):
        return "listening"
    return plan.decision.strategy
