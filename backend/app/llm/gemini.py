"""Provider Google Gemini (SDK google-genai)."""
import io
import logging
import time
from typing import AsyncIterator

from google import genai
from google.genai import errors, types
from pydantic import ValidationError

from app.core.i18n import tr
from app.llm.base import LLMError, T

logger = logging.getLogger(__name__)

FILE_TIMEOUT_SECONDS = 120


def _wrap(exc: Exception) -> LLMError:
    logger.error("Panggilan Gemini gagal: %s", exc)
    if isinstance(exc, errors.APIError) and exc.code == 429:
        return LLMError(tr("Gemini is out of quota. Try again later.", "Kuota Gemini habis. Coba lagi nanti."), quota=True)
    return LLMError(tr("The AI service has a problem. Try again.", "Layanan AI sedang bermasalah. Coba lagi."))


def _client(api_key: str, timeout_seconds: int, base_url: str | None) -> genai.Client:
    options = types.HttpOptions(timeout=timeout_seconds * 1000, base_url=base_url)
    return genai.Client(api_key=api_key, http_options=options)


class GeminiProvider:
    def __init__(self, api_key: str, model: str, *, timeout_seconds: int = FILE_TIMEOUT_SECONDS,
                 base_url: str | None = None):
        self.model = model
        self.timeout_seconds = timeout_seconds
        self.client = _client(api_key, timeout_seconds, base_url)
        # Audio butuh waktu lebih lama daripada teks.
        self.file_client = _client(api_key, FILE_TIMEOUT_SECONDS, base_url)

    def generate_structured(self, prompt: str, schema: type[T], *, system: str) -> T:
        config = types.GenerateContentConfig(
            system_instruction=system,
            response_mime_type="application/json",
            response_schema=schema,
            temperature=0.2,
        )
        last_error: Exception | None = None
        for _ in range(2):  # satu retry bila JSON tidak sesuai schema
            try:
                response = self.client.models.generate_content(
                    model=self.model, contents=prompt, config=config
                )
                return schema.model_validate_json(response.text or "")
            except ValidationError as exc:
                last_error = exc
            except Exception as exc:
                raise _wrap(exc) from exc
        raise _wrap(last_error)

    def transcribe(self, audio: bytes, mime_type: str, instruction: str) -> str:
        uploaded = None
        try:
            uploaded = self.file_client.files.upload(
                file=io.BytesIO(audio), config=types.UploadFileConfig(mime_type=mime_type)
            )
            deadline = time.monotonic() + FILE_TIMEOUT_SECONDS
            while uploaded.state == types.FileState.PROCESSING and time.monotonic() < deadline:
                time.sleep(2)
                uploaded = self.file_client.files.get(name=uploaded.name)
            response = self.file_client.models.generate_content(
                model=self.model, contents=[instruction, uploaded]
            )
            if not response.text:
                raise LLMError(tr("The recording produced no transcript.", "Rekaman tidak menghasilkan transkrip."))
            return response.text
        except LLMError:
            raise
        except Exception as exc:
            raise _wrap(exc) from exc
        finally:
            if uploaded is not None:
                try:
                    self.file_client.files.delete(name=uploaded.name)
                except Exception:
                    logger.warning("Gagal menghapus file sementara di Gemini")

    async def stream(self, prompt: str, *, system: str) -> AsyncIterator[str]:
        config = types.GenerateContentConfig(system_instruction=system)
        try:
            chunks = await self.client.aio.models.generate_content_stream(
                model=self.model, contents=prompt, config=config
            )
            async for chunk in chunks:
                if chunk.text:
                    yield chunk.text
        except Exception as exc:
            raise _wrap(exc) from exc
