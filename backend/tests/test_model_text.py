from app.model_text import AnswerFilter


def test_removes_thinking_across_chunks():
    filter = AnswerFilter()
    result = "".join(filter.feed(part) for part in ["<thi", "nk>private", " text</thi", "nk>Hello", " there"])
    assert result + filter.feed("", final=True) == "Hello there"


def test_preserves_ordinary_text_and_angle_brackets():
    filter = AnswerFilter()
    assert filter.feed("a < b") + filter.feed("", final=True) == "a < b"
