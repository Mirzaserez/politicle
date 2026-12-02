'use client';

import { useEffect, useState } from 'react';

const KEY = 'politicle:device-id';

/**
 * Shows this browser's device ID so a player can quote it in a privacy request.
 * Read-only: visiting the privacy page never creates an ID.
 */
export function DeviceIdNotice() {
  const [id, setId] = useState<string | null | undefined>(undefined);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      setId(localStorage.getItem(KEY));
    } catch {
      setId(null);
    }
  }, []);

  if (id === undefined) return null;
  if (!id) return <p className="muted">This browser has no Politicle device ID, so we hold no game data linked to it.</p>;

  async function copy() {
    try {
      await navigator.clipboard.writeText(id as string);
      setCopied(true);
    } catch {
      /* clipboard blocked: the ID is still shown for manual copying */
    }
  }

  return (
    <p className="device-id">
      Your device ID in this browser: <code>{id}</code>{' '}
      <button type="button" className="btn btn-ghost btn-small" onClick={copy}>
        {copied ? 'Copied' : 'Copy'}
      </button>
    </p>
  );
}
