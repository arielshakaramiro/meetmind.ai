import json
from pathlib import Path

from eval.metrics import count_matches, scores, similar


def test_similar_tolerates_small_wording_changes():
    assert similar("kirim laporan penjualan ke klien", "Kirimkan laporan penjualan kepada klien")
    assert not similar("kirim laporan", "hubungi vendor")


def test_count_matches_uses_each_label_once():
    assert count_matches(["a b"], ["a b", "a b"], similar) == 1
    assert scores(1, 1, 2) == {"precision": 0.5, "recall": 1.0, "f1": 0.667}


def test_dataset_is_well_formed():
    lines = (Path(__file__).parents[1] / "eval" / "dataset.jsonl").read_text(encoding="utf-8").splitlines()
    cases = [json.loads(line) for line in lines]
    assert len(cases) >= 20 and len({c["id"] for c in cases}) == len(cases)
    assert all(c["transcript"] and "action_items" in c and "decisions" in c for c in cases)
