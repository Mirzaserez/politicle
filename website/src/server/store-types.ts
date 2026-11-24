import type { Play } from '@/game/types';

export interface PuzzleStats {
  /** Completed counted plays for the puzzle. */
  plays: number;
  /** Plays with a lower score than the one asked about. */
  below: number;
  /** Plays with the same score. */
  equal: number;
  /** Counts per 25-point bucket: index 0 = 0-24 ... index 20 = 500. */
  histogram: number[];
}

export class VersionConflictError extends Error {}

export interface PlayStore {
  getPlay(id: string): Promise<Play | null>;
  /** Most recent play by this device for this puzzle, counted or not. */
  latestPlay(deviceId: string, puzzleNumber: number): Promise<Play | null>;
  hasCountedPlay(deviceId: string, puzzleNumber: number): Promise<boolean>;
  insertPlay(play: Play): Promise<Play>;
  /** Saves only if the stored version equals `play.version`; then bumps it. */
  savePlay(play: Play): Promise<Play>;
  puzzleStats(puzzleNumber: number, score: number): Promise<PuzzleStats>;
}
