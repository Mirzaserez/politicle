# Tech

| Spec | Implementation |
|---|---|
| Frontend: Next.js on Vercel | [website/](../website/) (Vercel project root directory = `website`) |
| Backend: Supabase; anonymous scores in v1, auth in v1.1. Stores users, plays, scores and reports, not questions. | [supabase/migrations](../supabase/migrations/), [supabase-store.ts](../website/src/server/supabase-store.ts) |
| Vercel reads the Google Sheet live, caches each day's puzzle (revalidate about every 10 minutes), locks it once the day starts | [puzzles.ts](../website/src/content/puzzles.ts): 600s revalidate until the puzzle's date has begun in the earliest timezone (UTC+14), then cached with no revalidation |
| Answer checking in a Vercel server function; browser gets only "correct, tier X" or "wrong, lives left"; full list only after the 5th prompt | [/api/guess](../website/src/app/api/guess/route.ts), [/api/results](../website/src/app/api/results/route.ts) |
| One counted play per device per day (random browser ID) plus per-IP rate limit; replays allowed, not counted | [useDeviceId.ts](../website/src/ui/hooks/useDeviceId.ts), [/api/play](../website/src/app/api/play/route.ts), [rate-limit.ts](../website/src/server/rate-limit.ts), unique index `plays_one_counted_per_device` |
| Auth (v1.1): Google sign-in and email magic link, no passwords; guest stats and streak merge into the account | Flag `auth` in [features.ts](../website/src/config/features.ts); schema draft in [supabase/v1.1](../supabase/v1.1/) |
| Analytics: cookieless, no cookie banner; publish a GDPR privacy policy | `@vercel/analytics` in [layout.tsx](../website/src/app/layout.tsx); [privacy page](../website/src/app/privacy/page.tsx) (controllers and contact in [site.ts](../website/src/config/site.ts)); 24-month retention job in [0002_plays_retention.sql](../supabase/migrations/0002_plays_retention.sql) |
| One shared repo, PRs only, Vercel preview per PR, secrets in GitHub Secrets and Vercel env vars | [.github/](../.github/); `main` protected (PR plus `website`, `pipeline`, `secrets` checks); [website/.env.example](../website/.env.example) lists every variable |
| Keys never committed (repo is public) | [.gitignore](../.gitignore) blocks Google key files and credentials; `secrets` job (gitleaks) in [ci.yml](../.github/workflows/ci.yml) fails any change containing a key |

## Google Sheet access

The sheet holds every answer, so it must stay private. Publishing it to the web as CSV would expose the answers. The website and the pipeline read it with a Google service account that has view access (website) or edit access (pipeline).

## Notes

- The in-memory rate limiter counts per server instance. It caps bursts but is not a global limit across Vercel instances.
- Without Supabase env vars the site stores plays in memory (development only).
- Vercel project `politicle`: root `website`, functions in `fra1` ([vercel.json](../website/vercel.json)). Env vars: production `NEXT_PUBLIC_PUZZLE_EPOCH=2026-12-15` and `NEXT_PUBLIC_SITE_URL`; previews `NEXT_PUBLIC_PUZZLE_EPOCH=2026-12-01` (beta); both get `GOOGLE_SHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_JSON` (politicle-web, view-only), `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (Supabase secret key). Keys are entered in Vercel only.
- Previews share the production database, so the `plays` table is emptied on Dec 14 before launch.
- Supabase project `politicle` (org `Politicle`, free plan, Zurich) runs `0001_plays.sql`. New tables get no API access automatically; each migration grants what the server needs. Details: [supabase/README.md](../supabase/README.md).
- Without Google Sheet env vars the site serves the sample puzzle in `questions/sample/` (copied into `website/.generated/` at build).
