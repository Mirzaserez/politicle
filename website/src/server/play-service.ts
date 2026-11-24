import 'server-only';
import { randomUUID } from 'node:crypto';
import { getPuzzle } from '@/content/puzzles';
import { newPlay } from '@/game/play-state';
import { hasPuzzleStarted } from '@/game/puzzle-number';
import type { Play, Puzzle } from '@/game/types';
import { env } from './env';
import { HttpError } from './http';
import { playStore, VersionConflictError } from './store';

/** Loads a puzzle players may open now. In development any number is allowed for testing. */
export async function availablePuzzle(puzzleNumber: number): Promise<Puzzle> {
  if (!env.isDevelopment() && !hasPuzzleStarted(puzzleNumber)) throw new HttpError(404, 'Puzzle not available yet');
  const puzzle = await getPuzzle(puzzleNumber);
  if (!puzzle) throw new HttpError(404, 'Puzzle not found');
  return puzzle;
}

/**
 * Resumes the device's latest play, or starts one. The first play per device per puzzle counts;
 * `replay` after finishing starts a new play that does not count.
 */
export async function startOrResume(deviceId: string, puzzleNumber: number, replay: boolean): Promise<Play> {
  const store = playStore();
  const latest = await store.latestPlay(deviceId, puzzleNumber);
  if (latest && !(replay && latest.completedAt)) return latest;

  const counted = !(await store.hasCountedPlay(deviceId, puzzleNumber));
  const play = newPlay({ id: randomUUID(), deviceId, puzzleNumber, counted, now: new Date() });
  try {
    return await store.insertPlay(play);
  } catch (err) {
    if (!(err instanceof VersionConflictError)) throw err;
    // A parallel request created the counted play first; resume it.
    const winner = await store.latestPlay(deviceId, puzzleNumber);
    if (!winner) throw err;
    return winner;
  }
}

/** Loads a play and checks it belongs to the calling device. */
export async function ownedPlay(playId: string, deviceId: string): Promise<Play> {
  const play = await playStore().getPlay(playId);
  if (!play || play.deviceId !== deviceId) throw new HttpError(404, 'Play not found');
  return play;
}

/** Applies `change` and saves; retries once if another request saved in between. */
export async function updatePlay<T>(
  playId: string,
  deviceId: string,
  change: (play: Play, puzzle: Puzzle) => { play: Play; result: T },
): Promise<{ play: Play; puzzle: Puzzle; result: T }> {
  for (let attempt = 0; ; attempt++) {
    const current = await ownedPlay(playId, deviceId);
    const puzzle = await availablePuzzle(current.puzzleNumber);
    const { play, result } = change(current, puzzle);
    if (play === current) return { play, puzzle, result };
    try {
      return { play: await playStore().savePlay(play), puzzle, result };
    } catch (err) {
      if (!(err instanceof VersionConflictError) || attempt >= 1) throw err;
    }
  }
}
