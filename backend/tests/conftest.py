import os
import tempfile

# Harus di-set sebelum app diimpor.
os.environ.update(
    DATABASE_URL=f"sqlite:///{tempfile.mkdtemp()}/test.db",
    SECRET_KEY="test-secret-key-that-is-long-enough-000",
    GEMINI_API_KEY="",
    GROQ_API_KEY="",
    OPENROUTER_API_KEY="",
    APP_ENV="development",
    ADMIN_EMAIL="admin@example.com",
    ADMIN_PASSWORD="admin123",
    STATIC_DIR="",
)

import pytest
from fastapi.testclient import TestClient

from app.core import ratelimit
from app.llm import get_llm
from app.llm.base import LLMError
from app.main import app


class FakeLLM:
    def __init__(self, error: LLMError | None = None):
        self.error = error
        self.prompts: list[str] = []

    def generate_structured(self, prompt, schema, *, system):
        self.prompts.append(prompt)
        if self.error:
            raise self.error
        data = {"summary": ["ringkas"], "topics": ["t"], "decisions": [], "sentiment": "Netral",
                "action_items": [{"person": "Sarah", "task": "desain", "priority": "TINGGI"}]}
        return schema.model_validate(data)

    def transcribe(self, audio, mime_type, instruction):
        return "Alex: halo"

    async def stream(self, prompt, *, system):
        self.prompts.append(prompt)
        if self.error:
            raise self.error
        yield "jawaban"


@pytest.fixture
def client():
    ratelimit.reset()
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def auth(client):
    res = client.post("/api/auth/login", json={"email": "admin@example.com", "password": "admin123"})
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


@pytest.fixture
def use_llm():
    def apply(llm: FakeLLM) -> FakeLLM:
        app.dependency_overrides[get_llm] = lambda: llm
        return llm

    return apply
