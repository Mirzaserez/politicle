'use client';

import { useState, type FormEvent } from 'react';

/** Free-text answer box with the "Did you mean X?" confirm. */
export function GuessInput(props: {
  busy: boolean;
  suggestion: string | null;
  onGuess: (guess: string) => void;
  onConfirm: (accept: boolean) => void;
}) {
  const [value, setValue] = useState('');

  function submit(e: FormEvent) {
    e.preventDefault();
    const guess = value.trim();
    if (!guess || props.busy) return;
    props.onGuess(guess);
    setValue('');
  }

  if (props.suggestion) {
    return (
      <div className="did-you-mean" role="alertdialog" aria-label="Did you mean">
        <p>
          Did you mean <strong>{props.suggestion}</strong>?
        </p>
        <div className="row">
          <button type="button" className="btn btn-gold" disabled={props.busy} onClick={() => props.onConfirm(true)} autoFocus>
            Yes
          </button>
          <button type="button" className="btn btn-ghost" disabled={props.busy} onClick={() => props.onConfirm(false)}>
            No, submit my answer
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className="guess-form" onSubmit={submit}>
      <label htmlFor="guess" className="sr-only">
        Your answer
      </label>
      <input
        id="guess"
        className="guess-input"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Type an answer"
        autoComplete="off"
        autoCapitalize="words"
        spellCheck={false}
        maxLength={120}
        disabled={props.busy}
        autoFocus
      />
      <button type="submit" className="btn btn-gold" disabled={props.busy || !value.trim()}>
        Submit
      </button>
    </form>
  );
}
