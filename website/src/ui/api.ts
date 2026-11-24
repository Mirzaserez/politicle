// Browser-side calls to the API routes.
import type { GuessResponse } from '@/app/api/guess/route';
import type { StatsResponse } from '@/app/api/stats/route';
import type { PublicPlay } from '@/game/public-view';
import type { PuzzleResults } from '@/game/results';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, { ...init, headers: { 'Content-Type': 'application/json' }, cache: 'no-store' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, (data as { error?: string }).error ?? 'Request failed');
  return data as T;
}

const post = <T>(path: string, body: unknown) => call<T>(path, { method: 'POST', body: JSON.stringify(body) });

export interface PlayRef {
  playId: string;
  deviceId: string;
}

export const api = {
  play: (deviceId: string, puzzleNumber: number, replay = false) => post<PublicPlay>('/api/play', { deviceId, puzzleNumber, replay }),
  open: (ref: PlayRef, promptIndex: number) => post<PublicPlay>('/api/open', { ...ref, promptIndex }),
  hint: (ref: PlayRef, promptIndex: number) => post<PublicPlay>('/api/hint', { ...ref, promptIndex }),
  guess: (ref: PlayRef, promptIndex: number, guess: string, strict = false) =>
    post<GuessResponse & { play: PublicPlay }>('/api/guess', { ...ref, promptIndex, guess, strict }),
  results: (ref: PlayRef) => post<PuzzleResults>('/api/results', ref),
  stats: (puzzleNumber: number, score: number) => call<StatsResponse>(`/api/stats?puzzle=${puzzleNumber}&score=${score}`),
};
