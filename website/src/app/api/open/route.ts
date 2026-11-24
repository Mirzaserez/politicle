// POST { playId, deviceId, promptIndex } → records when the prompt was first shown (starts the hint timer).
import { activePromptIndex, openPrompt } from '@/game/play-state';
import { toPublicPlay } from '@/game/public-view';
import { HttpError, handler, jsonBody, promptIndexField, uuidField } from '@/server/http';
import { updatePlay } from '@/server/play-service';

export const dynamic = 'force-dynamic';

export const POST = handler(async (req) => {
  const body = await jsonBody(req);
  const promptIndex = promptIndexField(body.promptIndex);
  const { play, puzzle } = await updatePlay(uuidField(body.playId, 'playId'), uuidField(body.deviceId, 'deviceId'), (current) => {
    if (activePromptIndex(current) !== promptIndex) throw new HttpError(409, 'Prompt is not active');
    return { play: openPrompt(current, promptIndex, new Date()), result: null };
  });
  return toPublicPlay(play, puzzle);
});
