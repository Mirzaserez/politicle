// POST { deviceId, puzzleNumber, replay? } → the device's play for that puzzle (resumed or new).
import { toPublicPlay } from '@/game/public-view';
import { handler, jsonBody, puzzleNumberField, uuidField } from '@/server/http';
import { availablePuzzle, startOrResume } from '@/server/play-service';

export const dynamic = 'force-dynamic';

export const POST = handler(async (req) => {
  const body = await jsonBody(req);
  const deviceId = uuidField(body.deviceId, 'deviceId');
  const puzzleNumber = puzzleNumberField(body.puzzleNumber);
  const puzzle = await availablePuzzle(puzzleNumber);
  const play = await startOrResume(deviceId, puzzleNumber, body.replay === true);
  return toPublicPlay(play, puzzle);
});
