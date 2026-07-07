import json
import uuid
from typing import AsyncGenerator

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.deps import get_current_user, write_audit
from app.models.chat import ChatMessage, ChatThread
from app.models.user import User
from app.schemas.chat import ChatAskRequest, ChatThreadListOut, ChatThreadOut
from app.services import meetmind_service

router = APIRouter(prefix="/chat", tags=["chat"])

@router.get("/threads", response_model=list[ChatThreadListOut])
def list_threads(
    app_slug: str | None = None,
    limit: int = 50,
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
):
    """Ambil daftar thread chat milik user."""
    q = db.query(ChatThread).filter(ChatThread.user_id == current.id)
    if app_slug:
        q = q.filter(ChatThread.app_slug == app_slug)
    return q.order_by(ChatThread.updated_at.desc()).limit(limit).all()


@router.get("/threads/{thread_id}", response_model=ChatThreadOut)
def get_thread(
    thread_id: str,
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
):
    """Ambil detail thread beserta semua pesannya."""
    t = db.query(ChatThread).filter(ChatThread.id == thread_id, ChatThread.user_id == current.id).first()
    if not t:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Thread tidak ditemukan")
    return t


@router.delete("/threads/{thread_id}")
def delete_thread(
    thread_id: str,
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
):
    t = db.query(ChatThread).filter(ChatThread.id == thread_id, ChatThread.user_id == current.id).first()
    if t:
        db.delete(t)
        db.commit()
    return {"status": "ok"}


@router.post("/ask")
async def ask_chat_stream(
    payload: ChatAskRequest,
    request: Request,
    db: Session = Depends(get_db),
    current: User = Depends(get_current_user),
):
    """
    Kirim pertanyaan dan kembalikan Server-Sent Events (SSE).
    Mendukung streaming chunk token per token.
    """
    # 1. Pastikan atau buat Thread
    thread_id = payload.thread_id
    if not thread_id:
        thread_id = str(uuid.uuid4())
        title = payload.question[:50] + ("..." if len(payload.question) > 50 else "")
        new_thread = ChatThread(
            id=thread_id,
            user_id=current.id,
            app_slug=payload.app_slug,
            title=title,
            context_data=payload.context_data,
        )
        db.add(new_thread)
    else:
        # Validasi kepemilikan thread
        t = db.query(ChatThread).filter(ChatThread.id == thread_id, ChatThread.user_id == current.id).first()
        if not t:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Thread tidak valid.")
        # Update updated_at
        t.updated_at = db.func.now()

    # 2. Simpan pesan User
    user_msg = ChatMessage(thread_id=thread_id, role="user", content=payload.question)
    db.add(user_msg)
    db.commit()

    # 3. Generate fungsi async yang menghasilkan Event Stream (NDJSON / SSE)
    async def event_generator() -> AsyncGenerator[str, None]:
        # Kirim info thread di awal agar frontend bisa menyimpan ID thread (berguna jika baru buat)
        yield f"data: {json.dumps({'event': 'metadata', 'thread_id': thread_id})}\n\n"

        full_answer = ""
        structured_data = None
        is_error = False

        try:
            # Pendelegasian berdasarkan APP
            if payload.app_slug == "meetmind":
                ctx = json.loads(payload.context_data or "{}")
                transcript_text = ctx.get("transcript_text", "")

                async for chunk in meetmind_service.ask_question_stream(transcript_text, payload.question, settings.GEMINI_API_KEY):
                    full_answer += chunk
                    yield f"data: {json.dumps({'event': 'token', 'text': chunk})}\n\n"

            else:
                raise ValueError("App tidak didukung untuk streaming.")

        except Exception as e:
            is_error = True
            error_msg = str(e)
            full_answer += f"\n\n❌ Error: {error_msg}"
            yield f"data: {json.dumps({'event': 'error', 'text': error_msg})}\n\n"
        finally:
            # Di akhir stream, simpan pesan Assistant ke Database (harus membuat session baru krn stream berjalan diluar request context utama)
            with get_db().__next__() as stream_db:
                ast_msg = ChatMessage(
                    thread_id=thread_id,
                    role="assistant",
                    content=full_answer,
                    structured_data=json.dumps(structured_data) if structured_data else None,
                    is_error=is_error
                )
                stream_db.add(ast_msg)
                stream_db.commit()

            # Sinyal Selesai
            yield f"data: {json.dumps({'event': 'done'})}\n\n"

    write_audit(db, "chat_ask", user=current, resource=payload.app_slug, request=request)

    return StreamingResponse(event_generator(), media_type="text/event-stream")