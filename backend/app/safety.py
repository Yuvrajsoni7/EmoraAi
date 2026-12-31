def has_immediate_safety_cue(message: str) -> bool:
    # A narrow cue for additional model guidance, not a risk assessment.
    text = message.lower()
    return any(p in text for p in ("i am going to kill myself", "i'm going to kill myself",
                                    "i am about to hurt myself"))
