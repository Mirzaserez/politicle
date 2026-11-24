'use client';

import { useEffect, useState } from 'react';
import { msUntilHint } from '@/game/hint';

/**
 * Seconds until the hint unlocks, counted from the server-stored `openedAt`,
 * so reloading or leaving the tab does not reset it.
 */
export function useHintCountdown(openedAt: string | null): number {
  const [msLeft, setMsLeft] = useState(() => msUntilHint(openedAt));
  useEffect(() => {
    setMsLeft(msUntilHint(openedAt));
    if (!openedAt) return;
    const timer = setInterval(() => {
      const left = msUntilHint(openedAt);
      setMsLeft(left);
      if (left === 0) clearInterval(timer);
    }, 250);
    return () => clearInterval(timer);
  }, [openedAt]);
  return Math.ceil(msLeft / 1000);
}
