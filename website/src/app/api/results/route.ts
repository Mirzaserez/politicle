// POST { playId, deviceId } → full answer lists with tiers, context notes and sources.
// Refused until all 5 prompts are finished: nothing is revealed mid-game.
import { isComplete } from '@/game/play-state';
import { buildResults } from '@/game/results';
import { HttpError, handler, jsonBody, uuidField } from '@/server/http';
import { availablePuzzle, ownedPlay } from '@/server/play-service';

export const dynamic = 'force-dynamic';

export const POST = handler(async (req) => {
  const body = await jsonBody(req);
  const play = await ownedPlay(uuidField(body.playId, 'playId'), uuidField(body.deviceId, 'deviceId'));
  if (!isComplete(play)) throw new HttpError(403, 'Finish all 5 prompts first');
  return buildResults(await availablePuzzle(play.puzzleNumber), play);
});
