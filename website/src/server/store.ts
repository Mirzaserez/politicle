import 'server-only';
import { env } from './env';
import { MemoryPlayStore } from './memory-store';
import { SupabasePlayStore } from './supabase-store';
import type { PlayStore } from './store-types';

export { VersionConflictError, type PlayStore, type PuzzleStats } from './store-types';

// Kept on globalThis so the in-memory store survives hot reloads in development.
const holder = globalThis as typeof globalThis & { __politiclePlayStore?: PlayStore };

/** Supabase in production; in-memory when Supabase env vars are missing (development only). */
export function playStore(): PlayStore {
  if (!holder.__politiclePlayStore) {
    if (env.hasSupabase()) holder.__politiclePlayStore = new SupabasePlayStore();
    else {
      if (!env.isDevelopment()) console.warn('[politicle] Supabase not configured: plays are kept in memory and lost on restart.');
      holder.__politiclePlayStore = new MemoryPlayStore();
    }
  }
  return holder.__politiclePlayStore;
}
