# Politicle: project spec and memory

Read this file before every change or prompt in this folder. When a decision changes, update the relevant section and add a line to the decision log at the bottom.

Last updated: 2026-12-20 (launch postponed to 29 December)

## Concept

- Daily politics quiz website modeled on Krillion (krillion.io): open prompts with several valid answers, scored by rarity
- 5 prompts per day, the same puzzle for every player
- No time limit. A hint unlocks after 90 seconds per prompt.
- Mostly modern politics, plus occasional history (past governments, ideologies, coups)
- Domain: politicle.io, registered at Namecheap on 2026-12-01 (expires 2027-12-01, auto-renew on, domain privacy on). DNS (Namecheap BasicDNS) points to Vercel: A `@` → 216.198.79.1 and CNAME `www` → Vercel. www.politicle.io redirects (308) to politicle.io. Vercel issues the HTTPS certificate.
- Status: portfolio project, published on the web, possible business later
- Team: three people working asynchronously on their own computers (GitHub: Mirzaserez, eilknur07, boraevinc). All build the site and share content review.

## Game rules

- Daily reset at each player's local midnight. Puzzles are keyed by puzzle number.
- Every prompt is multi-answer. **Unbreakable rule:** every prompt has at least 6 valid answers, one per rarity tier. A prompt with fewer is replaced, never served, whatever its status.
- 3 lives per prompt. Each wrong guess costs one life.
- The first correct answer locks the prompt. No further guessing for a rarer answer.
- Losing all 3 lives scores 0 for that prompt. Wrong guesses have no point penalty beyond the life.
- Answer input: free text with fuzzy matching and aliases. A "Did you mean X?" confirm appears on near matches.
- Speed never affects score
- Hint: unlocks 90s after the prompt first opens. The timer is stored with a start timestamp, so reloading or leaving the tab does not reset it.
- Hint content: a hand-written nudge per prompt (e.g. "Two of the answers are in West Africa")
- Prompt order is random and the history prompt position is random. The pipeline decides both once per day, so every player sees the same order.

## Scoring

| Tier (low to high) | Base points | With hint | Hint deduction |
|---|---|---|---|
| Citizen | 10 | 10 | 0% |
| Councillor | 20 | 18 | 10% |
| Mayor | 35 | 28 | 20% |
| Minister | 55 | 41 | 25% |
| Prime Minister | 80 | 54 | 32.5% |
| President | 100 | 60 | 40% |

- Max score: 500 per day
- Each prompt has exactly one President answer. On a rarity tie, the more viewed answer drops to Prime Minister.
- Tiers are author/pipeline assigned. Live player data does not override them.
- Big answer sets (50+ valid answers): every valid answer is accepted and tiered. The results screen shows at most 5 answers per tier.

## Content rules

- Language: English
- Region split: 75% Western, 25% rest of world
  - Western = Europe (including Russia), US, Canada, Australia, New Zealand
  - Include occasional famous African and Asian events and people
- Modern = 1990 to today. History = before 1990. History questions are balanced across regions.
- History prompts per day: 0 (20%), 1 (73%), 2 (7%, about once per fortnight). Max 2.
- **Unbreakable rule:** every prompt has at least 6 valid answers, one per rarity tier. A prompt with fewer is replaced, never served, whatever its status.
- Factual and verifiable only. No opinion questions.
- Exclude any prompt whose answers could change within a month (no "current officeholder" prompts, no very recent news)
- Every prompt carries a source URL and a one-line context note

## Content pipeline

- Question store: Google Sheet, one row per valid answer
  - Columns: prompt_id, date, prompt text, answer, aliases, tier, hint, source URL, context note, status
  - Status is a dropdown: `draft`, `approved`, `denied`. Only `approved` is served; `denied` rows are ignored.
  - Row order: by date, then prompt, then rarity ascending (Citizen first, President last). The pipeline re-sorts after `ingest` and on every `sync`.
- Drafting: Python. The LLM step runs locally through Claude Code on a partner's Claude Pro plan (Pro does not include API access).
- GitHub Actions (no LLM): Wikipedia pageview tiering, Wikidata aliases, validation, sheet sync
- Auto-tiering: Wikipedia pageviews first (fewer views = rarer), the LLM adjusts edge cases, then human review
- Answer lists: built to be complete using AI and deep search
- Approval: one reviewer sets status to "approved"
- Buffer: 14 days (70 prompts) approved before launch

## Results and social

