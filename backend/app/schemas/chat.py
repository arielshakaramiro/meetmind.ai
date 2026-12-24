from pydantic import BaseModel, ConfigDict, Field

from app.core.time import UtcDatetime


class ChatMessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    role: str
    content: str
    is_error: bool = False
    created_at: UtcDatetime


class ChatThreadListOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    created_at: UtcDatetime
    updated_at: UtcDatetime


class ChatThreadOut(ChatThreadListOut):
    messages: list[ChatMessageOut] = []


class ChatAskRequest(BaseModel):
    thread_id: str | None = None  # null = thread baru
    transcript: str | None = None  # wajib untuk thread baru
    question: str = Field(min_length=1, max_length=2000)
