// Pure state transitions for one play. The server runs these; the browser only sees the outcome.
import { isHintUnlocked, msUntilHint } from './hint';
import { matchGuess, normalize } from './matching';
import { LIVES_PER_PROMPT, PROMPTS_PER_DAY } from './rules';
import { pointsFor, totalScore } from './scoring';
import type { Answer, Play, Prompt, PromptState } from './types';

export function newPromptState(): PromptState {
  return {
    openedAt: null,
    livesLeft: LIVES_PER_PROMPT,
    wrongGuesses: [],
    status: 'open',
    answerId: null,
    answerName: null,
    tier: null,
    hintUsed: false,
    points: 0,
  };
}

export function newPlay(args: { id: string; deviceId: string; puzzleNumber: number; counted: boolean; now: Date }): Play {
  return {
    id: args.id,
    deviceId: args.deviceId,
    puzzleNumber: args.puzzleNumber,
    counted: args.counted,
    prompts: Array.from({ length: PROMPTS_PER_DAY }, newPromptState),
    score: 0,
    createdAt: args.now.toISOString(),
    completedAt: null,
    version: 0,
  };
}

/** Prompts are played in the day's order; the active one is the first still open. */
export function activePromptIndex(play: Play): number | null {
  const i = play.prompts.findIndex((p) => p.status === 'open');
  return i === -1 ? null : i;
}

export function isComplete(play: Play): boolean {
  return activePromptIndex(play) === null;
}

function withPrompt(play: Play, index: number, next: PromptState, now: Date): Play {
  const prompts = play.prompts.map((p, i) => (i === index ? next : p));
  const done = prompts.every((p) => p.status !== 'open');
  return {
    ...play,
    prompts,
    score: totalScore(prompts),
    completedAt: done ? (play.completedAt ?? now.toISOString()) : null,
  };
}

/** Starts the hint timer the first time a prompt is shown. Later calls keep the first timestamp. */
export function openPrompt(play: Play, index: number, now: Date): Play {
  const state = play.prompts[index];
  if (!state || state.openedAt) return play;
  return withPrompt(play, index, { ...state, openedAt: now.toISOString() }, now);
}

export type HintResult =
  | { ok: true; play: Play }
  | { ok: false; reason: 'not_active' | 'locked'; msLeft?: number };

export function takeHint(play: Play, index: number, now: Date): HintResult {
  if (activePromptIndex(play) !== index) return { ok: false, reason: 'not_active' };
  const state = play.prompts[index];
  if (state.hintUsed) return { ok: true, play };
  if (!isHintUnlocked(state.openedAt, now.getTime())) {
    return { ok: false, reason: 'locked', msLeft: msUntilHint(state.openedAt, now.getTime()) };
  }
  return { ok: true, play: withPrompt(play, index, { ...state, hintUsed: true }, now) };
}

export type GuessOutcome =
  | { kind: 'correct'; answer: Answer; points: number }
  | { kind: 'wrong'; livesLeft: number }
  | { kind: 'did_you_mean'; suggestion: string }
  | { kind: 'duplicate' }
  | { kind: 'not_active' };

/**
 * One guess on the active prompt.
 * - Exact name/alias match: correct; the prompt locks at that answer's tier.
 * - Near match (unless `strict`): "Did you mean X?"; no life spent.
 * - Otherwise: wrong, one life spent. Out of lives scores 0.
 * - Repeating a wrong guess already made costs nothing.
 */
export function applyGuess(
  play: Play,
  prompt: Prompt,
  index: number,
  guess: string,
  opts: { strict: boolean; now: Date },
): { play: Play; outcome: GuessOutcome } {
  if (activePromptIndex(play) !== index) return { play, outcome: { kind: 'not_active' } };
  const opened = openPrompt(play, index, opts.now);
  const state = opened.prompts[index];

  const match = matchGuess(guess, prompt.answers, opts.strict);
  if (match.kind === 'exact') {
    const points = pointsFor(match.answer.tier, state.hintUsed);
    const next: PromptState = {
      ...state,
      status: 'correct',
      answerId: match.answer.id,
      answerName: match.answer.name,
      tier: match.answer.tier,
      points,
    };
    return { play: withPrompt(opened, index, next, opts.now), outcome: { kind: 'correct', answer: match.answer, points } };
  }
  if (match.kind === 'near') {
    return { play: opened, outcome: { kind: 'did_you_mean', suggestion: match.answer.name } };
  }

  const g = normalize(guess);
  if (state.wrongGuesses.some((w) => normalize(w) === g)) return { play: opened, outcome: { kind: 'duplicate' } };

  const livesLeft = state.livesLeft - 1;
  const next: PromptState = {
    ...state,
    livesLeft,
    wrongGuesses: [...state.wrongGuesses, guess.trim()],
    status: livesLeft <= 0 ? 'failed' : 'open',
    points: 0,
  };
  return { play: withPrompt(opened, index, next, opts.now), outcome: { kind: 'wrong', livesLeft } };
}
