"""
Provider untuk Google Gemini.
Membungkus kode `genai` lama yang berceceran di services ke satu pintu.
"""
import json
import asyncio
from typing import AsyncGenerator

from app.core.config import settings
from app.providers.base import LLMProvider

try:
    import google.generativeai as genai
    HAS_GENAI = True
except ImportError:
    HAS_GENAI = False


class GeminiProvider(LLMProvider):
    name = "gemini"

    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.default_model = settings.GEMINI_MODEL
        self._is_configured = False

    def _ensure_configured(self):
        if not HAS_GENAI:
            raise RuntimeError("google.generativeai belum terinstall")
        if not self.api_key:
            raise ValueError("GEMINI_API_KEY kosong")
        if not self._is_configured:
            genai.configure(api_key=self.api_key)
            self._is_configured = True

    def health(self) -> bool:
        return bool(HAS_GENAI and self.api_key)

    def _get_model(self, is_json: bool = False, model_override: str | None = None,
                   system: str | None = None):
        self._ensure_configured()
        kwargs = {}
        if is_json:
            kwargs["generation_config"] = {"response_mime_type": "application/json"}
        if system:
            kwargs["system_instruction"] = system

        m_name = model_override or self.default_model
        return genai.GenerativeModel(model_name=m_name, **kwargs)

    def generate(self, prompt: str, *, model: str | None = None,
                 system: str | None = None, temperature: float = 0.4) -> str:
        llm = self._get_model(model_override=model, system=system)
        resp = llm.generate_content(prompt)
        return resp.text

    def generate_json(self, prompt: str, *, model: str | None = None,
                      system: str | None = None) -> dict:
        llm = self._get_model(is_json=True, model_override=model, system=system)
        resp = llm.generate_content(prompt)
        return json.loads(resp.text)

    async def stream(self, prompt: str, *, model: str | None = None,
                     system: str | None = None) -> AsyncGenerator[str, None]:
        llm = self._get_model(model_override=model, system=system)
        response = llm.generate_content(prompt, stream=True)
        for chunk in response:
            if chunk.text:
                yield chunk.text
                await asyncio.sleep(0.01)
