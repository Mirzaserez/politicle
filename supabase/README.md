# Supabase

Stores users, plays, scores and reports. Never questions (those stay in the Google Sheet).

- [migrations/](migrations/): applied schema. v1 = `0001_plays.sql` (anonymous plays, one counted play per device per puzzle, `puzzle_stats` for the percentile curve).
  - `0002_plays_retention.sql`: monthly pg_cron job that deletes plays older than 24 months, as the privacy policy promises. Applied 2026-12-02.
- [v1.1/](v1.1/): drafts for login, guest merge, leaderboard, streaks, reports. Not applied. Add explicit grants before applying (see Project below).

## Apply

With the Supabase CLI linked to the project:

```bash
supabase db push
```

Or paste each file in `migrations/` into the SQL editor, in order.

## Project

- Supabase project `politicle` in the `Politicle` organization (free plan), region Central EU (Zurich, eu-central-2). Created 2026-12-02; `0001_plays.sql` applied the same day through the SQL editor.
- Created with "Grant API access to new tables automatically" off and "Enable RLS on new tables automatically" on. New tables get no API access until a migration grants it, so every migration must grant what the server needs (v1.1 drafts included).

## Keys

The website uses `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` on the server only (Vercel env vars). The service role gets `select`, `insert`, `update` on `plays` and `execute` on `puzzle_stats`, nothing more. `anon` and `authenticated` get no grants, RLS is on with no policies, so the public key has no access. Verified 2026-12-02: `anon` reading `plays` fails with "permission denied"; the service role can insert, update, read and call `puzzle_stats`.
