from pydantic import BaseModel, Field
from datetime import datetime
from typing import Any, List


class ChatMessageOut(BaseModel):
    id: int
    role: str
    content: str
    structured_data: str | None = None
    is_error: bool = False
    created_at: datetime

    class Config:
        from_attributes = True


class ChatThreadOut(BaseModel):
    id: str
    app_slug: str
    title: str
    context_data: str | None = None
    created_at: datetime
    updated_at: datetime
    messages: List[ChatMessageOut] = []

    class Config:
        from_attributes = True


class ChatThreadListOut(BaseModel):
    id: str
    app_slug: str
    title: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ChatAskRequest(BaseModel):
    thread_id: str | None = None  # Jika null, buat thread baru
    app_slug: str = Field(...)    # legaleasy, datatalk
    context_data: str | None = None # e.g. JSON {"document_text": "..."} atau {"session_id": "..."}
    question: str = Field(min_length=1)
