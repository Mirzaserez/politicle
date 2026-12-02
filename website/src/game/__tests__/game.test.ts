import { describe, expect, it } from 'vitest';
import { isHintUnlocked, msUntilHint } from '../hint';
import { matchGuess, normalize } from '../matching';
import { applyGuess, isComplete, newPlay, openPrompt, takeHint } from '../play-state';
import { dateForPuzzle, hasPuzzleStarted, puzzleNumberForDate } from '../puzzle-number';
import { buildResults } from '../results';
import { BIG_ANSWER_SET, HINT_UNLOCK_MS, MAX_DAILY_SCORE, MIN_ANSWERS_PER_PROMPT } from '../rules';
import { pointsFor } from '../scoring';
import { buildShareText } from '../share';
import { TIERS, TIER_INFO, parseTier, type Tier } from '../tiers';
import type { Answer, Prompt, Puzzle } from '../types';

const T0 = new Date('2026-12-01T09:00:00Z');

function answer(id: string, name: string, tier: Tier, aliases: string[] = []): Answer {
  return { id, name, aliases, tier };
}

function prompt(position: number, answers: Answer[]): Prompt {
  return { id: `20261201-${position}`, position, text: `Prompt ${position}`, hint: 'A nudge', sourceUrl: 'https://example.org', contextNote: 'Note', answers };
}

const ukPms = prompt(1, [
  answer('a', 'Tony Blair', 'citizen', ['Blair']),
  answer('b', 'John Major', 'president', ['Major']),
  answer('c', 'Gordon Brown', 'prime_minister'),
]);

function puzzle(): Puzzle {
  return { number: 1, date: '2026-12-01', prompts: [1, 2, 3, 4, 5].map((n) => ({ ...ukPms, position: n })) };
}

describe('scoring table', () => {
  it('matches the spec', () => {
    const table = TIERS.map((t) => [TIER_INFO[t].label, TIER_INFO[t].basePoints, TIER_INFO[t].hintPoints]);
    expect(table).toEqual([
      ['Citizen', 10, 10],
      ['Councillor', 20, 18],
      ['Mayor', 35, 28],
      ['Minister', 55, 41],
      ['Prime Minister', 80, 54],
      ['President', 100, 60],
    ]);
    expect(5 * TIER_INFO.president.basePoints).toBe(MAX_DAILY_SCORE);
  });

  it('requires at least one answer per tier', () => {
    expect(MIN_ANSWERS_PER_PROMPT).toBe(TIERS.length);
  });

  it('parses sheet tier labels', () => {
    expect(parseTier('Prime Minister')).toBe('prime_minister');
    expect(parseTier('president')).toBe('president');
    expect(parseTier('King')).toBeNull();
  });

  it('applies the hint deduction', () => {
    expect(pointsFor('president', true)).toBe(60);
    expect(pointsFor('citizen', true)).toBe(10);
  });
});

describe('matching', () => {
  it('normalizes accents, case and punctuation', () => {
    expect(normalize('  Göran Persson! ')).toBe('goran persson');
    expect(normalize('The Gambia')).toBe('gambia');
  });

  it('accepts aliases exactly', () => {
    expect(matchGuess('blair', ukPms.answers)).toMatchObject({ kind: 'exact', answer: { id: 'a' } });
  });

  it('offers a near match, and none when strict', () => {
    expect(matchGuess('Gordon Browne', ukPms.answers)).toMatchObject({ kind: 'near', answer: { id: 'c' } });
    expect(matchGuess('Gordon Browne', ukPms.answers, true)).toEqual({ kind: 'none' });
  });
});

