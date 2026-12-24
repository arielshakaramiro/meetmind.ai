"""Tanya jawab streaming (Server-Sent Events)."""
import json
import logging
import uuid

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import SessionLocal, get_db
from app.core.deps import get_current_user, write_audit
from app.core.i18n import tr
from app.core.ratelimit import rate_limit
from app.core.time import utcnow
from app.llm import get_llm
from app.llm.base import LLMError, LLMProvider
from app.models.chat import ChatMessage, ChatThread
from app.models.user import User
from app.schemas.chat import ChatAskRequest, ChatThreadListOut, ChatThreadOut
from app.services import chat as chat_service

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/chat", tags=["chat"])
APP_SLUG = "meetmind"


def _own_thread(db: Session, thread_id: str, user: User) -> ChatThread:
    thread = db.query(ChatThread).filter(
        ChatThread.id == thread_id, ChatThread.user_id == user.id
    ).first()
    if not thread:
        raise HTTPException(404, tr("Thread not found", "Thread tidak ditemukan"))
    return thread


@router.get("/threads", response_model=list[ChatThreadListOut])
def list_threads(db: Session = Depends(get_db), current: User = Depends(get_current_user)):
    return (db.query(ChatThread).filter(ChatThread.user_id == current.id)
            .order_by(ChatThread.updated_at.desc()).limit(50).all())


@router.get("/threads/{thread_id}", response_model=ChatThreadOut)
def get_thread(thread_id: str, db: Session = Depends(get_db),
               current: User = Depends(get_current_user)):
    return _own_thread(db, thread_id, current)


@router.delete("/threads/{thread_id}", status_code=204)
def delete_thread(thread_id: str, db: Session = Depends(get_db),
                  current: User = Depends(get_current_user)):
    db.delete(_own_thread(db, thread_id, current))
    db.commit()


def _sse(event: str, **data) -> str:
    return f"data: {json.dumps({'event': event, **data})}\n\n"


@router.post("/ask", dependencies=[Depends(rate_limit("chat", 20))])
def ask(
    payload: ChatAskRequest,
    request: Request,
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
    llm: LLMProvider | None = Depends(get_llm),
):
    if payload.thread_id:
        thread = _own_thread(db, payload.thread_id, current)
        transcript = json.loads(thread.context_data or "{}").get("transcript_text", "")
        thread.updated_at = utcnow()
    else:
        transcript = (payload.transcript or "").strip()
        if not transcript or len(transcript) > settings.MAX_TRANSCRIPT_CHARS:
            raise HTTPException(422, tr("The transcript is empty or too long", "Transkrip kosong atau terlalu panjang"))
        thread = ChatThread(
            id=str(uuid.uuid4()), user_id=current.id, app_slug=APP_SLUG,
            title=payload.question[:50], context_data=json.dumps({"transcript_text": transcript}),
        )
        db.add(thread)

    history = [(m.role, m.content) for m in thread.messages if not m.is_error]
    thread_id = thread.id
    db.add(ChatMessage(thread_id=thread_id, role="user", content=payload.question))
    db.commit()
    write_audit(db, "chat_ask", user=current, resource=APP_SLUG, request=request)

    async def events():
        yield _sse("metadata", thread_id=thread_id)
        answer, failed = "", False
        try:
            async for chunk in chat_service.answer(llm, transcript, history, payload.question):
                answer += chunk
                yield _sse("token", text=chunk)
        except LLMError as exc:
            failed, answer = True, str(exc)
            yield _sse("error", text=answer)
        except Exception:
            logger.exception("Stream chat gagal")
            failed, answer = True, tr("Something went wrong. Try again.", "Terjadi kesalahan. Coba lagi.")
            yield _sse("error", text=answer)
        finally:
            # Session request sudah ditutup saat stream berjalan.
            with SessionLocal() as stream_db:
                stream_db.add(ChatMessage(thread_id=thread_id, role="assistant",
                                          content=answer, is_error=failed))
                stream_db.commit()
        yield _sse("done")

    return StreamingResponse(events(), media_type="text/event-stream")
