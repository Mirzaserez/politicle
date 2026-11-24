// POST { playId, deviceId, promptIndex, guess, strict? }
// Answer checking happens only here. The browser gets "correct, tier X", "wrong, lives left",
// or "did you mean X?" — never the answer list. `strict: true` is the "No" on "Did you mean".
import { applyGuess, type GuessOutcome } from '@/game/play-state';
import { toPublicPlay } from '@/game/public-view';
import type { Tier } from '@/game/tiers';
import { HttpError, guessField, handler, jsonBody, promptIndexField, uuidField } from '@/server/http';
import { updatePlay } from '@/server/play-service';

export const dynamic = 'force-dynamic';

export type GuessResponse =
  | { result: 'correct'; tier: Tier; answer: string; points: number }
  | { result: 'wrong'; livesLeft: number }
  | { result: 'did_you_mean'; suggestion: string }
  | { result: 'duplicate' };

function toResponse(outcome: GuessOutcome): GuessResponse {
  switch (outcome.kind) {
    case 'correct':
      return { result: 'correct', tier: outcome.answer.tier, answer: outcome.answer.name, points: outcome.points };
    case 'wrong':
      return { result: 'wrong', livesLeft: outcome.livesLeft };
    case 'did_you_mean':
      return { result: 'did_you_mean', suggestion: outcome.suggestion };
    case 'duplicate':
      return { result: 'duplicate' };
    case 'not_active':
      throw new HttpError(409, 'Prompt is not active');
  }
}

export const POST = handler(async (req) => {
  const body = await jsonBody(req);
  const promptIndex = promptIndexField(body.promptIndex);
  const guess = guessField(body.guess);
  const { play, puzzle, result } = await updatePlay(uuidField(body.playId, 'playId'), uuidField(body.deviceId, 'deviceId'), (current, pz) => {
    const r = applyGuess(current, pz.prompts[promptIndex], promptIndex, guess, { strict: body.strict === true, now: new Date() });
    return { play: r.play, result: toResponse(r.outcome) };
  });
  return { ...result, play: toPublicPlay(play, puzzle) };
});
