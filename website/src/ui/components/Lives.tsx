import { LIVES_PER_PROMPT } from '@/game/rules';

/** Lives shown as game-piece tokens. */
export function Lives({ left }: { left: number }) {
  return (
    <div className="lives" aria-label={`${left} of ${LIVES_PER_PROMPT} lives left`}>
      {Array.from({ length: LIVES_PER_PROMPT }, (_, i) => (
        <span key={i} className={`life-token ${i < left ? 'is-full' : 'is-spent'}`} aria-hidden />
      ))}
    </div>
  );
}
