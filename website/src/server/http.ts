import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import { PROMPTS_PER_DAY } from '@/game/rules';
import { rateLimit } from './rate-limit';

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function clientIp(req: NextRequest): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown';
}

/** Wraps a route handler with the per-IP rate limit and uniform error responses. */
export function handler(fn: (req: NextRequest) => Promise<unknown>) {
  return async (req: NextRequest) => {
    const limit = rateLimit(clientIp(req));
    if (!limit.ok) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } });
    }
    try {
      return NextResponse.json(await fn(req), { headers: { 'Cache-Control': 'no-store' } });
    } catch (err) {
      if (err instanceof HttpError) return NextResponse.json({ error: err.message }, { status: err.status });
      console.error(err);
      return NextResponse.json({ error: 'Server error' }, { status: 500 });
    }
  };
}

export async function jsonBody(req: NextRequest): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    if (body && typeof body === 'object' && !Array.isArray(body)) return body as Record<string, unknown>;
  } catch {
    /* fall through */
  }
  throw new HttpError(400, 'Invalid JSON body');
}

export function uuidField(value: unknown, name: string): string {
  if (typeof value !== 'string' || !UUID.test(value)) throw new HttpError(400, `Invalid ${name}`);
  return value.toLowerCase();
}

export function puzzleNumberField(value: unknown): number {
  const n = typeof value === 'string' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 1 || n > 100_000) throw new HttpError(400, 'Invalid puzzle number');
  return n;
}

export function promptIndexField(value: unknown): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value >= PROMPTS_PER_DAY) {
    throw new HttpError(400, 'Invalid prompt index');
  }
  return value;
}

export function guessField(value: unknown): string {
  if (typeof value !== 'string') throw new HttpError(400, 'Invalid guess');
  const guess = value.trim();
  if (!guess || guess.length > 120) throw new HttpError(400, 'Invalid guess');
  return guess;
}
