import 'server-only';
import type { Play } from '@/game/types';
import { VersionConflictError, type PlayStore, type PuzzleStats } from './store-types';

/** Development stand-in for Supabase. Data lives for the life of the server process. */
export class MemoryPlayStore implements PlayStore {
  private plays = new Map<string, Play>();

  async getPlay(id: string) {
    return this.plays.get(id) ?? null;
  }

  async latestPlay(deviceId: string, puzzleNumber: number) {
    const mine = [...this.plays.values()].filter((p) => p.deviceId === deviceId && p.puzzleNumber === puzzleNumber);
    return mine.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;
  }

  async hasCountedPlay(deviceId: string, puzzleNumber: number) {
    return [...this.plays.values()].some((p) => p.deviceId === deviceId && p.puzzleNumber === puzzleNumber && p.counted);
  }

  async insertPlay(play: Play) {
    if (play.counted && (await this.hasCountedPlay(play.deviceId, play.puzzleNumber))) {
      throw new VersionConflictError('Counted play already exists');
    }
    this.plays.set(play.id, play);
    return play;
  }

  async savePlay(play: Play) {
    const current = this.plays.get(play.id);
    if (!current || current.version !== play.version) throw new VersionConflictError('Play changed');
    const saved = { ...play, version: play.version + 1 };
    this.plays.set(play.id, saved);
    return saved;
  }

  async puzzleStats(puzzleNumber: number, score: number): Promise<PuzzleStats> {
    const scores = [...this.plays.values()]
      .filter((p) => p.puzzleNumber === puzzleNumber && p.counted && p.completedAt)
      .map((p) => p.score);
    const histogram = Array.from({ length: 21 }, () => 0);
    for (const s of scores) histogram[Math.min(20, Math.floor(s / 25))]++;
    return {
      plays: scores.length,
      below: scores.filter((s) => s < score).length,
      equal: scores.filter((s) => s === score).length,
      histogram,
    };
  }
}
