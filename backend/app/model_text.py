class AnswerFilter:
    """Remove model thinking tags even when delimiters span streamed chunks."""

    def __init__(self):
        self.pending = ""
        self.thinking = False

    def feed(self, text: str, final: bool = False) -> str:
        self.pending += text
        output = []
        while self.pending:
            tag = "</think>" if self.thinking else "<think>"
            index = self.pending.lower().find(tag)
            if index >= 0:
                if not self.thinking:
                    output.append(self.pending[:index])
                self.pending = self.pending[index + len(tag):]
                self.thinking = not self.thinking
                continue
            # Retain a possible partial delimiter for the next chunk.
            keep = 0
            if not final:
                for length in range(1, min(len(tag), len(self.pending) + 1)):
                    if self.pending[-length:].lower() == tag[:length]:
                        keep = length
            end = len(self.pending) - keep
            if not self.thinking:
                output.append(self.pending[:end])
            self.pending = self.pending[end:]
            break
        return "".join(output)
