import type { Tier } from './tiers';

/** One valid answer (one sheet row). Server-only until the results screen. */
export interface Answer {
  id: string;
  name: string;
  aliases: string[];
  tier: Tier;
  sourceUrl?: string;
  contextNote?: string;
}

/** One prompt with its full answer list. Server-only. */
export interface Prompt {
  id: string;
  /** 1 to 5, the day's order decided by the pipeline. */
  position: number;
  text: string;
  hint: string;
  sourceUrl: string;
  contextNote: string;
  answers: Answer[];
}

export interface Puzzle {
  number: number;
  /** YYYY-MM-DD */
  date: string;
  prompts: Prompt[];
}

export type PromptStatus = 'open' | 'correct' | 'failed';

export interface PromptState {
  /** ISO time the prompt was first shown. Starts the hint timer; survives reloads. */
  openedAt: string | null;
  livesLeft: number;
  /** Wrong guesses as typed, in order. */
  wrongGuesses: string[];
  status: PromptStatus;
  answerId: string | null;
  answerName: string | null;
  tier: Tier | null;
  hintUsed: boolean;
  points: number;
}

export interface Play {
  id: string;
  deviceId: string;
  puzzleNumber: number;
  /** Only the first play per device per puzzle counts. Replays do not. */
  counted: boolean;
  prompts: PromptState[];
  score: number;
  createdAt: string;
  completedAt: string | null;
  /** Optimistic-concurrency counter, bumped on every save. */
  version: number;
}
