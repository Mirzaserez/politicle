import datetime as dt
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from politicle_pipeline.aliases import merged_aliases  # noqa: E402
from politicle_pipeline.drafting import HISTORY_WEIGHTS, check_draft, draft_to_rows, draw_day_plan  # noqa: E402
from politicle_pipeline.rows import Row, read_csv, sheet_order  # noqa: E402
from politicle_pipeline.tiering import assign_tiers, plan_updates  # noqa: E402
from politicle_pipeline.validate import buffer_days, validate_rows  # noqa: E402

SAMPLE = Path(__file__).resolve().parents[2] / "questions" / "sample" / "sample-puzzle.csv"


def test_sample_puzzle_is_valid():
    rows = read_csv(SAMPLE)
    issues = [i for i in validate_rows(rows, today=dt.date(2026, 12, 1)) if i.level == "error"]
    assert issues == []
    assert buffer_days(rows, dt.date(2026, 12, 1)) == 3


def test_validation_catches_two_presidents():
    rows = read_csv(SAMPLE)
    for r in rows:
        if r.prompt_id == "20261201-1":
            r.tier = "President"
    errors = [i for i in validate_rows(rows, today=dt.date(2026, 12, 1)) if i.level == "error"]
    assert any("exactly one President" in i.message for i in errors)


def test_assign_tiers_one_president_rarest_first():
    plan = assign_tiers({"A": 10, "B": 500, "C": 50, "D": 5000, "E": 100, "F": 99999})
    assert plan.tiers["A"] == "President"
    assert list(plan.tiers.values()).count("President") == 1
    assert plan.tiers["F"] == "Citizen"
    assert plan.tiers["C"] == "Prime Minister"


def test_assign_tiers_tie_drops_to_prime_minister_and_flags():
    plan = assign_tiers({"A": 10, "B": 10, "C": 1000})
    assert sorted(plan.tiers.values()) == ["Citizen", "President", "Prime Minister"]
    assert plan.flags


def test_tiering_skips_tiered_and_approved_prompts():
    rows = [
        Row(prompt_id="20261201-1", date="2026-12-01", answer="A", status="draft"),
        Row(prompt_id="20261201-1", date="2026-12-01", answer="B", status="draft"),
        Row(prompt_id="20261201-2", date="2026-12-01", answer="C", status="draft", tier="Mayor"),
        Row(prompt_id="20261201-2", date="2026-12-01", answer="D", status="draft"),
        Row(prompt_id="20261201-3", date="2026-12-01", answer="E", status="approved"),
        Row(prompt_id="20261201-3", date="2026-12-01", answer="F", status="approved"),
    ]
    updates, _ = plan_updates(rows, lambda name: {"A": 1, "B": 2}.get(name, 3))
    assert {(r.answer, v) for r, _, v in updates} == {("A", "President"), ("B", "Prime Minister")}


def test_merged_aliases_dedupes():
    row = Row(answer="Czech Republic", aliases="Czechia")
    assert merged_aliases(row, ["Czech Republic", "czechia", "Česko"]) == "Czechia|Česko"


def test_day_plan_history_odds_and_max():
    rng = random.Random(1)
    counts = {0: 0, 1: 0, 2: 0}
    for _ in range(20000):
        counts[sum(p["era"] == "history" for p in draw_day_plan(rng))] += 1
    for k, w in HISTORY_WEIGHTS.items():
        assert abs(counts[k] / 20000 - w) < 0.02


def test_draft_roundtrip_assigns_unique_positions():
    prompt = {
        "era": "modern",
        "region": "western",
        "text": "Q",
        "hint": "H",
        "source_url": "https://example.org",
        "context_note": "Note",
        "answers": [{"answer": "X", "aliases": [], "tier": None}, {"answer": "Y", "aliases": ["Why"], "tier": None}]
        + [{"answer": f"Z{i}", "aliases": [], "tier": None} for i in range(4)],
    }
    draft = {"date": "2026-12-01", "prompts": [dict(prompt, text=f"Q{i}") for i in range(5)]}
    assert check_draft(draft) == []
    rows = draft_to_rows(draft, random.Random(3))
    assert sorted({r.prompt_id for r in rows}) == [f"20261201-{n}" for n in range(1, 6)]
    assert all(r.status == "draft" for r in rows)


def test_check_draft_rejects_three_history_prompts():
    p = {"era": "history", "region": "western", "text": "Q", "hint": "H", "source_url": "https://x.org", "context_note": "N",
         "answers": [{"answer": a} for a in "ABCDEF"]}
    draft = {"date": "2026-12-01", "prompts": [p, p, p, dict(p, era="modern"), dict(p, era="modern")]}
    assert any("history" in problem for problem in check_draft(draft))


def test_validation_rejects_prompt_with_fewer_answers_than_tiers():
    rows = [r for r in read_csv(SAMPLE) if not (r.prompt_id == "20261201-1" and r.tier == "Citizen")]
    for status in ("approved", "draft"):
        for r in rows:
            if r.prompt_id == "20261201-1":
                r.status = status
        errors = [i for i in validate_rows(rows, today=dt.date(2026, 12, 1)) if i.level == "error"]
        assert any(i.where == "20261201-1" and "at least 6" in i.message for i in errors), status


def test_check_draft_rejects_five_answers():
    p = {"era": "modern", "region": "western", "text": "Q", "hint": "H", "source_url": "https://x.org", "context_note": "N",
         "answers": [{"answer": a} for a in "ABCDE"]}
    draft = {"date": "2026-12-01", "prompts": [dict(p, text=f"Q{i}") for i in range(5)]}
    assert any("at least 6" in problem for problem in check_draft(draft))


def test_denied_rows_are_ignored():
    rows = read_csv(SAMPLE) + [Row(prompt_id="20261201-9", date="2026-12-01", answer="X", status="denied")]
    assert [i for i in validate_rows(rows, today=dt.date(2026, 12, 1)) if i.level == "error"] == []


def test_sheet_order_is_date_prompt_then_rarity():
    rows = [
        Row(prompt_id="20261202-1", date="2026-12-02", answer="A", tier="Citizen"),
        Row(prompt_id="20261201-2", date="2026-12-01", answer="B", tier="President"),
        Row(prompt_id="20261201-2", date="2026-12-01", answer="C", tier=""),
        Row(prompt_id="20261201-2", date="2026-12-01", answer="D", tier="Citizen"),
        Row(prompt_id="20261201-1", date="2026-12-01", answer="E", tier="Mayor"),
        Row(prompt_id="20261201-2", date="2026-12-01", answer="F", tier="Prime Minister"),
    ]
    assert [r.answer for r in sorted(rows, key=sheet_order)] == ["E", "D", "F", "B", "C", "A"]
