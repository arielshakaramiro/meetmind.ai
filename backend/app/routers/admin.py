"""Router admin: statistik dashboard, audit log, daftar user (RBAC: admin)."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user, require_admin
from app.models.audit import AuditLog
from app.models.record import AppRecord
from app.models.user import User, UserRole
from app.core.time import as_utc
from app.schemas.auth import UserOut

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/stats")
def stats(db: Session = Depends(get_db), current: User = Depends(get_current_user)):
    """Statistik dashboard. User biasa hanya melihat angka miliknya."""
    if current.role != UserRole.admin:
        own = db.query(func.count(AppRecord.id)).filter(AppRecord.user_id == current.id).scalar()
        return {"total_records": own or 0}
    total_users = db.query(func.count(User.id)).scalar() or 0
    total_records = db.query(func.count(AppRecord.id)).scalar() or 0
    total_events = db.query(func.count(AuditLog.id)).scalar() or 0

    return {
        "total_users": total_users,
        "total_records": total_records,
        "total_events": total_events,
    }


@router.get("/audit")
def audit_logs(
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    """Audit log terbaru — hanya admin."""
    rows = (
        db.query(AuditLog)
        .order_by(AuditLog.created_at.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "id": r.id,
            "user_email": r.user_email,
            "action": r.action,
            "resource": r.resource,
            "detail": r.detail,
            "ip_address": r.ip_address,
            "created_at": as_utc(r.created_at),
        }
        for r in rows
    ]


@router.get("/users", response_model=list[UserOut])
def list_users(db: Session = Depends(get_db), _: User = Depends(require_admin)):
    """Daftar semua user — hanya admin."""
    return db.query(User).order_by(User.created_at.desc()).all()
