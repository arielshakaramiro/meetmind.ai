from datetime import date

from app.services.analysis import analyze
from app.services.transcript import speaker_stats, split_chunks, validate_transcript
from tests.conftest import FakeLLM


def test_speaker_stats_handles_timestamps_and_continuation_lines():
    text = "[00:01] Sarah: satu dua tiga\nlanjutan empat\nPembicara 1: lima"
    stats = speaker_stats(text)
    assert [(s.name, s.word_count) for s in stats] == [("Sarah", 5), ("Pembicara 1", 1)]


def test_speaker_stats_empty_without_labels():
    assert speaker_stats("rapat tanpa label pembicara sama sekali") == []


def test_validate_transcript_limits():
    assert validate_transcript("", 100)
    assert validate_transcript("kata " * 20, 50)
    assert validate_transcript("kata " * 20, 1000) is None


def test_split_chunks_preserves_text():
    text = ("Alex: halo semua\n" * 50) + "x " * 200
    chunks = split_chunks(text, 100)
    assert "".join(chunks) == text and max(map(len, chunks)) <= 100


def test_long_transcript_merges_and_dedupes():
    llm = FakeLLM()
    result = analyze(llm, "Alex: halo semua\n" * 3000, date(2026, 1, 1))
    assert len(llm.prompts) > 2
    assert len(result.action_items) == 1
