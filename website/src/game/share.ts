// Share text: puzzle number, total score, one emoji per prompt for its tier, a hint marker. No answers.
import { MAX_DAILY_SCORE } from './rules';
import { FAILED_EMOJI, HINT_EMOJI, TIER_INFO, type Tier } from './tiers';

export interface SharePrompt {
  tier: Tier | null;
  hintUsed: boolean;
}

export function buildShareText(args: { puzzleNumber: number; score: number; prompts: readonly SharePrompt[]; siteUrl: string }): string {
  const squares = args.prompts.map((p) => (p.tier ? TIER_INFO[p.tier].emoji : FAILED_EMOJI)).join('');
  const hints = args.prompts.filter((p) => p.hintUsed).length;
  const host = args.siteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const lines = [`Politicle #${args.puzzleNumber} · ${args.score}/${MAX_DAILY_SCORE}`, squares];
  if (hints > 0) lines.push(`${HINT_EMOJI}×${hints}`);
  lines.push(host);
  return lines.join('\n');
}
