'use client';

import type { PuzzleResults } from '@/game/results';
import { MAX_DAILY_SCORE } from '@/game/rules';
import { buildShareText } from '@/game/share';
import { TIER_INFO } from '@/game/tiers';
import { site } from '@/config/site';
import type { GuestStats as Stats } from '../hooks/useGuestStats';
import { GuestStats } from './GuestStats';
import { PercentileCurve } from './PercentileCurve';
import { ShareButton } from './ShareButton';
import { TierSeal } from './TierSeal';

/** Shown after all 5 prompts: score, share, curve, then every answer with tier, context and source. */
export function ResultsScreen(props: { results: PuzzleResults; counted: boolean; stats: Stats | null; onReplay: () => void }) {
  const { results } = props;
  const shareText = buildShareText({
    puzzleNumber: results.puzzleNumber,
    score: results.score,
    prompts: results.prompts.map((p) => ({ tier: p.playerTier, hintUsed: p.hintUsed })),
    siteUrl: site.url,
  });

  return (
    <div className="results">
      <section className="card score-card">
        <p className="eyebrow">Politicle #{results.puzzleNumber}</p>
        <p className="score-big">
          {results.score}
          <span>/{MAX_DAILY_SCORE}</span>
        </p>
        {!props.counted && <p className="muted">Replay: this score is not counted.</p>}
        <ShareButton text={shareText} />
      </section>

      {props.counted && <PercentileCurve puzzleNumber={results.puzzleNumber} score={results.score} />}

      {results.prompts.map((p) => (
        <section key={p.position} className="card result-prompt">
          <header className="result-head">
            <TierSeal tier={p.playerTier} failed={p.status === 'failed'} size={48} />
            <div>
              <p className="eyebrow">Prompt {p.position}</p>
              <h3>{p.text}</h3>
              <p className="muted">
                {p.status === 'correct' && p.playerTier
                  ? `${p.playerAnswer} · ${TIER_INFO[p.playerTier].label} · ${p.points} points${p.hintUsed ? ' · hint used' : ''}`
                  : 'Out of lives · 0 points'}
              </p>
            </div>
          </header>

          <p className="context-note">{p.contextNote}</p>

          <div className="tier-groups">
            {p.tiers.map((group) => (
              <div key={group.tier} className="tier-group" style={{ ['--group-color' as string]: `var(${TIER_INFO[group.tier].colorVar})` }}>
                <h4>
                  <TierSeal tier={group.tier} size={24} /> {TIER_INFO[group.tier].label}
                </h4>
                <ul>
                  {group.answers.map((a) => (
                    <li key={a.name} className={a.isPlayerAnswer ? 'is-mine' : undefined}>
                      {a.sourceUrl ? (
                        <a href={a.sourceUrl} target="_blank" rel="noopener noreferrer">
                          {a.name}
                        </a>
                      ) : (
                        a.name
                      )}
                      {a.contextNote && <span className="answer-note"> · {a.contextNote}</span>}
                    </li>
                  ))}
                  {group.hiddenCount > 0 && <li className="muted">and {group.hiddenCount} more</li>}
                </ul>
              </div>
            ))}
          </div>

          <p className="source">
            {p.totalAnswers} valid answers · Hint: {p.hint} ·{' '}
            <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer">
              Source
            </a>
          </p>
        </section>
      ))}

      <GuestStats stats={props.stats} />

      <div className="center">
        <button type="button" className="btn btn-ghost" onClick={props.onReplay}>
          Play again (not counted)
        </button>
      </div>
    </div>
  );
}
