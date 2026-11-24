'use client';

import { TIER_INFO } from '@/game/tiers';
import { useHintCountdown } from '../hooks/useHintCountdown';

/** Locked for 90s after the prompt first opens; using it lowers the points for higher tiers. */
export function HintButton(props: { openedAt: string | null; hint: string | null; busy: boolean; onUse: () => void }) {
  const secondsLeft = useHintCountdown(props.openedAt);

  if (props.hint) {
    return (
      <p className="hint-text">
        <span className="hint-label">Hint</span> {props.hint}
      </p>
    );
  }

  const locked = secondsLeft > 0;
  const president = TIER_INFO.president;
  return (
    <button type="button" className="btn btn-ghost hint-button" disabled={locked || props.busy} onClick={props.onUse}>
      {locked ? (
        <>Hint unlocks in {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, '0')}</>
      ) : (
        <>
          Use hint (a President answer drops from {president.basePoints} to {president.hintPoints})
        </>
      )}
    </button>
  );
}
