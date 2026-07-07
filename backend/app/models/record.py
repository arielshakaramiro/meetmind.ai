"""
Model AppRecord — menyimpan riwayat hasil pemrosesan tiap app AI.
Generik: hasil disimpan sebagai JSON (Text) agar bisa dipakai
semua app (MeetMind, NewsLens, dll) tanpa tabel terpisah.
"""
from datetime import datetime

from sqlalchemy import Column, DateTime, Integer, String, Text

from app.core.database import Base


class AppRecord(Base):
    __tablename__ = "app_records"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True, nullable=False)
    app_slug = Column(String(50), index=True, nullable=False)  # cth: "meetmind"
    title = Column(String(255), nullable=True)
    input_preview = Column(Text, nullable=True)   # cuplikan input
    result_json = Column(Text, nullable=True)      # hasil lengkap (JSON string)
    created_at = Column(DateTime, default=datetime.utcnow, index=True, nullable=False)
