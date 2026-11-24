'use client';

import { useCallback, useEffect, useState } from 'react';
import { TIERS, type Tier } from '@/game/tiers';

const KEY = 'politicle:guest-stats';

export interface GuestStats {
  played: number;
  totalScore: number;
  bestScore: number;
  tierCounts: Record<Tier, number>;
  failed: number;
  /** Puzzle numbers already recorded, so a reload never double-counts. */
  recorded: number[];
}

function empty(): GuestStats {
  return {
    played: 0,
    totalScore: 0,
    bestScore: 0,
    tierCounts: Object.fromEntries(TIERS.map((t) => [t, 0])) as Record<Tier, number>,
    failed: 0,
    recorded: [],
  };
}

function load(): GuestStats {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...empty(), ...(JSON.parse(raw) as GuestStats) } : empty();
  } catch {
    return empty();
  }
}

/** Guest stats live in this browser only (v1). They merge into an account in v1.1. */
export function useGuestStats() {
  const [stats, setStats] = useState<GuestStats | null>(null);
  useEffect(() => setStats(load()), []);

  /** Records a finished counted play once per puzzle number. */
  const record = useCallback((puzzleNumber: number, score: number, tiers: (Tier | null)[]) => {
    const current = load();
    if (current.recorded.includes(puzzleNumber)) {
      setStats(current);
      return;
    }
    const next: GuestStats = {
      played: current.played + 1,
      totalScore: current.totalScore + score,
      bestScore: Math.max(current.bestScore, score),
      tierCounts: { ...current.tierCounts },
      failed: current.failed + tiers.filter((t) => t === null).length,
      recorded: [...current.recorded, puzzleNumber].slice(-400),
    };
    for (const t of tiers) if (t) next.tierCounts[t]++;
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage blocked: stats stay in memory for this visit */
    }
    setStats(next);
  }, []);

  return { stats, record };
}
