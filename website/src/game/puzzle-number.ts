// Puzzles are keyed by number. #1 is played on the epoch date; the day resets at each
// player's local midnight, so the number comes from the player's local calendar date.

const DAY_MS = 86_400_000;
/** Earliest timezone on Earth (UTC+14). A puzzle's day has begun once it starts there. */
const EARLIEST_OFFSET_MS = 14 * 3_600_000;

/** Launch day: puzzle #1 (moved to Dec 29 on 2026-12-20, see the CLAUDE.md decision log). */
export const DEFAULT_EPOCH = '2026-12-29';

export function puzzleEpoch(): string {
  return process.env.NEXT_PUBLIC_PUZZLE_EPOCH || DEFAULT_EPOCH;
}

function isoDateToUtcMs(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function utcMsToIsoDate(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function puzzleNumberForDate(isoDate: string, epoch = puzzleEpoch()): number {
  return Math.round((isoDateToUtcMs(isoDate) - isoDateToUtcMs(epoch)) / DAY_MS) + 1;
}

export function dateForPuzzle(puzzleNumber: number, epoch = puzzleEpoch()): string {
  return utcMsToIsoDate(isoDateToUtcMs(epoch) + (puzzleNumber - 1) * DAY_MS);
}

/** The player's local calendar date as YYYY-MM-DD. Call in the browser. */
export function localIsoDate(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function localPuzzleNumber(now = new Date(), epoch = puzzleEpoch()): number {
  return puzzleNumberForDate(localIsoDate(now), epoch);
}

/** Highest puzzle number whose day has begun somewhere on Earth. */
export function latestStartedPuzzle(now = new Date(), epoch = puzzleEpoch()): number {
  return puzzleNumberForDate(utcMsToIsoDate(now.getTime() + EARLIEST_OFFSET_MS), epoch);
}

export function hasPuzzleStarted(puzzleNumber: number, now = new Date(), epoch = puzzleEpoch()): boolean {
  return puzzleNumber <= latestStartedPuzzle(now, epoch);
}

export function msUntilLocalMidnight(now = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return next.getTime() - now.getTime();
}
