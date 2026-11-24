# Politicle

Daily politics quiz: 5 multi-answer prompts a day, scored by rarity. The spec lives in [CLAUDE.md](CLAUDE.md); read it before any change.

## Repository layout

| Folder | What lives there |
|---|---|
| [website/](website/) | Next.js app deployed on Vercel: pages, API routes, game logic, UI |
| [website/src/game/](website/src/game/) | Pure game rules: tiers, scoring, lives, hint timer, fuzzy matching, share text, results |
| [website/src/content/](website/src/content/) | Reads the Google Sheet, builds a day's puzzle, caches and locks it |
| [website/src/server/](website/src/server/) | Server-only code: Supabase play store, rate limit, request helpers |
| [website/src/ui/](website/src/ui/) | React components and hooks |
| [questions/](questions/) | Question store schema, sheet template, sample puzzle, local drafts (git-ignored) |
| [pipeline/](pipeline/) | Python content pipeline: drafting briefs, pageview tiering, Wikidata aliases, validation, sheet sync |
| [maps/](maps/) | Map files and their licences, kept apart from game code |
| [supabase/](supabase/) | Database migrations (plays and stats; v1.1 drafts) |
| [knowledge/](knowledge/) | Spec broken into topics, each mapped to the code that implements it |
| [.github/](.github/) | CI, the content pipeline workflow, PR template |

## Quick start (website)

Requires Node.js 20 or newer.

```bash
cd website
cp .env.example .env.local
npm install
npm run dev
```

With no Google Sheet or Supabase configured, the site serves the sample puzzle from `questions/sample/` and keeps plays in memory. Before launch day (puzzle #1 = `NEXT_PUBLIC_PUZZLE_EPOCH`), open `http://localhost:3000/?puzzle=1` in development to play.

## Quick start (pipeline)

```bash
cd pipeline
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python -m politicle_pipeline --help
```

## Workflow

One shared GitHub repo. All changes go through pull requests (no direct pushes to `main`); every PR gets a Vercel preview. Secrets live only in GitHub Secrets and Vercel environment variables.
