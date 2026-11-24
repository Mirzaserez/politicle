// GET ?puzzle=N&score=S → play count; percentile and bell curve once the puzzle has 50 counted plays.
import { CURVE_UNLOCK_PLAYS, MAX_DAILY_SCORE } from '@/game/rules';
import { HttpError, handler, puzzleNumberField } from '@/server/http';
import { playStore } from '@/server/store';

export const dynamic = 'force-dynamic';

export interface StatsResponse {
  plays: number;
  unlockAt: number;
  unlocked: boolean;
  /** Share of counted plays that scored lower than `score`, ties counted half. 0-100. */
  percentile: number | null;
  histogram: number[] | null;
}

export const GET = handler(async (req): Promise<StatsResponse> => {
  const params = req.nextUrl.searchParams;
  const puzzleNumber = puzzleNumberField(params.get('puzzle'));
  const score = Number(params.get('score'));
  if (!Number.isInteger(score) || score < 0 || score > MAX_DAILY_SCORE) throw new HttpError(400, 'Invalid score');

  const stats = await playStore().puzzleStats(puzzleNumber, score);
  const unlocked = stats.plays >= CURVE_UNLOCK_PLAYS;
  return {
    plays: stats.plays,
    unlockAt: CURVE_UNLOCK_PLAYS,
    unlocked,
    percentile: unlocked ? Math.round(((stats.below + stats.equal / 2) / stats.plays) * 100) : null,
    histogram: unlocked ? stats.histogram : null,
  };
});
