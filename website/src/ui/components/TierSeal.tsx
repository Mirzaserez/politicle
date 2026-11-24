import { TIER_INFO, type Tier } from '@/game/tiers';

const RANK: Record<Tier, number> = { citizen: 1, councillor: 2, mayor: 3, minister: 4, prime_minister: 5, president: 6 };

/** Seal-style badge per tier: scalloped wax seal, gold rim, stars for rank. */
export function TierSeal({ tier, size = 56, failed = false }: { tier: Tier | null; size?: number; failed?: boolean }) {
  const color = tier ? `var(${TIER_INFO[tier].colorVar})` : 'var(--seal-empty)';
  const label = failed ? 'Out of lives' : tier ? TIER_INFO[tier].label : 'Not played';
  const stars = tier ? RANK[tier] : 0;
  const scallops = 16;
  const points = Array.from({ length: scallops * 2 }, (_, i) => {
    const r = i % 2 === 0 ? 48 : 43;
    const a = (Math.PI * i) / scallops;
    return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`;
  }).join(' ');

  return (
    <svg className="tier-seal" width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={label}>
      <polygon points={points} fill={color} stroke="var(--gold)" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="50" cy="50" r="32" fill="none" stroke="var(--gold)" strokeWidth="2.5" />
      <circle cx="50" cy="50" r="27" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" strokeDasharray="2 3" />
      {failed ? (
        <path d="M38 38 L62 62 M62 38 L38 62" stroke="var(--gold)" strokeWidth="6" strokeLinecap="round" />
      ) : (
        // One star in the centre for Citizen; otherwise stars evenly spaced on a ring.
        Array.from({ length: stars }, (_, i) => {
          const angle = -Math.PI / 2 + (2 * Math.PI * i) / stars;
          const ring = stars === 1 ? 0 : 15;
          return <Star key={i} x={50 + ring * Math.cos(angle)} y={50 + ring * Math.sin(angle)} r={stars === 1 ? 13 : 8} />;
        })
      )}
    </svg>
  );
}

function Star({ x, y, r }: { x: number; y: number; r: number }) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (Math.PI * i) / 5;
    return `${x + rad * Math.cos(a)},${y + rad * Math.sin(a)}`;
  }).join(' ');
  return <polygon points={pts} fill="var(--parchment)" stroke="var(--navy-950)" strokeWidth="1.5" strokeLinejoin="round" />;
}
