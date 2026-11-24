import { TIERS_HIGH_TO_LOW, TIER_INFO } from '@/game/tiers';
import type { GuestStats as Stats } from '../hooks/useGuestStats';
import { TierSeal } from './TierSeal';

/** Stats kept in this browser. */
export function GuestStats({ stats }: { stats: Stats | null }) {
  if (!stats || stats.played === 0) return null;
  return (
    <div className="card guest-stats">
      <h3>Your stats (this device)</h3>
      <dl className="stat-row">
        <div>
          <dt>Played</dt>
          <dd>{stats.played}</dd>
        </div>
        <div>
          <dt>Average</dt>
          <dd>{Math.round(stats.totalScore / stats.played)}</dd>
        </div>
        <div>
          <dt>Best</dt>
          <dd>{stats.bestScore}</dd>
        </div>
      </dl>
      <ul className="tier-counts">
        {TIERS_HIGH_TO_LOW.map((t) => (
          <li key={t}>
            <TierSeal tier={t} size={28} /> {TIER_INFO[t].label} <strong>{stats.tierCounts[t]}</strong>
          </li>
        ))}
        <li>
          <TierSeal tier={null} failed size={28} /> Out of lives <strong>{stats.failed}</strong>
        </li>
      </ul>
    </div>
  );
}
