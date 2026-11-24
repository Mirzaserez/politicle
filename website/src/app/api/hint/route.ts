// POST { playId, deviceId, promptIndex } → the hint, if 90s have passed since the prompt first opened.
import { takeHint } from '@/game/play-state';
import { toPublicPlay } from '@/game/public-view';
import { HttpError, handler, jsonBody, promptIndexField, uuidField } from '@/server/http';
import { updatePlay } from '@/server/play-service';

export const dynamic = 'force-dynamic';

export const POST = handler(async (req) => {
  const body = await jsonBody(req);
  const promptIndex = promptIndexField(body.promptIndex);
  const { play, puzzle } = await updatePlay(uuidField(body.playId, 'playId'), uuidField(body.deviceId, 'deviceId'), (current) => {
    const r = takeHint(current, promptIndex, new Date());
    if (!r.ok && r.reason === 'locked') throw new HttpError(425, `Hint unlocks in ${Math.ceil((r.msLeft ?? 0) / 1000)}s`);
    if (!r.ok) throw new HttpError(409, 'Prompt is not active');
    return { play: r.play, result: null };
  });
  return toPublicPlay(play, puzzle);
});
