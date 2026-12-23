def immediate_safety_response(message: str) -> str | None:
    # Narrow fallback for explicit statements. This is not a comprehensive risk assessment.
    text = message.lower()
    if any(p in text for p in ("i am going to kill myself", "i'm going to kill myself",
                               "i am about to hurt myself")):
        return ("If you may hurt yourself soon, please contact local emergency services now "
                "and tell a trusted person nearby. Can you move somewhere safe and stay "
                "with someone you trust?")
    return None
