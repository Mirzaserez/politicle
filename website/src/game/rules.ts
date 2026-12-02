// Fixed game constants from CLAUDE.md. Change them there first.

export const PROMPTS_PER_DAY = 5;
/** Unbreakable rule: a prompt needs at least one valid answer per rarity tier (6). Fewer = not served. */
export const MIN_ANSWERS_PER_PROMPT = 6;
export const LIVES_PER_PROMPT = 3;
export const HINT_UNLOCK_MS = 90_000;
export const MAX_DAILY_SCORE = 500;

/** Percentile and bell curve unlock once a puzzle reaches this many counted plays. */
export const CURVE_UNLOCK_PLAYS = 50;

/** Answer sets this big show at most RESULTS_MAX_PER_TIER answers per tier on the results screen. */
export const BIG_ANSWER_SET = 50;
export const RESULTS_MAX_PER_TIER = 5;

/** Puzzle cache revalidation before the day starts (about every 10 minutes). */
export const PUZZLE_REVALIDATE_SECONDS = 600;
