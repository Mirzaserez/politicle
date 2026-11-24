# Results and social

| Rule | Version | Where it lives |
|---|---|---|
| After all 5 prompts: full answer list with tiers, context notes and source links. Nothing revealed mid-game. | v1 | [/api/results](../website/src/app/api/results/route.ts) refuses until the play is complete; [ResultsScreen.tsx](../website/src/ui/components/ResultsScreen.tsx) |
| Share text: puzzle number, total score, one emoji per prompt for its tier, a hint marker. No answers. | v1 | [share.ts](../website/src/game/share.ts) |
| Percentile and bell curve unlock at 50 plays; below that "Curve unlocks at 50 players" with a live counter (e.g. 23/50) | v1 | [/api/stats](../website/src/app/api/stats/route.ts), [PercentileCurve.tsx](../website/src/ui/components/PercentileCurve.tsx), SQL `puzzle_stats` in [supabase/migrations](../supabase/migrations/) |
| Guest stats | v1 | Browser-only: [useGuestStats.ts](../website/src/ui/hooks/useGuestStats.ts), [GuestStats.tsx](../website/src/ui/components/GuestStats.tsx) |
| Leaderboard: logged-in only; ties break by fewer hints, then fewer lives lost; streak shown | v1.1 | Flag `leaderboard` in [features.ts](../website/src/config/features.ts); SQL draft in [supabase/v1.1](../supabase/v1.1/). `plays.hints_used` and `plays.lives_lost` are already stored in v1. |
| Archive: past puzzles playable, free, not counted toward streaks or leaderboards | v1.1 | Flag `archive` |
| Missing-answer report button: logged for review; accepted answers go into the sheet | v1.1 | Flag `reportButton`; `reports` table draft in [supabase/v1.1](../supabase/v1.1/) |

## Share format

```
Politicle #12 · 385/500
🟨🟦⬜🟥🟪
💡×2
politicle.io
```

Emoji per tier: Citizen ⬜, Councillor 🟩, Mayor 🟦, Minister 🟪, Prime Minister 🟥, President 🟨, out of lives ⬛. The hint line appears only when hints were used.
