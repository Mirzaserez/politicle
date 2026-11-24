'use client';

import { useState } from 'react';

export function ShareButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    try {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* share sheet dismissed or clipboard blocked */
    }
  }

  return (
    <div className="share">
      <pre className="share-preview">{text}</pre>
      <button type="button" className="btn btn-gold" onClick={share}>
        {copied ? 'Copied' : 'Share result'}
      </button>
    </div>
  );
}
