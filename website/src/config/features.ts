// Feature flags. v1 ships with everything below off; each maps to a v1.1 roadmap item in CLAUDE.md.
export const features = {
  /** Google sign-in and email magic link, no passwords; guest stats and streak merge into the account. */
  auth: false,
  /** Logged-in players only. Ties break by fewer hints, then fewer lives lost. Streak shown alongside. */
  leaderboard: false,
  streaks: false,
  /** Past puzzles playable, free, not counted toward streaks or leaderboards. */
  archive: false,
  /** Missing-answer report button, logged for review. */
  reportButton: false,
  /** Era rotation from aourednik/historical-basemaps (GPL-3.0). Also turns on the footer credit. */
  eraMaps: false,
} as const;
