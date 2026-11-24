"""Tier list from CLAUDE.md "Scoring". TypeScript copy: website/src/game/tiers.ts. Keep both in sync."""

TIERS_LOW_TO_HIGH = ["Citizen", "Councillor", "Mayor", "Minister", "Prime Minister", "President"]
PRESIDENT = "President"
PRIME_MINISTER = "Prime Minister"


def parse_tier(value: str) -> str | None:
    """Accepts 'Prime Minister', 'prime_minister', any case. Returns the sheet label or None."""
    key = value.strip().lower().replace("_", " ").replace("-", " ")
    for tier in TIERS_LOW_TO_HIGH:
        if tier.lower() == key:
            return tier
    return None
