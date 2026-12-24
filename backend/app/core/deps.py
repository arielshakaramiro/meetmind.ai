"""Dependency FastAPI: ambil user aktif dari JWT, enforce RBAC, audit."""
from fastapi import Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.i18n import tr
from app.core.security import decode_access_token
from app.models.audit import AuditLog
from app.models.user import User, UserRole

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/auth/login")


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    credentials_exc = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=tr("Your session is invalid or has expired", "Token tidak valid atau kadaluarsa"),
        headers={"WWW-Authenticate": "Bearer"},
    )
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        raise credentials_exc

    user = db.query(User).filter(User.id == int(payload["sub"])).first()
    if not user or not user.is_active:
        raise credentials_exc
    return user


def require_admin(current: User = Depends(get_current_user)) -> User:
    """Hanya izinkan role admin."""
    if current.role != UserRole.admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=tr("Access denied: admin only", "Akses ditolak: butuh hak admin"),
        )
    return current


def write_audit(
    db: Session,
    action: str,
    *,
    user: User | None = None,
    resource: str | None = None,
    detail: str | None = None,
    request: Request | None = None,
) -> None:
    """Helper sinkron untuk mencatat aktivitas ke audit_logs."""
    entry = AuditLog(
        user_id=user.id if user else None,
        user_email=user.email if user else None,
        action=action,
        resource=resource,
        detail=detail,
        ip_address=request.client.host if request and request.client else None,
    )
    db.add(entry)
    db.commit()
