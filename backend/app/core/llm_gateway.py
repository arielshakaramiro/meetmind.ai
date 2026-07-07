"""
LLM Gateway. Satu-satunya pintu masuk AI untuk semua service.
Menyediakan interface `generate()`, `generate_json()`, dan `stream()`.
"""
import logging
from typing import AsyncGenerator

from app.providers.base import LLMProvider
from app.providers.gemini_provider import GeminiProvider

logger = logging.getLogger(__name__)

# Inisiasi
gemini = GeminiProvider()


def _resolve_provider_and_model() -> tuple[LLMProvider, str | None]:
    """
    Logika routing utama.
    Return (ProviderInstance, ModelName)
    """
    # Untuk MeetMind.AI kita default menggunakan Gemini Cloud Provider
    return gemini, None


def generate(prompt: str, *, agent: str | None = None, system: str | None = None,
             temperature: float = 0.4, force_cloud: bool = False) -> str:
    provider, model = _resolve_provider_and_model()
    return provider.generate(prompt, model=model, system=system, temperature=temperature)


def generate_json(prompt: str, *, agent: str | None = None, system: str | None = None,
                  force_cloud: bool = False) -> dict:
    provider, model = _resolve_provider_and_model()
    try:
        return provider.generate_json(prompt, model=model, system=system)
    except Exception as e:
        logger.error(f"Generate JSON gagal untuk {agent}: {e}")
        raise e


async def stream(prompt: str, *, agent: str | None = None, system: str | None = None,
                 force_cloud: bool = False) -> AsyncGenerator[str, None]:
    provider, model = _resolve_provider_and_model()
    try:
        gen = provider.stream(prompt, model=model, system=system)
        async for chunk in gen:
            yield chunk
    except Exception as e:
        logger.error(f"Stream gagal untuk {agent}: {e}")
        raise e