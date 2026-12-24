"""Bahasa respons mengikuti header Accept-Language; default Inggris."""
from contextvars import ContextVar

_language: ContextVar[str] = ContextVar("language", default="en")


def set_language(header: str | None) -> None:
    _language.set("id" if (header or "").strip().lower().startswith("id") else "en")


def tr(english: str, indonesian: str) -> str:
    return indonesian if _language.get() == "id" else english
