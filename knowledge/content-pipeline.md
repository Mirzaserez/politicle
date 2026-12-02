# Content pipeline

```
 Claude Code (local, partner's Pro plan)         GitHub Actions (no LLM)                 Human
 ───────────────────────────────────────         ───────────────────────                 ─────
 brief  → draft JSON → check-draft → ingest  ─►  tier (pageviews) → aliases (Wikidata)  ─►  review in sheet,
                                   (status=draft)  → validate → write back to sheet          set status=approved
```

- Question store: Google Sheet, one row per valid answer. Columns and formats: [questions/README.md](../questions/README.md).
- Drafting: Python. The LLM step runs locally through Claude Code on a partner's Claude Pro plan (Pro has no API access), so no script calls an LLM API. `brief` writes a prompt file; Claude Code fills it in as JSON.
- GitHub Actions (no LLM): Wikipedia pageview tiering, Wikidata aliases, validation, sheet sync. Workflow: [.github/workflows/content-pipeline.yml](../.github/workflows/content-pipeline.yml).
- Auto-tiering: Wikipedia pageviews first (fewer views = rarer), the LLM adjusts edge cases (locally, in Claude Code, on rows flagged for review), then human review.
- Answer lists: built to be complete using AI and deep search (stated in the drafting brief).
- Approval: one reviewer sets `status` to `approved` (dropdown: `draft`, `approved`, `denied`). Approved rows are never changed by automation, except that `sort` may move them.
- Row order: date, then prompt, then rarity ascending (Citizen to President).
- Buffer: 14 days (70 prompts) approved before launch. `validate --require-buffer` fails when fewer than 14 consecutive approved days lie ahead.

## Commands

All from `pipeline/`: `python -m politicle_pipeline <command>`.

| Command | Runs where | What it does |
|---|---|---|
| `brief --date YYYY-MM-DD` | Local | Draws history count and regions, writes `questions/drafts/<date>.brief.md` |
| `check-draft <file>` | Local | Checks a drafted JSON file against the content rules |
| `ingest <file>` | Local | Randomises prompt order once, appends rows to the sheet with status `draft`, then sorts the sheet |
| `tier` | Actions | Pageview tiering for non-approved rows |
| `aliases` | Actions | Adds Wikidata aliases to non-approved rows |
| `validate [--require-buffer]` | Actions | Checks the whole sheet |
| `sort` | Actions or local | Orders rows by date, prompt, then rarity ascending |
| `sync` | Actions | `tier`, `aliases`, `sort`, then `validate` |
