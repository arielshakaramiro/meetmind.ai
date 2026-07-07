"""Skema request/response untuk app MeetMind."""
from pydantic import BaseModel, Field


class MeetMindRequest(BaseModel):
    transcript: str = Field(min_length=1)

# Skema untuk hasil upload Audio
class MeetMindAudioUploadResult(BaseModel):
    transcript: str
    duration_seconds: float = 0


# Struktur hasil
class ActionItemOut(BaseModel):
    person: str = "Unassigned"
    task: str
    deadline: str | None = None
    priority: str = "sedang"


class DecisionOut(BaseModel):
    text: str
    context: str | None = None

class SpeakerStatsOut(BaseModel):
    name: str
    word_count: int
    percentage: float

class MeetMindResult(BaseModel):
    summary: list[str] = []
    topics: list[str] = []
    decisions: list[DecisionOut] = []
    action_items: list[ActionItemOut] = []
    participants: list[str] = []
    meeting_date: str | None = None
    estimated_duration: str | None = None

    # Fitur Baru
    sentiment: str = "Netral" # Positif, Negatif, Kolaboratif, Tegang
    speaker_stats: list[SpeakerStatsOut] = []

    record_id: int | None = None
    used_mock: bool = False

