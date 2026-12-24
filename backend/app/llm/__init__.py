"""Satu pintu untuk mendapatkan provider LLM."""
from functools import lru_cache

from app.core.config import settings
from app.llm.base import LLMProvider

GROQ_URL = "https://api.groq.com/openai/v1"
OPENROUTER_URL = "https://openrouter.ai/api/v1"


def build_providers() -> list[LLMProvider]:
    """Urutan cadangan: Gemini, Groq, OpenRouter. Yang tanpa API key dilewati."""
    providers: list[LLMProvider] = []
    if settings.GEMINI_API_KEY:
        from app.llm.gemini import GeminiProvider

        # Tanpa cadangan, memutus Gemini lebih cepat hanya menghasilkan error.
        has_backup = bool(settings.GROQ_API_KEY or settings.OPENROUTER_API_KEY)
        providers.append(GeminiProvider(
            settings.GEMINI_API_KEY, settings.GEMINI_MODEL,
            timeout_seconds=settings.GEMINI_TIMEOUT_SECONDS if has_backup else 120,
        ))
    if settings.GROQ_API_KEY or settings.OPENROUTER_API_KEY:
        from app.llm.openai_compat import OpenAICompatProvider

        if settings.GROQ_API_KEY:
            providers.append(OpenAICompatProvider(
                "Groq", GROQ_URL, settings.GROQ_API_KEY, settings.GROQ_MODEL,
                transcribe_model=settings.GROQ_TRANSCRIBE_MODEL,
            ))
        if settings.OPENROUTER_API_KEY:
            providers.append(OpenAICompatProvider(
                "OpenRouter", OPENROUTER_URL, settings.OPENROUTER_API_KEY, settings.OPENROUTER_MODEL
            ))
    return providers


@lru_cache
def _provider() -> LLMProvider:
    from app.llm.fallback import FallbackProvider

    return FallbackProvider(build_providers())


def get_llm() -> LLMProvider | None:
    """None berarti mode demo (tidak ada API key sama sekali)."""
    return None if settings.demo_mode else _provider()
