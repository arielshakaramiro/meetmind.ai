"""
Setup SQLAlchemy: engine, session factory, dan Base declarative.
Mendukung SQLite (default) maupun PostgreSQL (production).
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from app.core.config import settings

# SQLite butuh argumen khusus agar bisa dipakai lintas thread (FastAPI).
connect_args = {}
if settings.DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(
    settings.DATABASE_URL,
    connect_args=connect_args,
    pool_pre_ping=True,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    """Dependency FastAPI: sediakan sesi DB per-request, lalu tutup."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
