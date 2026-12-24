import asyncio
import json

import httpx
import pytest
from pydantic import BaseModel

from app.llm.base import LLMError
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
