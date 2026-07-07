"""Router untuk app-app AI."""
import json

from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.deps import get_current_user, write_audit
from app.models.record import AppRecord
from app.models.user import User

from app.schemas.meetmind import MeetMindRequest, MeetMindResult, MeetMindAudioUploadResult

from app.services import (
    meetmind_service,
)

router = APIRouter(prefix="/apps", tags=["apps"])


@router.post("/meetmind/upload_audio", response_model=MeetMindAudioUploadResult)
async def upload_audio_meetmind(
    file: UploadFile = File(...),
    _: User = Depends(get_current_user),
):
    """Upload Audio (MP3/WAV/WebM) untuk diconvert ke Transkrip menggunakan Gemini Multimodal."""
    if not file.filename:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail="Nama file kosong")

    content = await file.read()

    # Deteksi mimetype dasar
    mime = "audio/mp3"
    if file.filename.endswith(".webm"): mime = "audio/webm"
    elif file.filename.endswith(".wav"): mime = "audio/wav"
    elif file.filename.endswith(".m4a"): mime = "audio/m4a"

    try:
        transcript = meetmind_service.transcribe_audio(content, mime, settings.GEMINI_API_KEY)
        return MeetMindAudioUploadResult(transcript=transcript)
    except ValueError as e:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(e))


@router.post("/meetmind", response_model=MeetMindResult)
def run_meetmind(
    payload: MeetMindRequest,
    request: Request,
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
):
    ok, msg = meetmind_service.validate_transcript(payload.transcript)
    if not ok:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail=msg)

    data, used_mock = meetmind_service.analyze_transcript(
        payload.transcript, settings.GEMINI_API_KEY
    )

    # Simpan riwayat
    record = AppRecord(
        user_id=current.id,
        app_slug="meetmind",
        title=(payload.transcript.strip().splitlines()[0][:120]
               if payload.transcript.strip() else "Rapat"),
        input_preview=payload.transcript[:500],
        result_json=json.dumps(data, ensure_ascii=False),
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    write_audit(
        db, "run_app", user=current, resource="meetmind",
        detail=f"record #{record.id}", request=request,
    )

    # Note: Ignore typing checking for dynamically created id
    data['record_id'] = record.id  # type: ignore
    data['used_mock'] = used_mock
    result = MeetMindResult(**data)

    return result