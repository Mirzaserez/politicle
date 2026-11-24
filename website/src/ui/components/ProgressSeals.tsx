import type { PublicPromptState } from '@/game/public-view';
import { TierSeal } from './TierSeal';

/** One seal slot per prompt, filled as prompts finish. */
export function ProgressSeals({ prompts, activeIndex }: { prompts: PublicPromptState[]; activeIndex: number | null }) {
  return (
    <ol className="progress-seals" aria-label="Progress">
      {prompts.map((p, i) => (
        <li key={p.position} className={i === activeIndex ? 'is-active' : undefined}>
          <TierSeal tier={p.tier} failed={p.status === 'failed'} size={36} />
        </li>
      ))}
    </ol>
  );
}
