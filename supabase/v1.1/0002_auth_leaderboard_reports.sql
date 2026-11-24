-- DRAFT for v1.1. Not applied. Move into ../migrations/ when v1.1 work starts.
-- Covers: login (Google + email magic link, configured in Supabase Auth, no passwords),
-- guest merge, leaderboard, streaks, missing-answer reports.

-- Profiles for logged-in players.
create table public.profiles (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) between 1 and 40),
  created_at   timestamptz not null default now()
);
alter table public.profiles enable row level security;

-- Guest merge: devices a user has claimed. Their counted plays, stats and streak move to the account.
create table public.user_devices (
  device_id  uuid primary key,
  user_id    uuid not null references auth.users (id) on delete cascade,
  claimed_at timestamptz not null default now()
);
alter table public.user_devices enable row level security;

alter table public.plays add column user_id uuid references auth.users (id) on delete set null;
-- Archive plays are free and never count toward streaks or leaderboards.
alter table public.plays add column is_archive boolean not null default false;

-- Leaderboard: logged-in players only. Ties break by fewer hints, then fewer lives lost.
create view public.leaderboard as
select
  p.puzzle_number,
  p.user_id,
  pr.display_name,
  p.score,
  p.hints_used,
  p.lives_lost,
  rank() over (partition by p.puzzle_number order by p.score desc, p.hints_used asc, p.lives_lost asc) as rank
from public.plays p
join public.profiles pr on pr.user_id = p.user_id
where p.counted and not p.is_archive and p.completed_at is not null and p.user_id is not null;

-- Missing-answer reports, logged for review. Accepted answers are added to the Google Sheet by hand.
create table public.reports (
  id            uuid primary key default gen_random_uuid(),
  puzzle_number integer not null,
  prompt_id     text not null,
  suggested     text not null check (char_length(suggested) between 1 and 120),
  device_id     uuid,
  user_id       uuid references auth.users (id) on delete set null,
  status        text not null default 'new' check (status in ('new', 'accepted', 'rejected')),
  created_at    timestamptz not null default now()
);
alter table public.reports enable row level security;
