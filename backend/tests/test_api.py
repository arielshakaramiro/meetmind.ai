import json

import pytest

from app.core import ratelimit
from app.core.config import Settings
from app.llm.base import LLMError
from tests.conftest import FakeLLM

TRANSCRIPT = "Alex: Sarah tolong selesaikan desain sebelum Jumat ya.\nSarah: Siap, saya kerjakan."


def events(response):
    return [json.loads(line[6:]) for line in response.text.splitlines() if line.startswith("data: ")]


def test_analyze_saves_result_with_computed_speaker_stats(client, auth, use_llm):
    use_llm(FakeLLM())
    res = client.post("/api/apps/meetmind", json={"transcript": TRANSCRIPT}, headers=auth)
    assert res.status_code == 200
    body = res.json()
    assert body["participants"] == ["Alex", "Sarah"]
    assert body["action_items"][0]["priority"] == "tinggi"
    assert body["used_mock"] is False
    saved = client.get(f"/api/records/{body['record_id']}", headers=auth).json()
    assert saved["result"]["summary"] == ["ringkas"]
    assert saved["created_at"].endswith(("Z", "+00:00"))


@pytest.mark.parametrize("quota,code", [(True, 429), (False, 502)])
def test_llm_failure_is_reported_and_not_saved(client, auth, use_llm, quota, code):
    use_llm(FakeLLM(LLMError("gagal", quota=quota)))
    before = len(client.get("/api/records?limit=100", headers=auth).json())
    res = client.post("/api/apps/meetmind", json={"transcript": TRANSCRIPT}, headers=auth)
    assert res.status_code == code
    assert len(client.get("/api/records?limit=100", headers=auth).json()) == before


def test_demo_mode_is_flagged(client, auth):
    res = client.post("/api/apps/meetmind", json={"transcript": TRANSCRIPT}, headers=auth)
    assert res.json()["used_mock"] is True


def test_follow_up_question_keeps_context_and_history(client, auth, use_llm):
    llm = use_llm(FakeLLM())
    first = events(client.post("/api/chat/ask", headers=auth,
                               json={"transcript": TRANSCRIPT, "question": "siapa PIC?"}))
    thread_id = first[0]["thread_id"]
    second = client.post("/api/chat/ask", headers=auth,
                         json={"thread_id": thread_id, "question": "kapan?"})
    assert second.status_code == 200
    assert events(second)[-1]["event"] == "done"
    assert "User: siapa PIC?" in llm.prompts[-1] and "selesaikan desain" in llm.prompts[-1]


def test_chat_error_reaches_client(client, auth, use_llm):
    use_llm(FakeLLM(LLMError("kuota habis", quota=True)))
    res = client.post("/api/chat/ask", headers=auth, json={"transcript": TRANSCRIPT, "question": "?"})
    assert {"event": "error", "text": "kuota habis"} in events(res)


def test_users_cannot_read_each_others_data(client, auth, use_llm):
    use_llm(FakeLLM())
    record = client.post("/api/apps/meetmind", json={"transcript": TRANSCRIPT}, headers=auth).json()
    token = client.post("/api/auth/register", json={
        "email": "other@example.com", "password": "password123"}).json()["access_token"]
    other = {"Authorization": f"Bearer {token}"}
    assert client.get(f"/api/records/{record['record_id']}", headers=other).status_code == 404
    assert client.get("/api/admin/users", headers=other).status_code == 403
    assert "total_users" not in client.get("/api/admin/stats", headers=other).json()


def test_upload_rejects_wrong_type_and_large_file(client, auth, monkeypatch):
    bad = client.post("/api/apps/meetmind/upload_audio", headers=auth, files={"file": ("a.txt", b"x")})
    assert bad.status_code == 415
    monkeypatch.setattr("app.routers.apps.settings.MAX_AUDIO_MB", 0)
    big = client.post("/api/apps/meetmind/upload_audio", headers=auth, files={"file": ("a.mp3", b"x")})
    assert big.status_code == 413


def test_login_is_rate_limited(client):
    body = {"email": "admin@example.com", "password": "salah"}
    codes = [client.post("/api/auth/login", json=body).status_code for _ in range(11)]
    assert codes[-1] == 429


def test_production_refuses_weak_secrets():
    with pytest.raises(RuntimeError):
        Settings(_env_file=None, APP_ENV="production", SECRET_KEY="", ADMIN_PASSWORD="x" * 12).secure()
    with pytest.raises(RuntimeError):
        Settings(_env_file=None, APP_ENV="production", SECRET_KEY="k" * 40,
                 ADMIN_PASSWORD="admin123").secure()


def test_client_ip_uses_forwarded_header_only_on_vercel(monkeypatch):
    from types import SimpleNamespace

    request = SimpleNamespace(
        headers={"x-forwarded-for": "203.0.113.7, 10.0.0.1"}, client=SimpleNamespace(host="10.0.0.1")
    )
    monkeypatch.setattr(ratelimit, "ON_VERCEL", False)
    assert ratelimit.client_ip(request) == "10.0.0.1"
    monkeypatch.setattr(ratelimit, "ON_VERCEL", True)
    assert ratelimit.client_ip(request) == "203.0.113.7"


def test_postgres_url_uses_psycopg_driver():
    for url in ("postgres://u@h/db", "postgresql://u@h/db"):
        assert Settings(DATABASE_URL=url).sqlalchemy_url == "postgresql+psycopg://u@h/db"
