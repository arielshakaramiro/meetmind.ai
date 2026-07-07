"""
Service MeetMind — analisis transkrip rapat & Audio via Gemini.
"""
import json
import time
from app.core.config import settings

MIN_WORDS = 10  # Diperkecil karena mungkin rekaman tes cuma sebentar

SYSTEM_PROMPT = """
Kamu adalah asisten AI yang ahli menganalisis rapat.
Tugasmu adalah mengekstrak informasi penting dari transkrip dan menghasilkan output terstruktur.

Instruksi penting:
1. Ringkasan harus 3-5 poin, padat, informatif, dan ditulis dalam Bahasa Indonesia
2. Action items HARUS punya assignee. Jika tidak jelas, gunakan "Unassigned"
3. Deadline ditulis apa adanya dari transkrip
4. Prioritas action items: "tinggi", "sedang", "rendah"
5. Keputusan adalah hal yang secara eksplisit disetujui
6. Deteksi sentimen/vibe rapat secara keseluruhan (contoh: "Kolaboratif", "Tegang", "Positif", "Netral", "Produktif")
7. Hitung perkiraan jumlah kata (atau porsi bicara) untuk tiap pembicara. Berikan estimasi persentase keterlibatan tiap orang.
"""

SCHEMA_GUIDE = """
Output harus JSON HANYA dengan struktur ini:
{
  "summary": ["poin 1", "poin 2"],
  "topics": ["topik 1"],
  "decisions": [{"text": "keputusan", "context": "alasan"}],
  "action_items": [{"person": "nama", "task": "tugas", "deadline": "kapan", "priority": "tinggi/sedang/rendah"}],
  "participants": ["nama1"],
  "meeting_date": "YYYY-MM-DD atau null",
  "estimated_duration": "30 menit atau null",
  "sentiment": "Kolaboratif",
  "speaker_stats": [{"name": "Alex", "word_count": 120, "percentage": 60.5}, {"name": "Sarah", "word_count": 80, "percentage": 39.5}]
}
"""

def validate_transcript(text: str) -> tuple[bool, str]:
    if not text or not text.strip():
        return False, "Transkrip kosong. Masukkan transkrip atau upload rekaman."
    words = len(text.split())
    if words < MIN_WORDS:
        return False, f"Teks terlalu pendek ({words} kata). Minimal {MIN_WORDS} kata."
    return True, ""


def _mock_result(transcript: str) -> dict:
    word_count = len(transcript.split())
    return {
        "summary": ["Planning rapat untuk product launch disepakati", "Pemilihan tech stack React dan Node.js"],
        "topics": ["Product Launch", "Tech Stack Selection"],
        "decisions": [{"text": "Menggunakan React dan Node.js", "context": "Infrastruktur existing"}],
        "action_items": [
            {"person": "Sarah", "task": "Finalize design mockup", "deadline": "Jumat", "priority": "tinggi"},
            {"person": "David", "task": "Setup backend infrastructure", "deadline": "3 hari", "priority": "tinggi"}
        ],
        "participants": ["Alex", "Sarah", "David"],
        "meeting_date": None,
        "estimated_duration": "30 menit",
        "sentiment": "Kolaboratif & Positif",
        "speaker_stats": [
            {"name": "Alex", "word_count": int(word_count * 0.4), "percentage": 40.0},
            {"name": "Sarah", "word_count": int(word_count * 0.35), "percentage": 35.0},
            {"name": "David", "word_count": int(word_count * 0.25), "percentage": 25.0}
        ]
    }

def analyze_transcript(transcript: str, api_key: str) -> tuple[dict, bool]:
    if not api_key:
        return _mock_result(transcript), True

    try:
        import google.generativeai as genai
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel(
            model_name=settings.GEMINI_MODEL,
            generation_config={"response_mime_type": "application/json"}
        )
        prompt = f"{SYSTEM_PROMPT}\n\n{SCHEMA_GUIDE}\n\nTranskrip Rapat:\n{transcript}"

        try:
            response = model.generate_content(prompt)
            data = json.loads(response.text)
            return data, False
        except Exception as e:
            err = str(e).lower()
            if "429" in err or "quota" in err or "exceeded" in err:
                return _mock_result(transcript), True
            raise
    except Exception:
        return _mock_result(transcript), True

# --- FITUR BARU: Transcribe Audio via Gemini ---
def transcribe_audio(audio_bytes: bytes, mime_type: str, api_key: str) -> str:
    """Mengubah audio menjadi transkrip menggunakan Gemini Multimodal."""
    if not api_key:
        return "[Hasil rekaman demo]\n\nAlex: Halo semuanya, mari kita mulai meeting hari ini.\nSarah: Baik, saya sudah siap.\nDavid: Sama, saya juga siap."

    try:
        import google.generativeai as genai
        import os
        import tempfile

        genai.configure(api_key=api_key)

        # Simpan file sementara agar bisa di-upload ke Gemini File API
        with tempfile.NamedTemporaryFile(delete=False, suffix=".webm") as tmp:
            tmp.write(audio_bytes)
            tmp_path = tmp.name

        audio_file = None
        try:
            # Upload ke Gemini
            audio_file = genai.upload_file(path=tmp_path, mime_type=mime_type)

            # Request transkripsi
            model = genai.GenerativeModel(model_name=settings.GEMINI_MODEL)
            response = model.generate_content([
                "Buatkan transkripsi lengkap dari rekaman rapat ini. Jika memungkinkan, bedakan pembicara sebagai Pembicara 1, Pembicara 2, dst. Jangan merangkum, tulis apa adanya.",
                audio_file
            ])

            return response.text
        finally:
            os.unlink(tmp_path)
            # Hapus file dari server Google setelah selesai
            if audio_file:
                try:
                    genai.delete_file(audio_file.name)
                except Exception:
                    pass

    except Exception as e:
        if "quota" in str(e).lower() or "429" in str(e).lower():
            return "[Hasil rekaman demo - Quota Habis]\n\nAlex: Mari kita mulai rapatnya."
        raise ValueError(f"Gagal mentranskripsi audio: {str(e)}")

# --- FITUR BARU: Q&A Chat ---
import asyncio
async def ask_question_stream(transcript_text: str, question: str, api_key: str):
    if not api_key:
        mock = "Berdasarkan transkrip rapat tersebut, informasi spesifik yang Anda tanyakan tidak ditemukan atau rapat berjalan dengan sangat lancar."
        for chunk in mock.split(" "):
            yield chunk + " "
            await asyncio.sleep(0.05)
        return

    import google.generativeai as genai
    genai.configure(api_key=api_key)
    model = genai.GenerativeModel(model_name=settings.GEMINI_MODEL)

    prompt = f"Anda adalah asisten rapat. Jawab pertanyaan user berdasarkan transkrip berikut.\n\nTRANSKRIP:\n{transcript_text[:50000]}\n\nPertanyaan: {question}\nJawaban:"

    try:
        response = model.generate_content(prompt, stream=True)
        for chunk in response:
            if chunk.text:
                yield chunk.text
                await asyncio.sleep(0.01)
    except Exception as e:
        err = str(e).lower()
        if "429" in err or "quota" in err or "exceeded" in err:
            mock = "Berdasarkan transkrip rapat (demo mode), pertanyaan Anda terjawab."
            for chunk in mock.split(" "):
                yield chunk + " "
                await asyncio.sleep(0.05)
            return
        raise e
