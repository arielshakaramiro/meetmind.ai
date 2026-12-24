"""Satu pintu untuk mendapatkan provider LLM."""
from functools import lru_cache

from app.core.config import settings
from app.llm.base import LLMProvider


@lru_cache
def _gemini() -> LLMProvider:
    from app.llm.gemini import GeminiProvider

    return GeminiProvider(settings.GEMINI_API_KEY, settings.GEMINI_MODEL)


def get_llm() -> LLMProvider | None:
    """None berarti mode demo (GEMINI_API_KEY kosong)."""
    return None if settings.demo_mode else _gemini()
