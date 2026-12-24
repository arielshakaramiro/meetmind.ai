"""
Entry point FastAPI — MeetMind AI.
Menggabungkan auth, RBAC, audit, dashboard, dan service MeetMind.
"""
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sqlalchemy import text

from app.core.config import settings
from app.core.database import Base, SessionLocal, engine
from app.core.i18n import set_language
from app.core.security import hash_password
from app.models.user import User, UserRole

# Import model agar terdaftar di metadata sebelum create_all
from app.models import audit, record, user, chat  # noqa: F401
from app.routers import admin, apps, auth, records, chat as chat_router


def enable_row_level_security() -> None:
    """Tutup akses tabel lewat API publik penyedia Postgres (mis. Supabase).

    Aplikasi terhubung sebagai pemilik tabel, jadi tidak terpengaruh.
    """
    if engine.dialect.name != "postgresql":
        return
    with engine.begin() as conn:
        for table in Base.metadata.sorted_tables:
            conn.execute(text(f'ALTER TABLE "{table.name}" ENABLE ROW LEVEL SECURITY'))


def init_db() -> None:
    """Buat tabel & bootstrap akun admin default bila belum ada."""
    Base.metadata.create_all(bind=engine)
    enable_row_level_security()
    db = SessionLocal()
    try:
        admin_exists = db.query(User).filter(User.email == settings.ADMIN_EMAIL).first()
        if not admin_exists:
            db.add(User(
                email=settings.ADMIN_EMAIL,
                full_name="Administrator",
                hashed_password=hash_password(settings.ADMIN_PASSWORD),
                role=UserRole.admin,
            ))
            db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title=settings.APP_NAME, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def language(request: Request, call_next):
    set_language(request.headers.get("accept-language"))
    return await call_next(request)


# Semua router di-mount di bawah /api
app.include_router(auth.router, prefix=settings.API_PREFIX)
app.include_router(admin.router, prefix=settings.API_PREFIX)
app.include_router(apps.router, prefix=settings.API_PREFIX)
app.include_router(records.router, prefix=settings.API_PREFIX)
app.include_router(chat_router.router, prefix=settings.API_PREFIX)


@app.get("/api/health")
def health():
    return {"status": "ok", "app": settings.APP_NAME, "demo_mode": settings.demo_mode}


if settings.STATIC_DIR:
    static_root = Path(settings.STATIC_DIR).resolve()

    @app.get("/{path:path}", include_in_schema=False)
    def spa(path: str):
        """Sajikan hasil build frontend; route lain jatuh ke index.html."""
        if path == "api" or path.startswith("api/"):
            raise HTTPException(404)
        target = (static_root / path).resolve()
        if target.is_file() and target.is_relative_to(static_root):
            return FileResponse(target)
        return FileResponse(static_root / "index.html")