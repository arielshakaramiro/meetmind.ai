"""Pengolahan transkrip yang deterministik (tanpa LLM)."""
import re

from app.core.i18n import tr
from app.schemas.meetmind import SpeakerStat

MIN_WORDS = 10
# "[00:12] Sarah: halo" atau "Pembicara 1: halo"
SPEAKER_LINE = re.compile(
    r"^\s*(?:[\[(]?\d{1,2}:\d{2}(?::\d{2})?[\])]?\s*-?\s*)?"
    r"(?P<name>[^\W\d_][\w .'-]{0,39}?)\s*:\s+(?P<text>.+)$"
)
NOT_SPEAKERS = {"catatan", "agenda", "keputusan", "tanggal", "waktu", "note", "action item", "topik"}


def validate_transcript(text: str, max_chars: int) -> str | None:
    """Kembalikan pesan error, atau None bila valid."""
    if not text.strip():
        return tr("The transcript is empty. Add text or upload a recording.",
                  "Transkrip kosong. Masukkan teks atau upload rekaman.")
    words = len(text.split())
    if words < MIN_WORDS:
        return tr(f"The text is too short ({words} words). Use at least {MIN_WORDS}.",
                  f"Teks terlalu pendek ({words} kata). Minimal {MIN_WORDS} kata.")
    if len(text) > max_chars:
        return tr(f"The transcript is too long (maximum {max_chars:,} characters).",
                  f"Transkrip terlalu panjang (maksimal {max_chars:,} karakter).")
    return None


def speaker_stats(text: str) -> list[SpeakerStat]:
    """Hitung porsi bicara dari label "Nama:". Baris tanpa label ikut pembicara sebelumnya."""
    counts: dict[str, int] = {}
    current: str | None = None
    for line in text.splitlines():
        match = SPEAKER_LINE.match(line)
        if match and match["name"].lower() not in NOT_SPEAKERS:
            current = match["name"].strip()
            counts[current] = counts.get(current, 0) + len(match["text"].split())
        elif current and line.strip():
            counts[current] += len(line.split())
    total = sum(counts.values())
    if not total:
        return []
    return [
        SpeakerStat(name=name, word_count=n, percentage=round(n * 100 / total, 1))
        for name, n in sorted(counts.items(), key=lambda item: -item[1])
    ]


def split_chunks(text: str, max_chars: int = 24_000) -> list[str]:
    """Pecah transkrip panjang di batas baris."""
    chunks: list[str] = []
    buffer = ""
    for line in text.splitlines(keepends=True):
        while len(line) > max_chars:  # satu baris raksasa
            if buffer:
                chunks.append(buffer)
                buffer = ""
            cut = line.rfind(" ", 0, max_chars) + 1 or max_chars
            chunks.append(line[:cut])
            line = line[cut:]
        if buffer and len(buffer) + len(line) > max_chars:
            chunks.append(buffer)
            buffer = ""
        buffer += line
    if buffer:
        chunks.append(buffer)
    return chunks
