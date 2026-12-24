from app.core.i18n import set_language, tr
from app.services.transcript import validate_transcript


def test_english_is_the_default_and_indonesian_is_opt_in():
    for header, expected in [(None, "yes"), ("fr-FR", "yes"), ("id", "ya"), ("id-ID,en;q=0.8", "ya")]:
        set_language(header)
        assert tr("yes", "ya") == expected
    set_language(None)


def test_api_errors_follow_the_request_language(client):
    body = {"email": "nobody@example.com", "password": "wrong-password"}
    english = client.post("/api/auth/login", json=body)
    indonesian = client.post("/api/auth/login", json=body, headers={"Accept-Language": "id"})
    assert english.json()["detail"] == "Wrong email or password"
    assert indonesian.json()["detail"] == "Email atau password salah"


def test_validation_messages_are_translated():
    set_language("en")
    assert "too short" in validate_transcript("hello", 100)
    set_language("id")
    assert "terlalu pendek" in validate_transcript("halo", 100)
    set_language(None)
