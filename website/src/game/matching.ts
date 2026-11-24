import type { Answer } from './types';

/** Similarity at or above this (but not exact) triggers "Did you mean X?". */
export const NEAR_MATCH_THRESHOLD = 0.8;
/** Guesses shorter than this never get a "Did you mean" suggestion. */
const MIN_NEAR_LENGTH = 4;

/** Lowercase, strip accents and punctuation, "&" → "and", drop a leading "the". */
export function normalize(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’`.]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/^the /, '');
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const curr = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = curr;
  }
  return prev[b.length];
}

/** 1 = identical, 0 = nothing in common. */
export function similarity(a: string, b: string): number {
  const longest = Math.max(a.length, b.length);
  return longest === 0 ? 1 : 1 - levenshtein(a, b) / longest;
}

export type MatchResult =
  | { kind: 'exact'; answer: Answer }
  | { kind: 'near'; answer: Answer }
  | { kind: 'none' };

function namesOf(answer: Answer): string[] {
  return [answer.name, ...answer.aliases].map(normalize).filter(Boolean);
}

/**
 * Exact match on the name or any alias wins. Otherwise the closest name or alias
 * above the threshold is offered as "Did you mean X?". `strict` skips the near match.
 */
export function matchGuess(guess: string, answers: readonly Answer[], strict = false): MatchResult {
  const g = normalize(guess);
  if (!g) return { kind: 'none' };

  for (const answer of answers) {
    if (namesOf(answer).includes(g)) return { kind: 'exact', answer };
  }
  if (strict || g.length < MIN_NEAR_LENGTH) return { kind: 'none' };

  let best: { answer: Answer; score: number } | null = null;
  for (const answer of answers) {
    for (const name of namesOf(answer)) {
      const score = similarity(g, name);
      if (score >= NEAR_MATCH_THRESHOLD && (!best || score > best.score)) best = { answer, score };
    }
  }
  return best ? { kind: 'near', answer: best.answer } : { kind: 'none' };
}
