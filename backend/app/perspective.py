"""Instructions for interpreting a user's expressed perspective."""


def perspective_guidance() -> str:
    return (
        "Identify the user's explicitly expressed viewpoint, goal or question. "
        "Keep expressed_view grounded in their words. If no viewpoint is expressed, "
        "say so. List only plausible tentative interpretations when useful, and describe "
        "what remains uncertain. Never infer private traits, hidden beliefs or diagnoses. "
        "Choose an explanation mode that respects the user's stated preference. "
        "Consider alternative viewpoints fairly when relevant, and distinguish factual "
        "claims from opinions. Accept corrections in the conversation."
    )
