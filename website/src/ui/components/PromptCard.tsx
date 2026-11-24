'use client';

import type { PublicPromptState } from '@/game/public-view';
import { TIER_INFO } from '@/game/tiers';
import { GuessInput } from './GuessInput';
import { HintButton } from './HintButton';
import { Lives } from './Lives';
import { TierSeal } from './TierSeal';

export interface PromptCardProps {
  prompt: PublicPromptState;
  total: number;
  busy: boolean;
  suggestion: string | null;
  message: string | null;
  onGuess: (guess: string) => void;
  onConfirm: (accept: boolean) => void;
  onHint: () => void;
  onNext: (() => void) | null;
}

/** The active prompt, or the outcome of the one just finished. Never shows other answers. */
export function PromptCard(props: PromptCardProps) {
  const { prompt } = props;
  const done = prompt.status !== 'open';

  return (
    <section className="card prompt-card" aria-live="polite">
      <header className="prompt-head">
        <span className="prompt-count">
          Prompt {prompt.position} of {props.total}
        </span>
        <Lives left={prompt.livesLeft} />
      </header>

      <h2 className="prompt-text">{prompt.text}</h2>

      {prompt.wrongGuesses.length > 0 && (
        <ul className="wrong-guesses" aria-label="Wrong guesses">
          {prompt.wrongGuesses.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      )}

      {!done && (
        <>
          <GuessInput busy={props.busy} suggestion={props.suggestion} onGuess={props.onGuess} onConfirm={props.onConfirm} />
          {props.message && <p className="flash">{props.message}</p>}
          <HintButton openedAt={prompt.openedAt} hint={prompt.hint} busy={props.busy} onUse={props.onHint} />
        </>
      )}

      {done && (
        <div className="outcome">
          <TierSeal tier={prompt.tier} failed={prompt.status === 'failed'} size={88} />
          {prompt.status === 'correct' && prompt.tier ? (
            <div>
              <p className="outcome-answer">{prompt.answerName}</p>
              <p className="outcome-tier">
                {TIER_INFO[prompt.tier].label} · {prompt.points} points{prompt.hintUsed ? ' (hint used)' : ''}
              </p>
            </div>
          ) : (
            <div>
              <p className="outcome-answer">Out of lives</p>
              <p className="outcome-tier">0 points. The answers are revealed after the last prompt.</p>
            </div>
          )}
          {props.onNext && (
            <button type="button" className="btn btn-gold" onClick={props.onNext} autoFocus>
              {prompt.position === props.total ? 'See results' : 'Next prompt'}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
