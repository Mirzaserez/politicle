"""Google Sheet access through a service account with edit rights (pipeline only)."""

from __future__ import annotations

import json

from .config import SHEET_COLUMNS, sheet_config
from .rows import Row, rows_from_table


def _worksheet():
    import gspread  # imported lazily so tests and local drafting run without it

    cfg = sheet_config()
    client = gspread.service_account_from_dict(json.loads(cfg.service_account_json))
    return client.open_by_key(cfg.sheet_id).worksheet(cfg.tab)


def read_rows() -> list[Row]:
    ws = _worksheet()
    table = ws.get_all_values()
    header = [h.strip().lower().replace(" ", "_") for h in (table[0] if table else [])]
    if header[: len(SHEET_COLUMNS)] != SHEET_COLUMNS:
        raise SystemExit(f"Sheet header must be: {', '.join(SHEET_COLUMNS)}")
    return rows_from_table(table)


def update_cells(updates: list[tuple[Row, str, str]]) -> None:
    """Writes (row, column, value) changes in one batch. Never call this for approved rows."""
    if not updates:
        return
    from gspread.utils import rowcol_to_a1

    for row, _, _ in updates:
        if row.status == "approved":
            raise ValueError(f"Refusing to edit approved row {row.sheet_row}")
    ws = _worksheet()
    ws.batch_update(
        [{"range": rowcol_to_a1(row.sheet_row, SHEET_COLUMNS.index(col) + 1), "values": [[value]]} for row, col, value in updates],
        value_input_option="RAW",
    )


def append_rows(rows: list[Row]) -> None:
    _worksheet().append_rows([r.values() for r in rows], value_input_option="RAW")
