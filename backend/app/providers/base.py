"""
Interface dasar untuk semua LLM provider (Ollama, Gemini, dst).
Semua provider WAJIB mengimplementasikan method ini agar bisa
dipertukarkan lewat gateway tanpa mengubah kode pemanggil.
"""
from abc import ABC, abstractmethod
from typing import AsyncGenerator


class LLMProvider(ABC):
    name: str = "base"

    @abstractmethod
    def generate(self, prompt: str, *, model: str | None = None,
                 system: str | None = None, temperature: float = 0.4) -> str:
        """Hasilkan teks biasa. Return string jawaban."""
        raise NotImplementedError

    @abstractmethod
    def generate_json(self, prompt: str, *, model: str | None = None,
                      system: str | None = None) -> dict:
        """Hasilkan output JSON tervalidasi. Return dict."""
        raise NotImplementedError

    @abstractmethod
    async def stream(self, prompt: str, *, model: str | None = None,
                     system: str | None = None) -> AsyncGenerator[str, None]:
        """Stream token demi token untuk efek mengetik (SSE)."""
        raise NotImplementedError

    def health(self) -> bool:
        """Cek apakah provider siap dipakai."""
        return True
