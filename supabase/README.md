# Supabase

Stores users, plays, scores and reports. Never questions (those stay in the Google Sheet).

- [migrations/](migrations/): applied schema. v1 = `0001_plays.sql` (anonymous plays, one counted play per device per puzzle, `puzzle_stats` for the percentile curve).
- [v1.1/](v1.1/): drafts for login, guest merge, leaderboard, streaks, reports. Not applied.

## Apply

With the Supabase CLI linked to the project:

```bash
supabase db push
```

Or paste each file in `migrations/` into the SQL editor, in order.

## Keys

The website uses `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` on the server only (Vercel env vars). RLS is enabled with no policies, so the public anon key has no access.
