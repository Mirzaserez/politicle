import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { LIVES_PER_PROMPT } from '@/game/rules';
import { hintsUsed, livesLost } from '@/game/scoring';
import type { Play, PromptState } from '@/game/types';
import { env } from './env';
import { VersionConflictError, type PlayStore, type PuzzleStats } from './store-types';

/** Row shape of public.plays (supabase/migrations/0001_plays.sql). */
interface PlayRow {
  id: string;
  device_id: string;
  puzzle_number: number;
  counted: boolean;
  state: { prompts: PromptState[] };
  score: number;
  hints_used: number;
  lives_lost: number;
  created_at: string;
  completed_at: string | null;
  version: number;
}

function fromRow(row: PlayRow): Play {
  return {
    id: row.id,
    deviceId: row.device_id,
    puzzleNumber: row.puzzle_number,
    counted: row.counted,
    prompts: row.state.prompts,
    score: row.score,
    createdAt: row.created_at,
    completedAt: row.completed_at,
    version: row.version,
  };
}

function toRow(play: Play): PlayRow {
  return {
    id: play.id,
    device_id: play.deviceId,
    puzzle_number: play.puzzleNumber,
    counted: play.counted,
    state: { prompts: play.prompts },
    score: play.score,
    hints_used: hintsUsed(play.prompts),
    lives_lost: livesLost(play.prompts, LIVES_PER_PROMPT),
    created_at: play.createdAt,
    completed_at: play.completedAt,
    version: play.version,
  };
}

/** Server-only access with the service role key. RLS is on with no policies, so browsers get nothing. */
export class SupabasePlayStore implements PlayStore {
  private db: SupabaseClient;

  constructor() {
    const { url, serviceRoleKey } = env.supabase();
    this.db = createClient(url, serviceRoleKey, { auth: { persistSession: false } });
  }

  async getPlay(id: string) {
    const { data, error } = await this.db.from('plays').select('*').eq('id', id).maybeSingle<PlayRow>();
    if (error) throw error;
    return data ? fromRow(data) : null;
  }

  async latestPlay(deviceId: string, puzzleNumber: number) {
    const { data, error } = await this.db
      .from('plays')
      .select('*')
      .eq('device_id', deviceId)
      .eq('puzzle_number', puzzleNumber)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle<PlayRow>();
    if (error) throw error;
    return data ? fromRow(data) : null;
  }

  async hasCountedPlay(deviceId: string, puzzleNumber: number) {
    const { count, error } = await this.db
      .from('plays')
      .select('id', { count: 'exact', head: true })
      .eq('device_id', deviceId)
      .eq('puzzle_number', puzzleNumber)
      .eq('counted', true);
    if (error) throw error;
    return (count ?? 0) > 0;
  }

  async insertPlay(play: Play) {
    const { data, error } = await this.db.from('plays').insert(toRow(play)).select('*').single<PlayRow>();
    // 23505 = unique violation on plays_one_counted_per_device: a parallel request won.
    if (error?.code === '23505') throw new VersionConflictError('Counted play already exists');
    if (error) throw error;
    return fromRow(data);
  }

  async savePlay(play: Play) {
    const row = { ...toRow(play), version: play.version + 1, updated_at: new Date().toISOString() };
    const { data, error } = await this.db
      .from('plays')
      .update(row)
      .eq('id', play.id)
      .eq('version', play.version)
      .select('*')
      .maybeSingle<PlayRow>();
    if (error) throw error;
    if (!data) throw new VersionConflictError('Play changed');
    return fromRow(data);
  }

  async puzzleStats(puzzleNumber: number, score: number): Promise<PuzzleStats> {
    const { data, error } = await this.db.rpc('puzzle_stats', { p_puzzle: puzzleNumber, p_score: score });
    if (error) throw error;
    return data as PuzzleStats;
  }
}
