"""Model Chat untuk persistensi history percakapan."""
from datetime import datetime

from sqlalchemy import Column, DateTime, Integer, String, Text, ForeignKey, Boolean
from sqlalchemy.orm import relationship

from app.core.database import Base


class ChatThread(Base):
    __tablename__ = "chat_threads"

    id = Column(String(36), primary_key=True, index=True) # UUID
    user_id = Column(Integer, index=True, nullable=False)
    app_slug = Column(String(50), index=True, nullable=False) # e.g. 'datatalk', 'legaleasy'
    title = Column(String(255), nullable=False, default="New Chat")
    context_data = Column(Text, nullable=True) # e.g. JSON metadata tentang file yang diupload (session_id sqlite, dll)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    messages = relationship("ChatMessage", back_populates="thread", cascade="all, delete-orphan", order_by="ChatMessage.created_at")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    thread_id = Column(String(36), ForeignKey("chat_threads.id"), index=True, nullable=False)
    role = Column(String(20), nullable=False) # 'user', 'assistant', 'system'
    content = Column(Text, nullable=False) # Pesan teks biasa

    # Untuk data terstruktur (seperti chart data, raw JSON, error flag)
    structured_data = Column(Text, nullable=True)
    is_error = Column(Boolean, default=False, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    thread = relationship("ChatThread", back_populates="messages")
