import 'server-only';
import { unstable_cache } from 'next/cache';
import { dateForPuzzle, hasPuzzleStarted } from '@/game/puzzle-number';
import { PUZZLE_REVALIDATE_SECONDS } from '@/game/rules';
import type { Puzzle } from '@/game/types';
import { env } from '@/server/env';
import { puzzleFromRows } from './parse';
import { loadSamplePuzzle } from './sample';
import { fetchSheetRows } from './sheet';

class PuzzleMissingError extends Error {}

async function loadFromSheet(puzzleNumber: number): Promise<Puzzle> {
  const puzzle = puzzleFromRows(await fetchSheetRows(), puzzleNumber, dateForPuzzle(puzzleNumber));
  // Throwing (instead of returning null) keeps a missing day out of the cache, so it is retried.
  if (!puzzle) throw new PuzzleMissingError(`No complete approved puzzle for #${puzzleNumber}`);
  return puzzle;
}

/**
 * The puzzle for a number, read live from the Google Sheet.
 * - Before its day starts anywhere: cached, revalidated about every 10 minutes.
 * - Once its day has started (UTC+14): locked, cached with no revalidation, so every
 *   player sees the same puzzle all day.
 */
export async function getPuzzle(puzzleNumber: number): Promise<Puzzle | null> {
  if (!env.hasGoogleSheet()) return loadSamplePuzzle(puzzleNumber);

  const locked = hasPuzzleStarted(puzzleNumber);
  const load = unstable_cache(() => loadFromSheet(puzzleNumber), [locked ? 'puzzle-locked' : 'puzzle-draft', String(puzzleNumber)], {
    revalidate: locked ? false : PUZZLE_REVALIDATE_SECONDS,
    tags: [`puzzle-${puzzleNumber}`],
  });
  try {
    return await load();
  } catch (err) {
    if (err instanceof PuzzleMissingError) return null;
    throw err;
  }
}
