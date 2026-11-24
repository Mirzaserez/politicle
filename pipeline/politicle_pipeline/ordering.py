"""Decides a day's prompt order once: random order, so the history prompt's position is random too.

The position is written into prompt_id (YYYYMMDD-N) at ingest, so every player sees the same order.
"""

from __future__ import annotations

import random


def assign_positions(count: int, rng: random.Random | None = None) -> list[int]:
    """Returns a random permutation of positions 1..count, one per drafted prompt in draft order."""
    positions = list(range(1, count + 1))
    (rng or random.SystemRandom()).shuffle(positions)
    return positions


def prompt_id(date: str, position: int) -> str:
    return f"{date.replace('-', '')}-{position}"
