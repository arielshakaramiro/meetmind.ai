"""Coba provider berikutnya bila yang sebelumnya gagal."""
from typing import AsyncIterator

from app.core.i18n import tr
from app.llm.base import LLMError, LLMProvider, T


def _final_error(errors: list[LLMError]) -> LLMError:
    if all(e.quota for e in errors):
        return LLMError(tr("All AI services are out of quota. Try again later.",
                           "Kuota semua layanan AI habis. Coba lagi nanti."), quota=True)
    return next(e for e in reversed(errors) if not e.quota)


class FallbackProvider:
    def __init__(self, providers: list[LLMProvider]):
        self.providers = providers

    def _first_success(self, providers: list[LLMProvider], call):
        errors: list[LLMError] = []
        for provider in providers:
            try:
                return call(provider)
            except LLMError as exc:
                errors.append(exc)
        raise _final_error(errors)

    def generate_structured(self, prompt: str, schema: type[T], *, system: str) -> T:
        return self._first_success(
            self.providers, lambda p: p.generate_structured(prompt, schema, system=system)
        )

    def transcribe(self, audio: bytes, mime_type: str, instruction: str) -> str:
        capable = [p for p in self.providers if getattr(p, "can_transcribe", True)]
        if not capable:
            raise LLMError(tr("Audio transcription needs GEMINI_API_KEY or GROQ_API_KEY.",
                              "Transkrip audio butuh GEMINI_API_KEY atau GROQ_API_KEY."))
        return self._first_success(capable, lambda p: p.transcribe(audio, mime_type, instruction))

    async def stream(self, prompt: str, *, system: str) -> AsyncIterator[str]:
        errors: list[LLMError] = []
        for provider in self.providers:
            started = False
            try:
                async for chunk in provider.stream(prompt, system=system):
                    started = True
                    yield chunk
                return
            except LLMError as exc:
                if started:  # jangan menggabung jawaban dari dua model
                    raise
                errors.append(exc)
        raise _final_error(errors)
