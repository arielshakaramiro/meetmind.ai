"""Model AuditLog — mencatat aktivitas pengguna untuk keperluan enterprise."""
from datetime import datetime

from sqlalchemy import Column, DateTime, Integer, String, Text

from app.core.database import Base


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True, nullable=True)  # null = anonim/gagal login
    user_email = Column(String(255), nullable=True)
    action = Column(String(100), nullable=False)          # cth: "login", "run_app"
    resource = Column(String(100), nullable=True)         # cth: "meetmind"
    detail = Column(Text, nullable=True)
    ip_address = Column(String(64), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True, nullable=False)
