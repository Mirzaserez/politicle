'use client';

import { useEffect, useState } from 'react';

const KEY = 'politicle:device-id';

/** Random per-browser ID. One counted play per device per day is keyed on it. */
export function useDeviceId(): string | null {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    let value: string | null = null;
    try {
      value = localStorage.getItem(KEY);
      if (!value) {
        value = crypto.randomUUID();
        localStorage.setItem(KEY, value);
      }
    } catch {
      // Storage blocked (private mode): this visit gets a throwaway ID.
      value = crypto.randomUUID();
    }
    setId(value);
  }, []);
  return id;
}
