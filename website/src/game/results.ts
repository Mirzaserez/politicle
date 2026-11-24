// Results screen data. Built only after all 5 prompts are finished.
import { BIG_ANSWER_SET, RESULTS_MAX_PER_TIER } from './rules';
import { TIERS_HIGH_TO_LOW, type Tier } from './tiers';
import type { Play, PromptStatus, Puzzle } from './types';

export interface ResultAnswer {
  name: string;
  tier: Tier;
  sourceUrl?: string;
  contextNote?: string;
  isPlayerAnswer: boolean;
}

export interface ResultTierGroup {
  tier: Tier;
  answers: ResultAnswer[];
  /** Answers in this tier not listed (big answer sets only). */
  hiddenCount: number;
}

export interface ResultPrompt {
  position: number;
  text: string;
  hint: string;
  sourceUrl: string;
  contextNote: string;
  status: PromptStatus;
  hintUsed: boolean;
  livesLeft: number;
  playerAnswer: string | null;
  playerTier: Tier | null;
  points: number;
  totalAnswers: number;
  tiers: ResultTierGroup[];
}

export interface PuzzleResults {
  puzzleNumber: number;
  score: number;
  prompts: ResultPrompt[];
}

export function buildResults(puzzle: Puzzle, play: Play): PuzzleResults {
  const prompts = puzzle.prompts.map((prompt, i): ResultPrompt => {
    const state = play.prompts[i];
    const big = prompt.answers.length >= BIG_ANSWER_SET;

    const tiers = TIERS_HIGH_TO_LOW.map((tier): ResultTierGroup => {
      const all: ResultAnswer[] = prompt.answers
        .filter((a) => a.tier === tier)
        .map((a) => ({
          name: a.name,
          tier: a.tier,
          sourceUrl: a.sourceUrl,
          contextNote: a.contextNote,
          isPlayerAnswer: a.id === state.answerId,
        }));
      if (!big || all.length <= RESULTS_MAX_PER_TIER) return { tier, answers: all, hiddenCount: 0 };
      // Keep the player's own answer visible inside the cap.
      const mine = all.filter((a) => a.isPlayerAnswer);
      const rest = all.filter((a) => !a.isPlayerAnswer).slice(0, RESULTS_MAX_PER_TIER - mine.length);
      const shown = [...mine, ...rest];
      return { tier, answers: shown, hiddenCount: all.length - shown.length };
    }).filter((g) => g.answers.length > 0);

    return {
      position: prompt.position,
      text: prompt.text,
      hint: prompt.hint,
      sourceUrl: prompt.sourceUrl,
      contextNote: prompt.contextNote,
      status: state.status,
      hintUsed: state.hintUsed,
      livesLeft: state.livesLeft,
      playerAnswer: state.answerName,
      playerTier: state.tier,
      points: state.points,
      totalAnswers: prompt.answers.length,
      tiers,
    };
  });
  return { puzzleNumber: puzzle.number, score: play.score, prompts };
}
