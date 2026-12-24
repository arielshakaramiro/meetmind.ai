import asyncio
import json
import socket
import time

import httpx
import pytest
from pydantic import BaseModel

from app.core.config import settings
from app.llm import build_providers
from app.llm.base import LLMError
from app.llm.fallback import FallbackProvider
from app.llm.gemini import GeminiProvider
from app.llm.openai_compat import OpenAICompatProvider


class Answer(BaseModel):
    value: str


def provider(handler, **kwargs):
    return OpenAICompatProvider(
        "Uji", "https://llm.test/v1", "kunci", "model-x",
        transport=httpx.MockTransport(handler), **kwargs,
    )


def reply(content):
    return httpx.Response(200, json={"choices": [{"message": {"content": content}}]})


def collect(stream):
    async def run():
        return [chunk async for chunk in stream]

    return asyncio.run(run())


def test_structured_output_sends_schema_and_strips_code_fence():
    seen = []

    def handler(request):
        seen.append(json.loads(request.content))
        return reply('```json\n{"value": "ok"}\n```')

    result = provider(handler).generate_structured("halo", Answer, system="sistem")

    assert result.value == "ok"
    assert seen[0]["response_format"]["type"] == "json_schema"
    assert "value" in seen[0]["messages"][0]["content"]


def test_invalid_json_is_retried_once():
    answers = iter(["bukan json", '{"value": "ok"}'])

    result = provider(lambda _: reply(next(answers))).generate_structured("h", Answer, system="s")

    assert result.value == "ok"


@pytest.mark.parametrize("status,quota", [(429, True), (500, False)])
def test_http_errors_become_llm_errors(status, quota):
    with pytest.raises(LLMError) as error:
        provider(lambda _: httpx.Response(status)).generate_structured("h", Answer, system="s")

    assert error.value.quota is quota


def test_stream_skips_keepalive_comments():
    body = (
        ": OPENROUTER PROCESSING\n\n"
        'data: {"choices": [{"delta": {"content": "ha"}}]}\n\n'
        'data: {"choices": [{"delta": {"content": "lo"}}]}\n\n'
        "data: [DONE]\n\n"
    )

    chunks = collect(provider(lambda _: httpx.Response(200, text=body)).stream("h", system="s"))

    assert chunks == ["ha", "lo"]


def test_transcribe_formats_segments_with_timestamps():
    payload = {"text": "halo dunia", "segments": [
        {"start": 0.0, "text": " halo"}, {"start": 65.4, "text": " dunia"}]}
    llm = provider(lambda _: httpx.Response(200, json=payload), transcribe_model="whisper")

    assert llm.transcribe(b"x", "audio/mpeg", "abaikan") == "[00:00] halo\n[01:05] dunia"


class Stub:
    can_transcribe = True

    def __init__(self, error=None, chunks=("a",), fail_after=None):
        self.error, self.chunks, self.fail_after = error, chunks, fail_after
        self.calls = 0

    def _run(self):
        self.calls += 1
        if self.error:
            raise self.error

    def generate_structured(self, prompt, schema, *, system):
        self._run()
        return schema(value="ok")

    def transcribe(self, audio, mime_type, instruction):
        self._run()
        return "teks"

    async def stream(self, prompt, *, system):
        self._run()
        for chunk in self.chunks:
            yield chunk
        if self.fail_after:
            raise self.fail_after


def test_fallback_uses_next_provider_after_failure():
    first, second = Stub(error=LLMError("kuota", quota=True)), Stub()

    result = FallbackProvider([first, second]).generate_structured("h", Answer, system="s")

    assert (result.value, first.calls, second.calls) == ("ok", 1, 1)


def test_fallback_reports_quota_only_when_all_are_out_of_quota():
    quota, broken = LLMError("kuota", quota=True), LLMError("rusak")

    with pytest.raises(LLMError) as mixed:
        FallbackProvider([Stub(error=quota), Stub(error=broken)]).transcribe(b"x", "audio/wav", "i")
    with pytest.raises(LLMError) as exhausted:
        FallbackProvider([Stub(error=quota), Stub(error=quota)]).transcribe(b"x", "audio/wav", "i")

    assert (mixed.value.quota, exhausted.value.quota) == (False, True)


def test_transcribe_skips_providers_without_audio_support():
    text_only = Stub()
    text_only.can_transcribe = False

    assert FallbackProvider([text_only, Stub()]).transcribe(b"x", "audio/wav", "i") == "teks"
    assert text_only.calls == 0


def test_stream_falls_back_before_first_token_only():
    broken = LLMError("putus")
    early = FallbackProvider([Stub(error=broken), Stub(chunks=("b",))])
    late = FallbackProvider([Stub(chunks=("a",), fail_after=broken), Stub(chunks=("b",))])

    assert collect(early.stream("h", system="s")) == ["b"]
    with pytest.raises(LLMError):
        collect(late.stream("h", system="s"))


def test_providers_follow_configured_keys(monkeypatch):
    monkeypatch.setattr(settings, "GROQ_API_KEY", "g")
    monkeypatch.setattr(settings, "OPENROUTER_API_KEY", "o")

    assert not settings.demo_mode
    assert [p.name for p in build_providers()] == ["Groq", "OpenRouter"]


@pytest.fixture
def silent_server():
    """Server yang menerima koneksi tetapi tidak pernah menjawab."""
    sock = socket.socket()
    sock.bind(("127.0.0.1", 0))
    sock.listen(8)
    yield f"http://127.0.0.1:{sock.getsockname()[1]}"
    sock.close()


class Backup:
    def generate_structured(self, prompt, schema, *, system):
        return schema(value="cadangan")

    async def stream(self, prompt, *, system):
        yield "cadangan"


def slow_gemini(url):
    return GeminiProvider("kunci", "model-x", timeout_seconds=1, base_url=url)


def test_slow_gemini_falls_back_for_structured_output(silent_server):
    chain = FallbackProvider([slow_gemini(silent_server), Backup()])
    start = time.monotonic()

    result = chain.generate_structured("h", Answer, system="s")

    assert result.value == "cadangan"
    assert time.monotonic() - start < 5


def test_slow_gemini_falls_back_for_streaming(silent_server):
    chain = FallbackProvider([slow_gemini(silent_server), Backup()])

    assert collect(chain.stream("h", system="s")) == ["cadangan"]


@pytest.mark.parametrize("backup_key,expected", [("kunci-groq", 30), ("", 120)])
def test_gemini_waits_longer_without_a_backup(monkeypatch, backup_key, expected):
    monkeypatch.setattr(settings, "GEMINI_API_KEY", "kunci")
    monkeypatch.setattr(settings, "GROQ_API_KEY", backup_key)
    monkeypatch.setattr(settings, "OPENROUTER_API_KEY", "")

    assert build_providers()[0].timeout_seconds == expected
