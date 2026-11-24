"""Auto-tiering by Wikipedia pageviews: fewer views = rarer = higher tier.

Order of authority (CLAUDE.md): pageviews first, the LLM adjusts edge cases (locally in
Claude Code, on prompts this step flags), then human review. Live player data never
overrides tiers. Only untiered draft prompts are touched; approved rows are never changed.
"""

from __future__ import annotations

from dataclasses import dataclass

from .rows import Row, group_by_prompt
from .tiers import PRESIDENT, TIERS_LOW_TO_HIGH

# Below President, from rarest to most viewed.
LOWER_TIERS_RARE_FIRST = list(reversed(TIERS_LOW_TO_HIGH[:-1]))  # PM, Minister, Mayor, Councillor, Citizen


@dataclass
class TierPlan:
    tiers: dict[str, str]
    flags: list[str]


def assign_tiers(views: dict[str, int]) -> TierPlan:
    """Maps answer -> tier from pageviews.

    - Exactly one President: the least viewed answer.
    - Rarity tie rule: if several answers tie for least viewed, one stays President and the
      rest drop to Prime Minister; the tie is flagged for human review.
    - The rest spread by rank from Prime Minister (rarest) down to Citizen (most viewed).
    """
    flags: list[str] = []
    ordered = sorted(views.items(), key=lambda kv: (kv[1], kv[0]))
    if not ordered:
        return TierPlan({}, flags)
    tiers = {ordered[0][0]: PRESIDENT}
    rest = ordered[1:]
    if rest and rest[0][1] == ordered[0][1]:
        flags.append(f"Pageview tie for President between '{ordered[0][0]}' and '{rest[0][0]}': review")
    m = len(rest)
    for rank, (name, _) in enumerate(rest):
        index = 0 if m == 1 else round(rank * (len(LOWER_TIERS_RARE_FIRST) - 1) / (m - 1))
        tiers[name] = LOWER_TIERS_RARE_FIRST[index]
    return TierPlan(tiers, flags)


def plan_updates(rows: list[Row], lookup_views) -> tuple[list[tuple[Row, str, str]], list[str]]:
    """Returns (row, 'tier', value) updates plus review flags.

    Only prompts whose rows are all `draft` with every tier empty are tiered. Once any tier is
    set (by pageviews, the LLM edge-case pass, an author or a reviewer), later runs leave the
    prompt alone, so manual adjustments are never overwritten.

    `lookup_views(answer_name) -> int | None` returns None when no Wikipedia article was found.
    """
    updates: list[tuple[Row, str, str]] = []
    flags: list[str] = []
    for prompt_id, group in group_by_prompt(rows).items():
        if any(r.status != "draft" or r.tier for r in group):
            continue
        views: dict[str, int] = {}
        missing = []
        for r in group:
            v = lookup_views(r.answer)
            if v is None:
                missing.append(r.answer)
            else:
                views[r.answer] = v
        if missing:
            # Partial data would rank the wrong answers: leave the whole prompt to hand tiering.
            flags.append(f"{prompt_id}: no Wikipedia article for {', '.join(missing)}; tier this prompt by hand")
            continue
        plan = assign_tiers(views)
        flags += [f"{prompt_id}: {f}" for f in plan.flags]
        for r in group:
            new = plan.tiers.get(r.answer)
            if new:
                updates.append((r, "tier", new))
    return updates, flags


def run() -> None:
    from . import sheet, wiki

    cache: dict[str, int | None] = {}

    def lookup(name: str) -> int | None:
        if name not in cache:
            article = wiki.resolve_article(name)
            cache[name] = wiki.pageviews(article[0]) if article else None
        return cache[name]

    rows = sheet.read_rows()
    updates, flags = plan_updates(rows, lookup)
    sheet.update_cells(updates)
    print(f"Tiering: {len(updates)} tier cell(s) updated.")
    for f in flags:
        print(f"REVIEW: {f}")
