"""Question-store rows: one per valid answer. Column spec: questions/README.md."""

from __future__ import annotations

import csv
import re
from collections import OrderedDict
from dataclasses import dataclass, field, fields
from pathlib import Path

from .config import SHEET_COLUMNS
from .tiers import TIERS_LOW_TO_HIGH

PROMPT_ID = re.compile(r"^(\d{8})-([1-9])$")


@dataclass
class Row:
    prompt_id: str = ""
    date: str = ""
    prompt_text: str = ""
    answer: str = ""
    aliases: str = ""
    tier: str = ""
    hint: str = ""
    source_url: str = ""
    context_note: str = ""
    status: str = ""
    # 1-based sheet row number (header = row 1). 0 for rows not in the sheet yet.
    sheet_row: int = field(default=0, compare=False)

    @property
    def alias_list(self) -> list[str]:
        return [a.strip() for a in self.aliases.split("|") if a.strip()]

    def values(self) -> list[str]:
        return [getattr(self, c) for c in SHEET_COLUMNS]


def rows_from_table(table: list[list[str]]) -> list[Row]:
    if not table:
        return []
    header = [h.strip().lower().replace(" ", "_") for h in table[0]]
    known = {f.name for f in fields(Row)}
    out = []
    for number, cells in enumerate(table[1:], start=2):
        if not any(c.strip() for c in cells):
            continue
        data = {h: (cells[i].strip() if i < len(cells) else "") for i, h in enumerate(header) if h in known}
        out.append(Row(**data, sheet_row=number))
    return out


def read_csv(path: Path) -> list[Row]:
    with path.open(newline="", encoding="utf-8") as f:
        return rows_from_table(list(csv.reader(f)))


def group_by_prompt(rows: list[Row]) -> "OrderedDict[str, list[Row]]":
    groups: OrderedDict[str, list[Row]] = OrderedDict()
    for r in rows:
        groups.setdefault(r.prompt_id, []).append(r)
    return groups


def sheet_order(row: Row) -> tuple:
    """Sheet order: by date, then prompt, then rarity ascending (Citizen first, President last).

    Unknown or empty tiers go after President, so untiered drafts sit at the end of their prompt.
    """
    rank = TIERS_LOW_TO_HIGH.index(row.tier) if row.tier in TIERS_LOW_TO_HIGH else len(TIERS_LOW_TO_HIGH)
    return (row.date, row.prompt_id, rank, row.answer.lower())


def normalize(text: str) -> str:
    """Same idea as website/src/game/matching.ts normalize(): for duplicate checks."""
    import unicodedata

    t = unicodedata.normalize("NFKD", text)
    t = "".join(c for c in t if not unicodedata.combining(c)).lower().replace("&", " and ")
    t = re.sub(r"['’`.]", "", t)
    t = re.sub(r"[^a-z0-9]+", " ", t).strip()
    return re.sub(r"^the ", "", t)