describe('play', () => {
  it('locks on the first correct answer', () => {
    const play = newPlay({ id: 'p', deviceId: 'd', puzzleNumber: 1, counted: true, now: T0 });
    const { play: after, outcome } = applyGuess(play, ukPms, 0, 'Major', { strict: false, now: T0 });
    expect(outcome).toMatchObject({ kind: 'correct', points: 100 });
    expect(after.prompts[0].status).toBe('correct');
    expect(applyGuess(after, ukPms, 0, 'Blair', { strict: false, now: T0 }).outcome.kind).toBe('not_active');
  });

  it('spends one life per wrong guess, ignores repeats, scores 0 after 3', () => {
    let play = newPlay({ id: 'p', deviceId: 'd', puzzleNumber: 1, counted: true, now: T0 });
    const guess = (g: string) => {
      const r = applyGuess(play, ukPms, 0, g, { strict: true, now: T0 });
      play = r.play;
      return r.outcome;
    };
    expect(guess('Thatcher')).toEqual({ kind: 'wrong', livesLeft: 2 });
    expect(guess('thatcher')).toEqual({ kind: 'duplicate' });
    expect(guess('Heath')).toEqual({ kind: 'wrong', livesLeft: 1 });
    expect(guess('Wilson')).toEqual({ kind: 'wrong', livesLeft: 0 });
    expect(play.prompts[0]).toMatchObject({ status: 'failed', points: 0 });
  });

  it('unlocks the hint 90s after first opening, not before', () => {
    let play = newPlay({ id: 'p', deviceId: 'd', puzzleNumber: 1, counted: true, now: T0 });
    play = openPrompt(play, 0, T0);
    play = openPrompt(play, 0, new Date(T0.getTime() + 60_000)); // reopening keeps the first timestamp
    expect(takeHint(play, 0, new Date(T0.getTime() + HINT_UNLOCK_MS - 1))).toMatchObject({ ok: false, reason: 'locked' });
    const r = takeHint(play, 0, new Date(T0.getTime() + HINT_UNLOCK_MS));
    expect(r.ok).toBe(true);
    if (r.ok) {
      const scored = applyGuess(r.play, ukPms, 0, 'John Major', { strict: false, now: T0 });
      expect(scored.outcome).toMatchObject({ kind: 'correct', points: 60 });
    }
    expect(msUntilHint(null)).toBe(HINT_UNLOCK_MS);
    expect(isHintUnlocked(null)).toBe(false);
  });

  it('completes after five prompts and totals the score', () => {
    let play = newPlay({ id: 'p', deviceId: 'd', puzzleNumber: 1, counted: true, now: T0 });
    for (let i = 0; i < 5; i++) play = applyGuess(play, ukPms, i, 'Major', { strict: false, now: T0 }).play;
    expect(isComplete(play)).toBe(true);
    expect(play.score).toBe(500);
    expect(play.completedAt).not.toBeNull();
  });
});

describe('results', () => {
  it('caps big answer sets at 5 per tier and keeps the player answer', () => {
    const many = Array.from({ length: BIG_ANSWER_SET }, (_, i) => answer(`x${i}`, `Answer ${i}`, i === 0 ? 'president' : 'citizen'));
    const p: Puzzle = { ...puzzle(), prompts: puzzle().prompts.map((pr) => ({ ...pr, answers: many })) };
    let play = newPlay({ id: 'p', deviceId: 'd', puzzleNumber: 1, counted: true, now: T0 });
    for (let i = 0; i < 5; i++) play = applyGuess(play, p.prompts[i], i, 'Answer 40', { strict: true, now: T0 }).play;
    const citizen = buildResults(p, play).prompts[0].tiers.find((g) => g.tier === 'citizen')!;
    expect(citizen.answers).toHaveLength(5);
    expect(citizen.answers[0]).toMatchObject({ name: 'Answer 40', isPlayerAnswer: true });
    expect(citizen.hiddenCount).toBe(BIG_ANSWER_SET - 1 - 5);
  });
});

describe('share text', () => {
  it('shows number, score, one square per prompt, hint marker, no answers', () => {
    const text = buildShareText({
      puzzleNumber: 12,
      score: 254,
      siteUrl: 'https://politicle.io',
      prompts: [
        { tier: 'president', hintUsed: true },
        { tier: 'mayor', hintUsed: false },
        { tier: null, hintUsed: false },
        { tier: 'citizen', hintUsed: true },
        { tier: 'minister', hintUsed: false },
      ],
    });
    expect(text).toBe('Politicle #12 · 254/500\n🟨🟦⬛⬜🟪\n💡×2\npoliticle.io');
  });
});

describe('puzzle numbers', () => {
  it('counts days from the epoch', () => {
    expect(puzzleNumberForDate('2026-12-01', '2026-12-01')).toBe(1);
    expect(puzzleNumberForDate('2027-01-01', '2026-12-01')).toBe(32);
    expect(dateForPuzzle(32, '2026-12-01')).toBe('2027-01-01');
  });

  it('treats a puzzle as started once its day begins at UTC+14', () => {
    expect(hasPuzzleStarted(2, new Date('2026-12-01T09:59:00Z'), '2026-12-01')).toBe(false);
    expect(hasPuzzleStarted(2, new Date('2026-12-01T10:00:00Z'), '2026-12-01')).toBe(true);
  });
});
