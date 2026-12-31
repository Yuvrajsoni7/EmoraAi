from app.emotional_context import explicit_guidance
from app.schemas import ChatRequest
from app.streaming import stream_reply


def test_explicit_requests_get_guidance_without_assigning_emotions():
    assert "space to talk" in explicit_guidance("Just listen. I had a rough day.")
    assert "concrete next steps" in explicit_guidance("What should I do? My friend stopped replying.")
    assert "fewest useful sentences" in explicit_guidance("Keep it short. Explain photosynthesis.")


def test_quoted_or_ambiguous_text_is_not_treated_as_a_preference():
    assert explicit_guidance('He said "Just listen" yesterday.') == ""
    assert explicit_guidance("I wonder why my friend never listens.") == ""
    assert explicit_guidance("What is emotional intelligence?") == ""


def test_latest_explicit_preference_wins():
    guidance = explicit_guidance("Just listen. What should I do? Keep it short.")
    assert "concrete next steps" in guidance
    assert "space to talk" not in guidance
    assert "fewest useful sentences" in guidance


def test_corrections_and_hinglish_requests():
    assert "Accept the correction" in explicit_guidance("No, I'm annoyed, not sad.")
    assert "space to talk" in explicit_guidance("Bas suno. Aaj din kharab tha.")


def test_private_information_roles_are_preserved():
    assert "Do not reverse the roles" in explicit_guidance(
        "What should I do? My friend shared something private that I told them.")


async def test_emotional_guidance_uses_one_streaming_call():
    class Provider:
        calls = 0

        async def stream(self, messages):
            self.calls += 1
            assert "space to talk" in messages[0]["content"]
            yield "That sounds difficult."

    provider = Provider()
    events = [line async for line in stream_reply(provider, ChatRequest(message="Just listen. I feel alone."))]
    assert provider.calls == 1
    assert '"done"' in events[-1]
