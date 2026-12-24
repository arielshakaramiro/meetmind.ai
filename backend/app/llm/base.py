"""Kontrak provider LLM, agar service bisa diuji tanpa jaringan."""
from typing import AsyncIterator, Protocol, TypeVar

from pydantic import BaseModel

T = TypeVar("T", bound=BaseModel)


class LLMError(Exception):
    """Kegagalan LLM dengan pesan yang aman ditampilkan ke user."""

    def __init__(self, message: str, *, quota: bool = False):
        super().__init__(message)
        self.quota = quota


class LLMProvider(Protocol):
    def generate_structured(self, prompt: str, schema: type[T], *, system: str) -> T: ...

    def transcribe(self, audio: bytes, mime_type: str, instruction: str) -> str: ...

    def stream(self, prompt: str, *, system: str) -> AsyncIterator[str]: ...
