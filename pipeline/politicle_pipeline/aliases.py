"""Adds Wikidata English label and aliases to the `aliases` column of non-approved rows."""

from __future__ import annotations

from .rows import Row, normalize

MAX_ALIAS_LENGTH = 80


def merged_aliases(row: Row, found: list[str]) -> str:
    """Existing aliases first, then new ones; skips duplicates of the answer or each other."""
    seen = {normalize(row.answer)}
    out = []
    for alias in row.alias_list + found:
        key = normalize(alias)
        if key and key not in seen and len(alias) <= MAX_ALIAS_LENGTH and "|" not in alias:
            seen.add(key)
            out.append(alias.strip())
    return "|".join(out)


def run() -> None:
    from . import sheet, wiki

    updates = []
    for row in sheet.read_rows():
        if row.status in ("approved", "rejected") or not row.answer:
            continue
        article = wiki.resolve_article(row.answer)
        if not article or not article[1]:
            continue
        merged = merged_aliases(row, [article[0], *wiki.wikidata_aliases(article[1])])
        if merged != row.aliases:
            updates.append((row, "aliases", merged))
    sheet.update_cells(updates)
    print(f"Aliases: {len(updates)} row(s) updated.")
