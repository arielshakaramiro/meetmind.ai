"""Ukur kualitas ekstraksi. Jalankan dari folder backend: python -m eval.run_eval"""
import json
import sys
from datetime import date
from pathlib import Path

from app.core.config import settings
from app.llm import get_llm
from app.llm.base import LLMError
from app.services.analysis import analyze
from eval.metrics import count_matches, scores, similar


def same_action(gold: dict, predicted: dict) -> bool:
    return gold["person"].lower() == predicted["person"].lower() and similar(gold["task"], predicted["task"])


def main() -> int:
    llm = get_llm()
    if llm is None:
        print("Isi minimal satu API key AI dulu; mode demo tidak bisa dievaluasi.")
        return 1
    dataset = Path(__file__).with_name("dataset.jsonl").read_text(encoding="utf-8").splitlines()
    totals = {"action_items": [0, 0, 0], "decisions": [0, 0, 0]}  # hits, gold, predicted
    failed = []
    for line in dataset:
        case = json.loads(line)
        try:
            result = analyze(llm, case["transcript"], date(2026, 1, 5))
        except LLMError as exc:
            failed.append(case["id"])
            print(f"{case['id']}: gagal ({exc})")
            continue
        predictions = {
            "action_items": [a.model_dump() for a in result.action_items],
            "decisions": [d.text for d in result.decisions],
        }
        for key, match in (("action_items", same_action), ("decisions", similar)):
            totals[key][0] += count_matches(case[key], predictions[key], match)
            totals[key][1] += len(case[key])
            totals[key][2] += len(predictions[key])
    report = {
        "model": settings.llm_models,
        "cases": len(dataset) - len(failed),
        "failed": failed,
        **{key: scores(*values) for key, values in totals.items()},
    }
    print(json.dumps(report, indent=2))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
