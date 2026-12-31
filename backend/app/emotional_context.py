"""Low-cost guidance for explicit conversational preferences."""
import re


# Match direct requests at sentence boundaries. These cues guide generation and
# never select a canned reply or assign an emotion to the user.
_REQUESTS = (
    (re.compile(r"(?:^|[.!?]\s+)(?:please\s+)?(?:just listen|listen to me|let me vent|"
                r"i (?:just )?need (?:someone to listen|to vent)|"
                r"i (?:don['’]?t|do not) (?:want|need) (?:advice|solutions)|"
                r"i just want to talk|(?:bas|sirf) suno|mujhe advice nahi chahiye)\b", re.I),
     "The user explicitly wants space to talk. Acknowledge the specific experience "
     "briefly. Do not give advice or ask a follow-up question unless immediate safety requires it."),
    (re.compile(r"(?:^|[.!?]\s+)(?:please\s+)?(?:be brief|keep it short|"
                r"short answer|in (?:one|a few) sentences)\b", re.I),
     "The user requested brevity. Answer in the fewest useful sentences."),
    (re.compile(r"(?:^|[.!?]\s+)(?:please\s+)?(?:help me (?:make a plan|figure out|"
                r"decide|take the next step)|give me (?:advice|practical steps)|"
                r"what should i do|kya kar[uoo]+)\b", re.I),
     "The user explicitly requested practical help. Offer one or two concrete next steps "
     "grounded in their situation and preserve their choice."),
)

_CORRECTION = re.compile(
    r"(?:^|[.!?]\s+)(?:no[, ]+i (?:am|meant|said)|no[, ]+i['’]m|actually[, ]+i meant|"
    r"that['’]s not what i meant|you misunderstood me)\b", re.I)
_CONFIDENCE = re.compile(
    r"\b(?:shared|passed on|told someone)\s+(?:something private|a secret|private information)"
    r"\s+(?:that|which)\s+i\s+(?:told|shared with)\s+(?:them|him|her)\b", re.I)


def explicit_guidance(message: str) -> str:
    # Skip quoted examples, long pasted passages and multi-paragraph material.
    if len(message) > 500 or '"' in message or "`" in message or "\n" in message:
        return ""
    matches = [(i, match.start(), guidance) for i, (pattern, guidance) in enumerate(_REQUESTS)
               if (match := pattern.search(message.strip()))]
    # Listening and advice are alternative preferences. The latest explicit
    # request wins, while brevity can apply alongside either.
    preference = [m for m in matches if m[0] != 1]
    chosen = [m[2] for m in matches if m[0] == 1]
    if preference:
        chosen.append(max(preference, key=lambda m: m[1])[2])
    if _CORRECTION.search(message.strip()):
        chosen.append("The user is correcting an interpretation. Accept the correction "
                      "and use their clarified meaning in this reply.")
    if _CONFIDENCE.search(message):
        chosen.append("The user originally shared private information with the other person, "
                      "who then passed it on. Do not reverse the roles or assume the recipient.")
    return " ".join(chosen)
