'use client';

import { useEffect, useState } from 'react';
import type { StatsResponse } from '@/app/api/stats/route';
import { CURVE_UNLOCK_PLAYS } from '@/game/rules';
import { api } from '../api';

const POLL_MS = 15_000;

/** Bell curve of today's scores with the player's position. Locked below 50 plays, with a live counter. */
export function PercentileCurve({ puzzleNumber, score }: { puzzleNumber: number; score: number }) {
  const [stats, setStats] = useState<StatsResponse | null>(null);

  useEffect(() => {
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = async () => {
      try {
        const s = await api.stats(puzzleNumber, score);
        if (stop) return;
        setStats(s);
        if (s.unlocked) return;
      } catch {
        /* retry on next tick */
      }
      if (!stop) timer = setTimeout(tick, POLL_MS);
    };
    tick();
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [puzzleNumber, score]);

  if (!stats) return <div className="card curve">Loading today’s curve…</div>;

  if (!stats.unlocked || !stats.histogram) {
    const plays = Math.min(stats.plays, CURVE_UNLOCK_PLAYS);
    return (
      <div className="card curve curve-locked">
        <h3>Curve unlocks at {stats.unlockAt} players</h3>
        <div className="curve-counter" role="progressbar" aria-valuenow={plays} aria-valuemin={0} aria-valuemax={stats.unlockAt}>
          <div className="curve-counter-fill" style={{ width: `${(plays / stats.unlockAt) * 100}%` }} />
        </div>
        <p>
          {plays}/{stats.unlockAt}
        </p>
      </div>
    );
  }

  const max = Math.max(...stats.histogram, 1);
  const w = 300;
  const h = 100;
  const step = w / (stats.histogram.length - 1);
  const path = stats.histogram.map((n, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(1)},${(h - (n / max) * (h - 8)).toFixed(1)}`).join(' ');
  const markerX = Math.min(w, (score / 500) * w);

  return (
    <div className="card curve">
      <h3>Better than {stats.percentile}% of players today</h3>
      <svg viewBox={`0 0 ${w} ${h + 16}`} className="curve-svg" role="img" aria-label={`Score distribution of ${stats.plays} players`}>
        <path d={`${path} L${w},${h} L0,${h} Z`} fill="var(--navy-700)" />
        <path d={path} fill="none" stroke="var(--gold)" strokeWidth="2.5" strokeLinejoin="round" />
        <line x1={markerX} x2={markerX} y1="0" y2={h} stroke="var(--tier-prime-minister)" strokeWidth="3" />
        <text x="0" y={h + 14} className="curve-axis">0</text>
        <text x={w} y={h + 14} textAnchor="end" className="curve-axis">500</text>
      </svg>
      <p className="muted">{stats.plays} players</p>
    </div>
  );
}
