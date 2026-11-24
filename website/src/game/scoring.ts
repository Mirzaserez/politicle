import { TIER_INFO, type Tier } from './tiers';
import type { PromptState } from './types';

/** Speed never affects score: only the tier and whether the hint was used. */
export function pointsFor(tier: Tier, hintUsed: boolean): number {
  const info = TIER_INFO[tier];
  return hintUsed ? info.hintPoints : info.basePoints;
}

export function totalScore(prompts: readonly PromptState[]): number {
  return prompts.reduce((sum, p) => sum + p.points, 0);
}

export function hintsUsed(prompts: readonly PromptState[]): number {
  return prompts.filter((p) => p.hintUsed).length;
}

export function livesLost(prompts: readonly PromptState[], livesPerPrompt: number): number {
  return prompts.reduce((sum, p) => sum + (livesPerPrompt - p.livesLeft), 0);
}
