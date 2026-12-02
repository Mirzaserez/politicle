"""Local drafting with Claude Code (the partner's Claude Pro plan has no API access, so nothing here calls an LLM).

1. `brief`       draws the day's history count and regions, writes questions/drafts/<date>.brief.md
2. Claude Code   follows the brief and writes questions/drafts/<date>.json
3. `check-draft` checks the JSON against the content rules
4. `ingest`      randomises the order once and appends rows to the sheet with status `draft`

Draft JSON shape:
{
  "date": "YYYY-MM-DD",
  "prompts": [
    {
      "era": "modern" | "history",
      "region": "western" | "rest_of_world",
      "text": "...", "hint": "...", "source_url": "https://...", "context_note": "one line",
      "answers": [{"answer": "...", "aliases": ["..."], "tier": "President" | null}]
    }
  ]
}
"""

from __future__ import annotations

import datetime as dt
import json
import random
from pathlib import Path

from .config import BRIEF_TEMPLATE, DRAFTS_DIR, MIN_ANSWERS, PROMPTS_PER_DAY
from .ordering import assign_positions, prompt_id
from .rows import Row
from .tiers import PRESIDENT, parse_tier

# History prompts per day: 0 (20%), 1 (73%), 2 (7%). Max 2.
HISTORY_WEIGHTS = {0: 0.20, 1: 0.73, 2: 0.07}
MAX_HISTORY = 2
# Region split: 75% Western, 25% rest of world.
WESTERN_SHARE = 0.75
WESTERN = "Europe (including Russia), US, Canada, Australia, New Zealand"
MODERN_FROM_YEAR = 1990


def draw_day_plan(rng: random.Random) -> list[dict]:
    """Era and region for each of the day's prompts."""
    history = rng.choices(list(HISTORY_WEIGHTS), weights=list(HISTORY_WEIGHTS.values()))[0]
    eras = ["history"] * history + ["modern"] * (PROMPTS_PER_DAY - history)
    return [{"era": era, "region": "western" if rng.random() < WESTERN_SHARE else "rest_of_world"} for era in eras]


def write_brief(date: str, rng: random.Random | None = None) -> Path:
    dt.date.fromisoformat(date)
    plan = draw_day_plan(rng or random.SystemRandom())
    slots = "\n".join(
        f"{i}. era: **{p['era']}**{' (before 1990)' if p['era'] == 'history' else f' ({MODERN_FROM_YEAR} to today)'}, "
        f"region: **{p['region'].replace('_', ' ')}**"
        for i, p in enumerate(plan, start=1)
    )
    template = BRIEF_TEMPLATE.read_text(encoding="utf-8")
    brief = template.replace("{{DATE}}", date).replace("{{SLOTS}}", slots).replace("{{OUTPUT}}", f"questions/drafts/{date}.json")
    DRAFTS_DIR.mkdir(parents=True, exist_ok=True)
    out = DRAFTS_DIR / f"{date}.brief.md"
    out.write_text(brief, encoding="utf-8")
    return out


def check_draft(draft: dict) -> list[str]:
    """Content-rule problems in a draft. Empty list = OK."""
    problems: list[str] = []
    date = draft.get("date", "")
    try:
        dt.date.fromisoformat(date)
    except ValueError:
        problems.append(f"invalid date '{date}'")
    prompts = draft.get("prompts", [])
    if len(prompts) != PROMPTS_PER_DAY:
        problems.append(f"{len(prompts)} prompts; need exactly {PROMPTS_PER_DAY}")
    history = sum(1 for p in prompts if p.get("era") == "history")
    if history > MAX_HISTORY:
        problems.append(f"{history} history prompts; max {MAX_HISTORY}")
    for i, p in enumerate(prompts, start=1):
        where = f"prompt {i}"
        if p.get("era") not in ("modern", "history"):
            problems.append(f"{where}: era must be modern or history")
        if p.get("region") not in ("western", "rest_of_world"):
            problems.append(f"{where}: region must be western or rest_of_world")
        for key in ("text", "hint", "source_url", "context_note"):
            if not str(p.get(key, "")).strip():
                problems.append(f"{where}: '{key}' is empty")
        if not str(p.get("source_url", "")).startswith(("https://", "http://")):
            problems.append(f"{where}: source_url must be a URL")
        if "\n" in str(p.get("context_note", "")):
            problems.append(f"{where}: context_note must be one line")
        answers = p.get("answers", [])
        if len(answers) < MIN_ANSWERS:
            problems.append(f"{where}: {len(answers)} answer(s); every prompt needs at least {MIN_ANSWERS}, one per rarity tier. Pick a different prompt")
        tiers = [a.get("tier") for a in answers if a.get("tier")]
        for t in tiers:
            if not parse_tier(t):
                problems.append(f"{where}: unknown tier '{t}'")
        if tiers and len(tiers) == len(answers) and sum(1 for t in tiers if parse_tier(t) == PRESIDENT) != 1:
            problems.append(f"{where}: exactly one President answer required")
        names = [str(a.get("answer", "")).strip().lower() for a in answers]
        if len(set(names)) != len(names) or "" in names:
            problems.append(f"{where}: empty or duplicate answers")
    return problems


def draft_to_rows(draft: dict, rng: random.Random | None = None) -> list[Row]:
    """Rows with status `draft`. The day's order is decided here, once."""
    date = draft["date"]
    positions = assign_positions(len(draft["prompts"]), rng)
    rows: list[Row] = []
    for prompt, position in sorted(zip(draft["prompts"], positions), key=lambda pair: pair[1]):
        pid = prompt_id(date, position)
        for a in prompt["answers"]:
            rows.append(
                Row(
                    prompt_id=pid,
                    date=date,
                    prompt_text=prompt["text"].strip(),
                    answer=a["answer"].strip(),
                    aliases="|".join(x.strip() for x in a.get("aliases", []) if x.strip()),
                    tier=parse_tier(a["tier"]) if a.get("tier") else "",
                    hint=prompt["hint"].strip(),
                    source_url=(a.get("source_url") or prompt["source_url"]).strip(),
                    context_note=(a.get("context_note") or prompt["context_note"]).strip(),
                    status="draft",
                )
            )
    return rows


def load_draft(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))
