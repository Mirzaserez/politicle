'use client';

import { useCallback, useEffect, useState } from 'react';
import type { PublicPlay } from '@/game/public-view';
import { dateForPuzzle, localPuzzleNumber, msUntilLocalMidnight } from '@/game/puzzle-number';
import type { PuzzleResults } from '@/game/results';
import { TIER_INFO } from '@/game/tiers';
import { ApiError, api, type PlayRef } from '../api';
import { useDeviceId } from '../hooks/useDeviceId';
import { useGuestStats } from '../hooks/useGuestStats';
import { ProgressSeals } from './ProgressSeals';
import { PromptCard } from './PromptCard';
import { ResultsScreen } from './ResultsScreen';

type Phase = 'loading' | 'prelaunch' | 'unavailable' | 'playing' | 'results';

/** In development, `?puzzle=N` plays puzzle N (useful before launch day). */
function chosenPuzzleNumber(): number {
  if (process.env.NODE_ENV === 'development') {
    const n = Number(new URLSearchParams(window.location.search).get('puzzle'));
    if (Number.isInteger(n) && n > 0) return n;
  }
  return localPuzzleNumber();
}

export function Game() {
  const deviceId = useDeviceId();
  const { stats, record } = useGuestStats();
  const [phase, setPhase] = useState<Phase>('loading');
  const [puzzleNumber, setPuzzleNumber] = useState<number | null>(null);
  const [play, setPlay] = useState<PublicPlay | null>(null);
  /** Prompt on screen. Stays on a finished prompt until "Next" so its outcome can be seen. */
  const [shownIndex, setShownIndex] = useState<number | null>(null);
  const [suggestion, setSuggestion] = useState<{ original: string; name: string } | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<PuzzleResults | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ref: PlayRef | null = play && deviceId ? { playId: play.playId, deviceId } : null;

  // Daily reset at the player's local midnight.
  useEffect(() => {
    const timer = setTimeout(() => window.location.reload(), msUntilLocalMidnight() + 1000);
    return () => clearTimeout(timer);
  }, []);

  const showPlay = useCallback((p: PublicPlay) => {
    setPlay(p);
    setShownIndex(p.activeIndex);
    setPhase(p.complete ? 'results' : 'playing');
  }, []);

  // Start or resume today's play.
  useEffect(() => {
    if (!deviceId) return;
    const n = chosenPuzzleNumber();
    setPuzzleNumber(n);
    if (n < 1) {
      setPhase('prelaunch');
      return;
    }
    api
      .play(deviceId, n)
      .then(showPlay)
      .catch((e: unknown) => {
        if (e instanceof ApiError && e.status === 404) setPhase('unavailable');
        else setError('Could not load today’s puzzle. Please try again.');
      });
  }, [deviceId, showPlay]);

  // Record when the active prompt is first shown: this starts its 90s hint timer on the server.
  const active = play && shownIndex !== null ? play.prompts[shownIndex] : null;
  useEffect(() => {
    if (!ref || shownIndex === null || !active || active.status !== 'open' || active.openedAt) return;
    api.open(ref, shownIndex).then(setPlay).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref?.playId, shownIndex, active?.openedAt, active?.status]);

  // Full answers only after the 5th prompt.
  useEffect(() => {
    if (phase !== 'results' || !ref || !play || results) return;
    api
      .results(ref)
      .then((r) => {
        setResults(r);
        if (play.counted) record(r.puzzleNumber, r.score, r.prompts.map((p) => p.playerTier));
      })
      .catch(() => setError('Could not load results.'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, ref?.playId]);

  async function run<T>(fn: () => Promise<T>): Promise<T | null> {
    setBusy(true);
    setError(null);
    try {
      return await fn();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong.');
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function guess(text: string, strict = false) {
    if (!ref || shownIndex === null) return;
    setMessage(null);
    const r = await run(() => api.guess(ref, shownIndex, text, strict));
    if (!r) return;
    setPlay(r.play);
    switch (r.result) {
      case 'did_you_mean':
        setSuggestion({ original: text, name: r.suggestion });
        return;
      case 'duplicate':
        setMessage('You already tried that one. No life lost.');
        break;
      case 'wrong':
        setMessage(r.livesLeft > 0 ? `Not on the list. ${r.livesLeft} ${r.livesLeft === 1 ? 'life' : 'lives'} left.` : null);
        break;
      case 'correct':
        setMessage(`${TIER_INFO[r.tier].label}!`);
        break;
    }
    setSuggestion(null);
  }

  function confirm(accept: boolean) {
    if (!suggestion) return;
    // Yes submits the suggested answer; No submits the original as typed (strict, no suggestion).
    void guess(accept ? suggestion.name : suggestion.original, !accept);
  }

  async function hint() {
    if (!ref || shownIndex === null) return;
    const p = await run(() => api.hint(ref, shownIndex));
    if (p) setPlay(p);
  }

  function next() {
    if (!play) return;
    setMessage(null);
    if (play.complete) setPhase('results');
    else setShownIndex(play.activeIndex);
  }

  async function replay() {
    if (!deviceId || !puzzleNumber) return;
    const p = await run(() => api.play(deviceId, puzzleNumber, true));
    if (!p) return;
    setResults(null);
    showPlay(p);
    window.scrollTo({ top: 0 });
  }

  if (error && !play) return <p className="card center">{error}</p>;

  if (phase === 'loading') return <p className="card center muted">Opening the chamber…</p>;

  if (phase === 'prelaunch') {
    return (
      <div className="card center">
        <h2>Politicle #1 opens on {dateForPuzzle(1)}</h2>
        <p className="muted">Five prompts a day. Rarer answers score more.</p>
      </div>
    );
  }

  if (phase === 'unavailable') {
    return (
      <div className="card center">
        <h2>Puzzle #{puzzleNumber} is not ready yet</h2>
        <p className="muted">Please check back shortly.</p>
      </div>
    );
  }

  if (!play) return null;

  return (
    <div className="game">
      <div className="game-bar">
        <span className="eyebrow">Politicle #{play.puzzleNumber}</span>
        <ProgressSeals prompts={play.prompts} activeIndex={phase === 'playing' ? shownIndex : null} />
        <span className="score-small">
          {play.score}/{play.maxScore}
        </span>
      </div>

      {error && <p className="flash flash-error">{error}</p>}

      {phase === 'playing' && shownIndex !== null && (
        <PromptCard
          prompt={play.prompts[shownIndex]}
          total={play.prompts.length}
          busy={busy}
          suggestion={suggestion?.name ?? null}
          message={message}
          onGuess={(g) => void guess(g)}
          onConfirm={confirm}
          onHint={() => void hint()}
          onNext={play.prompts[shownIndex].status !== 'open' ? next : null}
        />
      )}

      {phase === 'results' &&
        (results ? (
          <ResultsScreen results={results} counted={play.counted} stats={stats} onReplay={() => void replay()} />
        ) : (
          <p className="card center muted">Counting the votes…</p>
        ))}
    </div>
  );
}
