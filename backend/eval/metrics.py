"""Pencocokan prediksi vs label berbasis tumpang-tindih kata."""
import re

STOPWORDS = {"yang", "di", "ke", "untuk", "dan", "dengan", "akan", "pada", "tim", "kita"}


def tokens(text: str) -> set[str]:
    words = re.findall(r"\w+", text.lower())
    stems = (re.sub(r"(kan|nya)$", "", w) if len(w) > 5 else w for w in words)
    return {w for w in stems if w not in STOPWORDS}


def similar(a: str, b: str, threshold: float = 0.4) -> bool:
    x, y = tokens(a), tokens(b)
    return bool(x and y) and len(x & y) / len(x | y) >= threshold


def count_matches(gold: list, predicted: list, match) -> int:
    """Setiap label hanya boleh dipakai satu kali."""
    remaining = list(gold)
    hits = 0
    for item in predicted:
        for index, target in enumerate(remaining):
            if match(target, item):
                del remaining[index]
                hits += 1
                break
    return hits


def scores(hits: int, gold: int, predicted: int) -> dict[str, float]:
    precision = hits / predicted if predicted else float(gold == 0)
    recall = hits / gold if gold else float(predicted == 0)
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
    return {"precision": round(precision, 3), "recall": round(recall, 3), "f1": round(f1, 3)}
