import type { Metadata } from 'next';
import { HINT_UNLOCK_MS, LIVES_PER_PROMPT, MAX_DAILY_SCORE, PROMPTS_PER_DAY } from '@/game/rules';
import { TIERS, TIER_INFO } from '@/game/tiers';
import { TierSeal } from '@/ui/components/TierSeal';

export const metadata: Metadata = { title: 'How to play' };

export default function HowToPlayPage() {
  return (
    <article className="card prose">
      <h1>How to play</h1>
      <ul>
        <li>{PROMPTS_PER_DAY} politics prompts a day. Everyone gets the same puzzle, and a new one starts at your local midnight.</li>
        <li>Every prompt has several valid answers. Type one. Rarer answers score more.</li>
        <li>Your first correct answer locks the prompt, so pick it well.</li>
        <li>
          You have {LIVES_PER_PROMPT} lives per prompt. Each wrong guess costs one. Lose all {LIVES_PER_PROMPT} and the prompt scores 0.
        </li>
        <li>
          No time limit, and speed never affects your score. A hint unlocks {HINT_UNLOCK_MS / 1000} seconds after a prompt opens. Using it
          lowers the points for rarer answers.
        </li>
        <li>Spelling is forgiving. If your answer is close, we ask “Did you mean…?”</li>
        <li>After the last prompt you see every valid answer with its tier, a short context note and a source.</li>
      </ul>

      <h2>Tiers</h2>
      <table className="tier-table">
        <thead>
          <tr>
            <th>Tier</th>
            <th>Points</th>
            <th>With hint</th>
            <th>Hint deduction</th>
          </tr>
        </thead>
        <tbody>
          {TIERS.map((t) => {
            const info = TIER_INFO[t];
            return (
              <tr key={t}>
                <td>
                  <TierSeal tier={t} size={28} /> {info.label}
                </td>
                <td>{info.basePoints}</td>
                <td>{info.hintPoints}</td>
                <td>{info.hintDeduction}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="muted">Each prompt has exactly one President answer. Maximum score: {MAX_DAILY_SCORE} a day.</p>
    </article>
  );
}
