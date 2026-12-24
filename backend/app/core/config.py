"""Konfigurasi terpusat. Semua nilai bisa di-override lewat environment / .env."""
import logging
import os
import re
import secrets
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict

logger = logging.getLogger(__name__)

DEMO_ADMIN_PASSWORD = "admin123"
ON_VERCEL = bool(os.environ.get("VERCEL"))
# Vercel membatasi body request 4,5 MB.
VERCEL_MAX_AUDIO_MB = 4


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    APP_NAME: str = "MeetMind AI"
    APP_ENV: str = "development"  # development | production
    API_PREFIX: str = "/api"
    DATABASE_URL: str = "sqlite:///./enterprise.db"

    SECRET_KEY: str = ""
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24

    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Semua key kosong = mode demo. Urutan cadangan: Gemini, Groq, OpenRouter.
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-3.5-flash"
    # Lewat batas ini pindah ke cadangan.
    GEMINI_TIMEOUT_SECONDS: int = 30
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "openai/gpt-oss-120b"
    GROQ_TRANSCRIBE_MODEL: str = "whisper-large-v3"
    OPENROUTER_API_KEY: str = ""
    OPENROUTER_MODEL: str = "openrouter/free"

    MAX_AUDIO_MB: int = 25
    MAX_TRANSCRIPT_CHARS: int = 200_000

    ADMIN_EMAIL: str = "admin@example.com"
    ADMIN_PASSWORD: str = DEMO_ADMIN_PASSWORD

    # Folder hasil `npm run build`; diisi di image Docker.
    STATIC_DIR: str = ""

    @property
    def llm_models(self) -> str:
        """Model yang aktif, sesuai urutan cadangan."""
        pairs = (
            (self.GEMINI_API_KEY, self.GEMINI_MODEL),
            (self.GROQ_API_KEY, self.GROQ_MODEL),
            (self.OPENROUTER_API_KEY, self.OPENROUTER_MODEL),
        )
        return ", ".join(model for key, model in pairs if key)

    @property
    def max_audio_mb(self) -> int:
        return min(self.MAX_AUDIO_MB, VERCEL_MAX_AUDIO_MB) if ON_VERCEL else self.MAX_AUDIO_MB

    @property
    def sqlalchemy_url(self) -> str:
        """URL Postgres dari penyedia hosting diarahkan ke driver psycopg 3."""
        return re.sub(r"^postgres(ql)?://", "postgresql+psycopg://", self.DATABASE_URL)

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    @property
    def demo_mode(self) -> bool:
        return not (self.GEMINI_API_KEY or self.GROQ_API_KEY or self.OPENROUTER_API_KEY)

    def secure(self) -> "Settings":
        """Tolak secret lemah di production; buat key acak saat development."""
        weak_key = len(self.SECRET_KEY) < 32 or self.SECRET_KEY.startswith(("CHANGE_ME", "ganti_"))
        if self.APP_ENV == "production":
            if weak_key:
                raise RuntimeError("SECRET_KEY wajib diisi string acak minimal 32 karakter")
            if self.ADMIN_PASSWORD in (DEMO_ADMIN_PASSWORD, "admin") or len(self.ADMIN_PASSWORD) < 10:
                raise RuntimeError("ADMIN_PASSWORD wajib diganti (minimal 10 karakter)")
        elif weak_key:
            logger.warning("SECRET_KEY kosong/lemah: memakai key acak, login hilang saat restart")
            self.SECRET_KEY = secrets.token_urlsafe(48)
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings().secure()


settings = get_settings()
