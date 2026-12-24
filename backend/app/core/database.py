"""
Setup SQLAlchemy: engine, session factory, dan Base declarative.
Mendukung SQLite (default) maupun PostgreSQL (production).
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy.pool import NullPool

from app.core.config import ON_VERCEL, settings

url = settings.sqlalchemy_url
options: dict = {"pool_pre_ping": True}
if url.startswith("sqlite"):
    # SQLite butuh argumen khusus agar bisa dipakai lintas thread (FastAPI).
    options["connect_args"] = {"check_same_thread": False}
elif ON_VERCEL:
    # Pooling ditangani pooler database; mode transaksi tidak mendukung prepared statement.
    options = {"poolclass": NullPool, "connect_args": {"prepare_threshold": None}}

engine = create_engine(url, **options)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    """Dependency FastAPI: sediakan sesi DB per-request, lalu tutup."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
