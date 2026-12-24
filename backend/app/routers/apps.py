"""Endpoint MeetMind: transkripsi audio dan analisis rapat."""
import json
from datetime import date
from pathlib import PurePath

from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.deps import get_current_user, write_audit
from app.core.i18n import tr
from app.core.ratelimit import rate_limit
from app.llm import get_llm
from app.llm.base import LLMError, LLMProvider
from app.models.record import AppRecord
from app.models.user import User
from app.schemas.meetmind import MeetMindRequest, MeetMindResult, TranscriptionResult
from app.services.analysis import analyze, demo_analysis
from app.services.transcript import speaker_stats, validate_transcript

router = APIRouter(prefix="/apps", tags=["apps"])

AUDIO_TYPES = {
    ".mp3": "audio/mpeg", ".wav": "audio/wav", ".webm": "audio/webm",
    ".m4a": "audio/mp4", ".mp4": "video/mp4", ".ogg": "audio/ogg",
}
TRANSCRIBE_PROMPT = (
    "Transkripsikan rekaman rapat ini apa adanya dalam bahasa aslinya, jangan merangkum atau "
    "menerjemahkan. Satu giliran bicara per baris dengan format '[mm:ss] {speaker} 1: ...'. "
    "Pakai nama asli bila jelas disebut."
)


def demo_transcript() -> str:
    return tr(
        "[00:00] Alex: Hi everyone, let us start today's meeting.\n"
        "[00:05] Sarah: Great, I have the timeline ready.\n"
        "[00:11] David: Same here, I am ready too.",
        "[00:00] Alex: Halo semuanya, mari kita mulai rapat hari ini.\n"
        "[00:05] Sarah: Baik, saya sudah siap dengan timeline.\n"
        "[00:11] David: Sama, saya juga siap.",
    )


def llm_http_error(exc: LLMError) -> HTTPException:
    code = status.HTTP_429_TOO_MANY_REQUESTS if exc.quota else status.HTTP_502_BAD_GATEWAY
    return HTTPException(code, str(exc))


# Sengaja `def`: FastAPI menjalankannya di threadpool sehingga SDK sinkron tidak memblokir server.
@router.post(
    "/meetmind/upload_audio",
    response_model=TranscriptionResult,
    dependencies=[Depends(rate_limit("audio", 5))],
)
def upload_audio(
    file: UploadFile = File(...),
    _: User = Depends(get_current_user),
    llm: LLMProvider | None = Depends(get_llm),
):
    mime = AUDIO_TYPES.get(PurePath(file.filename or "").suffix.lower())
    if not mime:
        raise HTTPException(415, tr("Use one of these formats: ", "Format harus salah satu dari: ") + ", ".join(AUDIO_TYPES))
    limit = settings.max_audio_mb * 1024 * 1024
    content = file.file.read(limit + 1)
    if len(content) > limit:
        raise HTTPException(413, tr("Maximum size is", "Ukuran maksimal") + f" {settings.max_audio_mb} MB")
    if not content:
        raise HTTPException(422, tr("The file is empty", "File kosong"))
    if llm is None:
        return TranscriptionResult(transcript=demo_transcript(), used_mock=True)
    try:
        return TranscriptionResult(transcript=llm.transcribe(content, mime, TRANSCRIBE_PROMPT.format(speaker=tr("Speaker", "Pembicara"))))
    except LLMError as exc:
        raise llm_http_error(exc) from exc


@router.post("/meetmind", response_model=MeetMindResult, dependencies=[Depends(rate_limit("analyze", 10))])
def run_meetmind(
    payload: MeetMindRequest,
    request: Request,
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
    llm: LLMProvider | None = Depends(get_llm),
):
    transcript = payload.transcript.strip()
    if error := validate_transcript(transcript, settings.MAX_TRANSCRIPT_CHARS):
        raise HTTPException(422, error)
    meeting_date = payload.meeting_date or date.today()
    try:
        analysis = demo_analysis() if llm is None else analyze(llm, transcript, meeting_date)
    except LLMError as exc:
        raise llm_http_error(exc) from exc  # tidak disimpan ke riwayat

    stats = speaker_stats(transcript)
    result = MeetMindResult(
        **analysis.model_dump(),
        participants=[s.name for s in stats],
        speaker_stats=stats,
        meeting_date=meeting_date.isoformat(),
        used_mock=llm is None,
    )
    record = AppRecord(
        user_id=current.id,
        app_slug="meetmind",
        title=transcript.splitlines()[0][:120],
        input_preview=transcript[:500],
        result_json=json.dumps(result.model_dump(exclude={"record_id"}), ensure_ascii=False),
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    write_audit(db, "run_app", user=current, resource="meetmind",
                detail=f"record #{record.id}", request=request)
    result.record_id = record.id
    return result
