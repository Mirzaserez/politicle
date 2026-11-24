import { HINT_UNLOCK_MS } from './rules';

/** Milliseconds left until the hint unlocks. 0 when unlocked; the full wait if never opened. */
export function msUntilHint(openedAt: string | null, now = Date.now()): number {
  if (!openedAt) return HINT_UNLOCK_MS;
  return Math.max(0, new Date(openedAt).getTime() + HINT_UNLOCK_MS - now);
}

export function isHintUnlocked(openedAt: string | null, now = Date.now()): boolean {
  return openedAt !== null && msUntilHint(openedAt, now) === 0;
}
