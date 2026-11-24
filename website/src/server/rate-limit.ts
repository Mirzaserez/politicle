import 'server-only';
import { env } from './env';

const WINDOW_MS = 60_000;
const hits = new Map<string, number[]>();

/**
 * Sliding one-minute window per IP. Counts per server instance: it caps bursts,
 * but is not a global limit across Vercel instances.
 */
export function rateLimit(ip: string, now = Date.now()): { ok: boolean; retryAfterSeconds: number } {
  const limit = env.rateLimitPerMinute();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= limit) {
    hits.set(ip, recent);
    return { ok: false, retryAfterSeconds: Math.ceil((recent[0] + WINDOW_MS - now) / 1000) };
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 10_000) {
    for (const [key, times] of hits) if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
  }
  return { ok: true, retryAfterSeconds: 0 };
}
