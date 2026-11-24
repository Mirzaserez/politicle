// What the browser may see of a play. No answer lists, no tiers of answers not yet found.
import { activePromptIndex, isComplete } from './play-state';
import { MAX_DAILY_SCORE } from './rules';
import type { Tier } from './tiers';
import type { Play, PromptStatus, Puzzle } from './types';

export interface PublicPromptState {
  position: number;
  /** Null for prompts not reached yet. */
  text: string | null;
  status: PromptStatus;
  livesLeft: number;
  wrongGuesses: string[];
  openedAt: string | null;
  hintUsed: boolean;
  /** Sent only once the hint was taken. */
  hint: string | null;
  answerName: string | null;
  tier: Tier | null;
  points: number;
}

export interface PublicPlay {
  playId: string;
  puzzleNumber: number;
  counted: boolean;
  complete: boolean;
  activeIndex: number | null;
  score: number;
  maxScore: number;
  prompts: PublicPromptState[];
}

export function toPublicPlay(play: Play, puzzle: Puzzle): PublicPlay {
  const active = activePromptIndex(play);
  const reached = active === null ? play.prompts.length - 1 : active;
  return {
    playId: play.id,
    puzzleNumber: play.puzzleNumber,
    counted: play.counted,
    complete: isComplete(play),
    activeIndex: active,
    score: play.score,
    maxScore: MAX_DAILY_SCORE,
    prompts: play.prompts.map((state, i) => ({
      position: i + 1,
      text: i <= reached ? puzzle.prompts[i].text : null,
      status: state.status,
      livesLeft: state.livesLeft,
      wrongGuesses: state.wrongGuesses,
      openedAt: state.openedAt,
      hintUsed: state.hintUsed,
      hint: state.hintUsed ? puzzle.prompts[i].hint : null,
      answerName: state.answerName,
      tier: state.tier,
      points: state.points,
    })),
  };
}
