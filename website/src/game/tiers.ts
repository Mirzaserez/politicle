// Tier table from CLAUDE.md "Scoring". Python copy: pipeline/politicle_pipeline/tiers.py.

export const TIERS = ['citizen', 'councillor', 'mayor', 'minister', 'prime_minister', 'president'] as const;

export type Tier = (typeof TIERS)[number];

export interface TierInfo {
  label: string;
  basePoints: number;
  hintPoints: number;
  /** Deduction as written in the spec (41 is 55 minus 25%, rounded). */
  hintDeduction: string;
  /** Share-text square. */
  emoji: string;
  /** CSS custom property holding the seal colour. */
  colorVar: string;
}

export const TIER_INFO: Record<Tier, TierInfo> = {
  citizen: { label: 'Citizen', basePoints: 10, hintPoints: 10, hintDeduction: '0%', emoji: '⬜', colorVar: '--tier-citizen' },
  councillor: { label: 'Councillor', basePoints: 20, hintPoints: 18, hintDeduction: '10%', emoji: '🟩', colorVar: '--tier-councillor' },
  mayor: { label: 'Mayor', basePoints: 35, hintPoints: 28, hintDeduction: '20%', emoji: '🟦', colorVar: '--tier-mayor' },
  minister: { label: 'Minister', basePoints: 55, hintPoints: 41, hintDeduction: '25%', emoji: '🟪', colorVar: '--tier-minister' },
  prime_minister: { label: 'Prime Minister', basePoints: 80, hintPoints: 54, hintDeduction: '32.5%', emoji: '🟥', colorVar: '--tier-prime-minister' },
  president: { label: 'President', basePoints: 100, hintPoints: 60, hintDeduction: '40%', emoji: '🟨', colorVar: '--tier-president' },
};

/** Emoji for a prompt lost on all 3 lives. */
export const FAILED_EMOJI = '⬛';
export const HINT_EMOJI = '💡';

/** Highest tier first, for results lists. */
export const TIERS_HIGH_TO_LOW: readonly Tier[] = [...TIERS].reverse();

/** Accepts sheet labels ("Prime Minister") and keys ("prime_minister"), any case. */
export function parseTier(value: string): Tier | null {
  const key = value.trim().toLowerCase().replace(/[\s-]+/g, '_');
  return (TIERS as readonly string[]).includes(key) ? (key as Tier) : null;
}
