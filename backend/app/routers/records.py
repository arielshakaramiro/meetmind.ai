"""Router riwayat hasil app (per user)."""
import json

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.record import AppRecord
from app.models.user import User

router = APIRouter(prefix="/records", tags=["records"])


@router.get("")
def list_records(
    app_slug: str | None = None,
    limit: int = 20,
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
):
    q = db.query(AppRecord).filter(AppRecord.user_id == current.id)
    if app_slug:
        q = q.filter(AppRecord.app_slug == app_slug)
    rows = q.order_by(AppRecord.created_at.desc()).limit(min(limit, 100)).all()
    return [
        {
            "id": r.id,
            "app_slug": r.app_slug,
            "title": r.title,
            "created_at": r.created_at,
        }
        for r in rows
    ]


@router.get("/{record_id}")
def get_record(
    record_id: int,
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
):
    r = (
        db.query(AppRecord)
        .filter(AppRecord.id == record_id, AppRecord.user_id == current.id)
        .first()
    )
    if not r:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail="Record tidak ditemukan")
    return {
        "id": r.id,
        "app_slug": r.app_slug,
        "title": r.title,
        "input_preview": r.input_preview,
        "result": json.loads(r.result_json) if r.result_json else None,
        "created_at": r.created_at,
    }
