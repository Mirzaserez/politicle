-- v1: anonymous plays and scores. Supabase stores users, plays, scores and reports, never questions.
-- Access is server-only (service role key in Vercel). RLS is on with no policies, so the
-- anon/public key can read or write nothing.

create table public.plays (
  id            uuid primary key default gen_random_uuid(),
  -- Random ID generated in the player's browser (localStorage).
  device_id     uuid not null,
  puzzle_number integer not null check (puzzle_number > 0),
  -- One counted play per device per puzzle; replays are stored with counted = false.
  counted       boolean not null,
  -- Per-prompt state: lives, guesses, hint use, opened-at timestamp (hint timer), locked answer.
  state         jsonb not null,
  score         integer not null default 0 check (score between 0 and 500),
  -- Stored now for the v1.1 leaderboard tie-breaks (fewer hints, then fewer lives lost).
  hints_used    smallint not null default 0 check (hints_used between 0 and 5),
  lives_lost    smallint not null default 0 check (lives_lost between 0 and 15),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  completed_at  timestamptz,
  -- Optimistic concurrency: the server updates only when the version it read is unchanged.
  version       integer not null default 0
);

create unique index plays_one_counted_per_device
  on public.plays (device_id, puzzle_number)
  where counted;

create index plays_device_puzzle on public.plays (device_id, puzzle_number, created_at desc);

create index plays_puzzle_completed_scores
  on public.plays (puzzle_number, score)
  where counted and completed_at is not null;

alter table public.plays enable row level security;

-- The project does not grant new tables to the API roles automatically, so access is granted here:
-- the server key (service_role) only, and only what the site uses. anon and authenticated get nothing.
revoke all on table public.plays from anon, authenticated, service_role;
grant select, insert, update on table public.plays to service_role;

-- Percentile and bell curve data for one puzzle, from completed counted plays only.
-- histogram: 21 buckets of 25 points (index 20 holds a perfect 500).
create or replace function public.puzzle_stats(p_puzzle integer, p_score integer)
returns json
language sql
stable
security definer
set search_path = public
as $$
  with scores as (
    select score from plays
    where puzzle_number = p_puzzle and counted and completed_at is not null
  ),
  buckets as (
    select b, (select count(*) from scores where least(20, score / 25) = b) as n
    from generate_series(0, 20) as b
  )
  select json_build_object(
    'plays', (select count(*) from scores),
    'below', (select count(*) from scores where score < p_score),
    'equal', (select count(*) from scores where score = p_score),
    'histogram', (select json_agg(n order by b) from buckets)
  );
$$;

revoke all on function public.puzzle_stats(integer, integer) from public, anon, authenticated;
grant execute on function public.puzzle_stats(integer, integer) to service_role;
