"""Provider untuk API bergaya OpenAI (Groq, OpenRouter)."""
import json
import logging
import re
from typing import AsyncIterator

import httpx
from pydantic import ValidationError

from app.core.i18n import tr
from app.llm.base import LLMError, T

logger = logging.getLogger(__name__)

TIMEOUT_SECONDS = 60
EXTENSIONS = {
    "audio/mpeg": "mp3", "audio/wav": "wav", "audio/webm": "webm",
    "audio/mp4": "m4a", "video/mp4": "mp4", "audio/ogg": "ogg",
}


def _strip_fence(text: str) -> str:
    """Sebagian model membungkus JSON dengan ``` walau diminta JSON murni."""
    return re.sub(r"^\s*```(?:json)?\s*|\s*```\s*$", "", text)


class OpenAICompatProvider:
    def __init__(self, name: str, base_url: str, api_key: str, model: str, *,
                 transcribe_model: str = "", transport: httpx.BaseTransport | None = None):
        self.name = name
        self.model = model
        self.transcribe_model = transcribe_model
        self.transport = transport
        self.options = {
            "base_url": base_url,
            "headers": {"Authorization": f"Bearer {api_key}"},
            "timeout": TIMEOUT_SECONDS,
            "transport": transport,
        }

    @property
    def can_transcribe(self) -> bool:
        return bool(self.transcribe_model)

    def _wrap(self, exc: Exception) -> LLMError:
        logger.error("Panggilan %s gagal: %s", self.name, exc)
        if isinstance(exc, httpx.HTTPStatusError) and exc.response.status_code == 429:
            return LLMError(tr(f"{self.name} is out of quota. Try again later.", f"Kuota {self.name} habis. Coba lagi nanti."), quota=True)
        return LLMError(tr("The AI service has a problem. Try again.", "Layanan AI sedang bermasalah. Coba lagi."))

    def _messages(self, prompt: str, system: str) -> list[dict]:
        return [{"role": "system", "content": system}, {"role": "user", "content": prompt}]

    def _post(self, path: str, **kwargs) -> dict:
        with httpx.Client(**self.options) as client:
            response = client.post(path, **kwargs)
            response.raise_for_status()
            return response.json()

    def generate_structured(self, prompt: str, schema: type[T], *, system: str) -> T:
        spec = schema.model_json_schema()
        # Schema ikut ditulis di prompt untuk model yang mengabaikan response_format.
        system = f"{system}\n\nBalas hanya JSON sesuai schema ini:\n{json.dumps(spec)}"
        body = {
            "model": self.model,
            "messages": self._messages(prompt, system),
            "temperature": 0.2,
            "response_format": {
                "type": "json_schema",
                "json_schema": {"name": schema.__name__.strip("_"), "schema": spec},
            },
        }
        last_error: Exception | None = None
        for _ in range(2):  # satu retry bila JSON tidak sesuai schema
            try:
                data = self._post("/chat/completions", json=body)
                content = data["choices"][0]["message"]["content"] or ""
                return schema.model_validate_json(_strip_fence(content))
            except ValidationError as exc:
                last_error = exc
            except Exception as exc:
                raise self._wrap(exc) from exc
        raise self._wrap(last_error)

    def transcribe(self, audio: bytes, mime_type: str, instruction: str) -> str:
        # Whisper tidak menerima instruksi dan tidak memisahkan pembicara.
        filename = f"rekaman.{EXTENSIONS.get(mime_type, 'mp3')}"
        try:
            data = self._post(
                "/audio/transcriptions",
                files={"file": (filename, audio, mime_type)},
                data={"model": self.transcribe_model, "response_format": "verbose_json"},
            )
            lines = [
                f"[{int(s['start']) // 60:02d}:{int(s['start']) % 60:02d}] {s['text'].strip()}"
                for s in data.get("segments") or []
            ]
            text = "\n".join(lines) or data.get("text", "").strip()
        except Exception as exc:
            raise self._wrap(exc) from exc
        if not text:
            raise LLMError(tr("The recording produced no transcript.", "Rekaman tidak menghasilkan transkrip."))
        return text

    async def stream(self, prompt: str, *, system: str) -> AsyncIterator[str]:
        body = {"model": self.model, "messages": self._messages(prompt, system), "stream": True}
        try:
            async with httpx.AsyncClient(**self.options) as client:
                async with client.stream("POST", "/chat/completions", json=body) as response:
                    response.raise_for_status()
                    async for line in response.aiter_lines():
                        if not line.startswith("data:"):
                            continue
                        payload = line[5:].strip()
                        if payload == "[DONE]":
                            break
                        data = json.loads(payload)
                        if "error" in data:
                            raise RuntimeError(data["error"])
                        choices = data.get("choices") or [{}]
                        if text := choices[0].get("delta", {}).get("content"):
                            yield text
        except Exception as exc:
            raise self._wrap(exc) from exc