- After all 5 prompts: full answer list with tiers, context notes and source links. Nothing is revealed mid-game.
- Share text: puzzle number, total score, one emoji per prompt for its tier, a hint marker. No answers.
- Percentile and bell curve (v1): unlock once a puzzle reaches 50 plays. Below that, show "Curve unlocks at 50 players" with a live counter (e.g. 23/50).
- Leaderboard (v1.1): logged-in players only. Ties break by fewer hints, then fewer lives lost. Streak count shown alongside.
- Archive (v1.1): past puzzles playable, free, not counted toward streaks or leaderboards
- Missing-answer report button (v1.1): logged for review. Accepted answers go into the sheet.

## Tech

- Frontend: Next.js on Vercel
  - Vercel project `politicle` (Hobby plan, owned by Mirzaserez), root directory `website`, server functions in Frankfurt (`fra1`). Vercel's GitHub app can see only this repo. Live at politicle.io (politicle.vercel.app also works).
  - Production starts at puzzle #1 = 2026-12-29. Previews start at 2026-12-01 so the team can beta-test Dec 1 to 28.
  - Previews and production share the Supabase database. Beta plays use puzzle numbers 1 to 28, so the `plays` table is emptied on Dec 28 before launch.
- Backend: Supabase (anonymous scores in v1, auth in v1.1). Supabase stores users, plays, scores and reports, not questions.
  - Project `politicle` in its own `Politicle` organization (free plan, Central EU / Zurich). v1 schema applied.
  - New tables get no API access automatically. Each migration grants the server key (service role) only what it needs; the public key gets nothing.
- Questions: Vercel reads the Google Sheet live, caches each day's puzzle (revalidate about every 10 minutes), and locks it once the day starts
- Security:
  - Answer checking runs in a Vercel server function. The browser only receives "correct, tier X" or "wrong, lives left". The full answer list is sent only after the 5th prompt.
  - One counted play per device per day (random ID in the browser) plus a per-IP rate limit. Replays allowed, not counted.
- Auth (v1.1): Google sign-in and email magic link, no passwords. Guest stats and streak merge into the new account.
- Analytics: cookieless (Vercel Analytics or Plausible), no cookie banner. Publish a privacy policy (GDPR).
  - Privacy policy published at /privacy. Joint controllers: Timuçin Mirza Serez, Emir İknur, Bora Evinç. Contact privacy@politicle.io (Namecheap email forwarding).
  - Plays are deleted 24 months after they start (monthly Supabase pg_cron job). Update the policy before collecting anything new.
  - Written to apply worldwide: the same rights for every player, plus short sections for the EU/EEA, UK, Switzerland, US (CCPA and other states), Canada, Brazil, Australia and New Zealand. Payments, accounts and the future company are not covered yet; add them before the paywall launches.
- Workflow: one shared GitHub repo (github.com/Mirzaserez/politicle, public), PRs only (no direct pushes to main), a Vercel preview per PR, secrets in GitHub Secrets and Vercel env vars only
  - `main` is protected: a PR is required, the `website`, `pipeline` and `secrets` CI checks must pass on an up-to-date branch, no force pushes. Zero approvals required.
  - Key files never go in the repo: `.gitignore` blocks Google key files and stray credentials, and the `secrets` CI check (gitleaks) fails any change that contains a key.

## Look and feel

- Parliamentary style: deep navy, gold accents, seal-style badges per tier
- Board-game feel inspired by Risk (territory colours, thick borders, game-piece badges). No Risk name, logo, board art or card designs.
- Background: world map, decorative only (no highlighting of answers)
- Mobile: dimmed overlay and simplified border geometry behind the content
- v1: one fixed modern map
- v1.1: era rotation. The map era matches the day's history prompt when there is one, otherwise a random era.
  - Source: aourednik/historical-basemaps (GPL-3.0). Credit the author in the footer and keep the map files in their own folder, separate from the game code.
  - Modern borders: Natural Earth (public domain)

## Repository layout

- `website/`: Next.js app (Vercel root directory). `src/game` pure rules, `src/content` sheet reading and puzzle lock, `src/server` Supabase and rate limit, `src/ui` components, `src/app` pages and API routes
- `questions/`: sheet schema, template, sample day; `drafts/` is git-ignored because drafts contain answers
- `pipeline/`: Python content pipeline (brief, check-draft, ingest, tier, aliases, validate, sync)
- `maps/`: map files and licences, separate from game code; copied into the website at build
- `supabase/`: migrations (v1) and v1.1 drafts
- `knowledge/`: this spec split by topic, each rule mapped to the code that implements it

## Roadmap

