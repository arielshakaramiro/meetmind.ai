"""
Konfigurasi terpusat aplikasi.
Semua nilai bisa di-override lewat environment variable / file .env.
"""
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # ─── App ─────────────────────────────────────────────────────
    APP_NAME: str = "MeetMind AI"
    APP_ENV: str = "development"  # development | production
    API_PREFIX: str = "/api"

    # ─── Database ────────────────────────────────────────────────
    # Default: SQLite lokal (nol konfigurasi). Untuk enterprise, set
    # DATABASE_URL=postgresql+psycopg2://user:pass@host:5432/dbname
    DATABASE_URL: str = "sqlite:///./enterprise.db"

    # ─── Security / JWT ──────────────────────────────────────────
    SECRET_KEY: str = "CHANGE_ME_super_secret_key_ganti_di_production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 jam

    # ─── CORS ────────────────────────────────────────────────────
    # Origin frontend yang diizinkan (Vite default: 5173)
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    # ─── AI ──────────────────────────────────────────────────────
    GEMINI_API_KEY: str = ""
    # Nama model Gemini terpusat
    GEMINI_MODEL: str = "gemini-3.5-flash"

    # ─── Bootstrap admin (dibuat otomatis saat startup) ──────────
    ADMIN_EMAIL: str = "admin@example.com"
    ADMIN_PASSWORD: str = "admin"

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()