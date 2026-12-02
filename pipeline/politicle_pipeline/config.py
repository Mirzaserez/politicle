"""Settings from environment variables (GitHub Secrets in Actions, a local .env you never commit)."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from .tiers import TIERS_LOW_TO_HIGH

REPO_ROOT = Path(__file__).resolve().parents[2]
DRAFTS_DIR = REPO_ROOT / "questions" / "drafts"
BRIEF_TEMPLATE = REPO_ROOT / "pipeline" / "prompts" / "drafting-brief.md"

PROMPTS_PER_DAY = 5
BUFFER_DAYS = 14
# Wikimedia requires a User-Agent with contact details and throttles clients without one
# (HTTP 429 on every pageview call). The public repo URL is the contact; no personal details.
USER_AGENT = "PoliticleContentPipeline/0.1 (https://github.com/Mirzaserez/politicle)"

SHEET_COLUMNS = [
    "prompt_id",
    "date",
    "prompt_text",
    "answer",
    "aliases",
    "tier",
    "hint",
    "source_url",
    "context_note",
    "status",
]
# Status dropdown in the sheet. Only `approved` is served; `denied` rows are ignored everywhere.
STATUSES = {"draft", "approved", "denied"}
# Unbreakable rule: every prompt has at least as many valid answers as there are rarity tiers (6).
# Validation, check-draft and the website all refuse a prompt below this, whatever its status.
MIN_ANSWERS = len(TIERS_LOW_TO_HIGH)


@dataclass(frozen=True)
class SheetConfig:
    sheet_id: str
    tab: str
    service_account_json: str


def sheet_config() -> SheetConfig:
    sheet_id = os.environ.get("GOOGLE_SHEET_ID", "").strip()
    raw = os.environ.get("GOOGLE_SERVICE_ACCOUNT_JSON", "").strip()
    path = os.environ.get("GOOGLE_SERVICE_ACCOUNT_FILE", "").strip()
    if not raw and path:
        raw = Path(path).read_text(encoding="utf-8")
    if not sheet_id or not raw:
        raise SystemExit("Set GOOGLE_SHEET_ID and GOOGLE_SERVICE_ACCOUNT_JSON (or GOOGLE_SERVICE_ACCOUNT_FILE).")
    return SheetConfig(sheet_id=sheet_id, tab=os.environ.get("GOOGLE_SHEET_TAB", "Questions"), service_account_json=raw)