- v1 (launch Tuesday 29 December 2026; puzzle #1 = 2026-12-29): daily game, lives, hints, results screen, share, guest stats, percentile curve, fixed modern map
  - Buffer deadline: puzzles #1 to #14 (Dec 29 to Jan 11, 70 prompts) approved by Dec 28
  - Dec 28: empty the Supabase `plays` table (beta plays share puzzle numbers with launch)
- v1.1: login, guest merge, leaderboard, streaks, archive, report button, era maps

## Open items

- Team roles inside the site build (all three build; split not yet defined)

## Decision log

- 2026-11-23/24: full spec settled in a design interview (this file)
- 2026-11-24: template site scaffolded. Implementation choices, open to change:
  - prompt_id = `YYYYMMDD-N`, where N is the day's position (1 to 5). This is how the pipeline's random order reaches the sheet without a new column.
  - Puzzle #1 = `NEXT_PUBLIC_PUZZLE_EPOCH` (default 2026-12-01). A puzzle locks once its date has begun in UTC+14.
  - The sheet stays private and is read with a Google service account. Publishing it as CSV would expose the answers.
  - Prompts are played one at a time, in order. "Did you mean X?": Yes submits X. No submits the original guess, which counts as wrong. Repeating a wrong guess costs no life.
  - Share emoji: Citizen ⬜, Councillor 🟩, Mayor 🟦, Minister 🟪, Prime Minister 🟥, President 🟨, out of lives ⬛, plus a "💡×N" line when hints were used
  - Era and region are checked at the draft stage, because the sheet has no columns for them
  - Pageview tiering only fills untiered `draft` prompts, so manual tier edits are never overwritten
  - The 5-per-tier results cap applies only to answer sets of 50 or more
- 2026-12-01: team is three people, not two: Mirzaserez (repo owner), eilknur and boraevinc (invited with write access)
- 2026-12-01: GitHub repo github.com/Mirzaserez/politicle made public so `main` can be protected on a free plan (branch protection on private repos needs GitHub Pro). Only the sample days' answers are in the repo; drafts and secrets stay out.
- 2026-12-01: politicle.io registered at Namecheap (1 year, auto-renew on, free domain privacy on, no PremiumDNS)
- 2026-12-01: secret guards added because the repo is public: `.gitignore` rules for Google key files and credentials, and a gitleaks `secrets` check in CI, required on `main`
- 2026-12-01: launch moved from Dec 1-6 to Tuesday 15 December 2026 (puzzle #1), to keep the full 14-day buffer; no questions were written by Dec 1
- 2026-12-02: Supabase project created in a separate `Politicle` organization (so teammates can join without access to other projects), region Zurich. Automatic API grants for new tables turned off; `0001_plays.sql` now grants the service role only select, insert, update and the stats function.
- 2026-12-02: Vercel project created (Hobby, functions in fra1). Previews use start date 2026-12-01 for a beta of the drafted Dec 1 to 14 days; production keeps 2026-12-15. The website reads the Google key as one `GOOGLE_SERVICE_ACCOUNT_JSON` value.
- 2026-12-02: politicle.io connected to Vercel. Namecheap parking records replaced by the A and www CNAME records Vercel asked for; politicle.io is the main address and www redirects to it.
- 2026-12-02: privacy policy written from what the code does. The three founders are joint controllers, privacy@politicle.io (forwarded by Namecheap) is the contact, and plays are kept 24 months (pg_cron cleanup in `0002_plays_retention.sql`). The page shows the visitor's device ID so they can quote it in a request.
- 2026-12-02: unbreakable rule: every prompt needs at least 6 answers (one per tier). 31 of the 75 drafted prompts (Dec 1 to 15) had fewer and were replaced with new `draft` prompts, keeping each day's positions and era mix; Dec 1 and 2 were already locked in the site cache, so their beta plays are unaffected. Enforced in `validate` (error for any status), `check-draft` and the website parser.
- 2026-12-02: sheet statuses reduced to a dropdown of `draft`, `approved`, `denied` (`review` and `rejected` dropped). Sheet rows sorted by date, prompt, then rarity ascending; new `sort` pipeline command, also run by `ingest` and `sync`.
- 2026-12-02: teammate's GitHub account is `eilknur07`, not `eilknur` (wrong name given). The invite to `eilknur` was cancelled and `eilknur07` invited with write access.
- 2026-12-03: privacy policy widened to worldwide coverage (regional sections, joint-controller arrangement, children, security and breach notice, international transfers, no political profiling). Payments and incorporation deliberately left out until the paywall is planned; incorporation candidates are a Delaware C-Corp or a UK Ltd, to be done before charging money.
- 2026-12-20: launch postponed from Tuesday 15 December to Tuesday 29 December 2026 (puzzle #1 = 2026-12-29). On Dec 20 politicle.io was showing "Puzzle #6 is not ready yet" (no approved puzzles). Previews keep the Dec 1 start, so Dec 15 to 28 become beta days. Buffer (Dec 29 to Jan 11) due by Dec 28, and `plays` is emptied on Dec 28.
