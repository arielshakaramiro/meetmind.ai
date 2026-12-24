"""Skema request/response MeetMind. `MeetingAnalysis` juga jadi schema output LLM."""
from datetime import date
from typing import Literal

from pydantic import BaseModel, Field, field_validator


class ActionItem(BaseModel):
    person: str = "Unassigned"
    task: str
    deadline: str | None = None  # teks asli dari transkrip
    due_date: str | None = None  # YYYY-MM-DD bila bisa dipastikan
    priority: Literal["tinggi", "sedang", "rendah"] = "sedang"

    @field_validator("priority", mode="before")
    @classmethod
    def normalize_priority(cls, value):
        value = str(value or "").strip().lower()
        return value if value in ("tinggi", "sedang", "rendah") else "sedang"

    @field_validator("due_date", mode="before")
    @classmethod
    def valid_date_or_none(cls, value):
        try:
            return date.fromisoformat(str(value)).isoformat()
        except ValueError:
            return None


class Decision(BaseModel):
    text: str
    context: str | None = None


class MeetingAnalysis(BaseModel):
    summary: list[str]
    topics: list[str]
    decisions: list[Decision]
    action_items: list[ActionItem]
    sentiment: str


class SpeakerStat(BaseModel):
    name: str
    word_count: int
    percentage: float


class MeetMindRequest(BaseModel):
    transcript: str = Field(min_length=1)
    meeting_date: date | None = None


class MeetMindResult(MeetingAnalysis):
    participants: list[str] = []
    speaker_stats: list[SpeakerStat] = []
    meeting_date: str | None = None
    record_id: int | None = None
    used_mock: bool = False


class TranscriptionResult(BaseModel):
    transcript: str
    used_mock: bool = False
