"""Validates the question sheet against the spec. Errors block; warnings inform.

Strictness by status: `approved` rows must be complete. `draft` rows only get warnings for
fields the pipeline fills later (tier). `denied` rows are ignored. The minimum answer count
(MIN_ANSWERS = number of tiers) is an error for every prompt, whatever its status.
"""

from __future__ import annotations

import datetime as dt
from collections import defaultdict
from dataclasses import dataclass

from .config import BUFFER_DAYS, MIN_ANSWERS, PROMPTS_PER_DAY, STATUSES
from .rows import PROMPT_ID, Row, group_by_prompt, normalize
from .tiers import PRESIDENT, parse_tier


@dataclass(frozen=True)
class Issue:
    level: str  # "error" | "warning"
    where: str
    message: str

    def __str__(self) -> str:
        return f"{self.level.upper()} [{self.where}] {self.message}"


def _valid_date(value: str) -> bool:
    try:
        dt.date.fromisoformat(value)
        return True
    except ValueError:
        return False


def validate_prompt(prompt_id: str, group: list[Row]) -> list[Issue]:
    issues: list[Issue] = []
    strict = any(r.status == "approved" for r in group)

    def err(msg: str, strict_only: bool = False) -> None:
        level = "error" if (strict or not strict_only) else "warning"
        issues.append(Issue(level, prompt_id or "(no prompt_id)", msg))

    m = PROMPT_ID.match(prompt_id)
    if not m:
        err("prompt_id must be YYYYMMDD-N with N = position 1-5")
    first = group[0]
    if not _valid_date(first.date):
        err(f"invalid date '{first.date}'")
    elif m and m.group(1) != first.date.replace("-", ""):
        err("prompt_id date does not match the date column")
    if m and not 1 <= int(m.group(2)) <= PROMPTS_PER_DAY:
        err(f"position must be 1-{PROMPTS_PER_DAY}")

    for col in ("date", "prompt_text", "hint", "source_url", "context_note"):
        if len({getattr(r, col) for r in group}) > 1 and col in ("date", "prompt_text", "hint"):
            err(f"'{col}' differs between rows of the same prompt")
        if not getattr(first, col):
            err(f"'{col}' is empty")

    statuses = {r.status for r in group}
    if len(statuses) > 1:
        err(f"rows of one prompt have mixed statuses: {sorted(statuses)}")
    for r in group:
        if r.status not in STATUSES:
            err(f"row {r.sheet_row}: unknown status '{r.status}'")
        if not r.answer:
            err(f"row {r.sheet_row}: empty answer")
        if r.source_url and not r.source_url.startswith(("https://", "http://")):
            err(f"row {r.sheet_row}: source_url must be a URL")
        if "\n" in r.context_note:
            err(f"row {r.sheet_row}: context_note must be one line")
        if r.tier and not parse_tier(r.tier):
            err(f"row {r.sheet_row}: unknown tier '{r.tier}'")
        if not r.tier:
            err(f"row {r.sheet_row}: tier is empty", strict_only=True)

    if len(group) < MIN_ANSWERS:
        err(f"{len(group)} answer(s); every prompt needs at least {MIN_ANSWERS} (one per rarity tier). Replace this prompt")
    presidents = sum(1 for r in group if parse_tier(r.tier) == PRESIDENT)
    if presidents != 1 and all(r.tier for r in group):
        err(f"exactly one President answer required (found {presidents})")

    seen: dict[str, str] = {}
    for r in group:
        for name in [r.answer, *r.alias_list]:
            key = normalize(name)
            if key in seen and seen[key] != r.answer:
                err(f"'{name}' is accepted for both '{seen[key]}' and '{r.answer}'")
            seen.setdefault(key, r.answer)
    return issues


def validate_rows(rows: list[Row], today: dt.date | None = None, require_buffer: bool = False) -> list[Issue]:
    live = [r for r in rows if r.status != "denied"]
    groups = group_by_prompt(live)
    issues = [i for pid, g in groups.items() for i in validate_prompt(pid, g)]

    by_date: dict[str, list[str]] = defaultdict(list)
    for pid, g in groups.items():
        by_date[g[0].date].append(pid)
    for date, pids in sorted(by_date.items()):
        if len(pids) > PROMPTS_PER_DAY:
            issues.append(Issue("error", date, f"{len(pids)} prompts; a day has exactly {PROMPTS_PER_DAY}"))
        positions = [p.split("-")[-1] for p in pids]
        if len(set(positions)) != len(positions):
            issues.append(Issue("error", date, "duplicate prompt positions"))
        approved = [p for p in pids if groups[p][0].status == "approved"]
        if 0 < len(approved) < PROMPTS_PER_DAY:
            issues.append(Issue("warning", date, f"only {len(approved)}/{PROMPTS_PER_DAY} prompts approved: the day will not be served"))

    days = buffer_days(rows, today or dt.date.today())
    level = "error" if require_buffer and days < BUFFER_DAYS else "warning" if days < BUFFER_DAYS else None
    if level:
        issues.append(Issue(level, "buffer", f"{days} complete approved day(s) ahead; target is {BUFFER_DAYS} ({BUFFER_DAYS * PROMPTS_PER_DAY} prompts)"))
    return issues


def buffer_days(rows: list[Row], today: dt.date) -> int:
    """Consecutive days from `today` with all 5 prompts approved."""
    approved: dict[str, set[str]] = defaultdict(set)
    for r in rows:
        if r.status == "approved":
            approved[r.date].add(r.prompt_id)
    days, day = 0, today
    while len(approved.get(day.isoformat(), ())) == PROMPTS_PER_DAY:
        days += 1
        day += dt.timedelta(days=1)
    return days


def run(require_buffer: bool = False) -> int:
    from . import sheet

    issues = validate_rows(sheet.read_rows(), require_buffer=require_buffer)
    for issue in issues:
        print(issue)
    errors = sum(1 for i in issues if i.level == "error")
    print(f"Validation: {errors} error(s), {len(issues) - errors} warning(s).")
    return 1 if errors else 0
