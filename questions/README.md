# Questions

The live question store is a private Google Sheet, one row per valid answer. Nothing in this folder is read in production except through that sheet. The website and Supabase never store questions in the repo or the database.

## Sheet columns

The first row of the sheet tab (default tab name `Questions`) must hold exactly these headers, in this order. A copy is in [sheet-template.csv](sheet-template.csv).

| Column | Format | Notes |
|---|---|---|
| `prompt_id` | `YYYYMMDD-N` | Date plus position N (1 to 5) in the day's order. The pipeline assigns N once per day at random (see [ordering.py](../pipeline/politicle_pipeline/ordering.py)). Same for every row of a prompt. |
| `date` | `YYYY-MM-DD` | Puzzle date. Puzzle number = days since `NEXT_PUBLIC_PUZZLE_EPOCH` + 1. |
| `prompt_text` | text | The prompt shown to players. Same for every row of a prompt. |
| `answer` | text | One valid answer, canonical name. |
| `aliases` | `a\|b\|c` | Other accepted spellings, pipe-separated. The pipeline adds Wikidata aliases. |
| `tier` | `Citizen`, `Councillor`, `Mayor`, `Minister`, `Prime Minister`, `President` | Exactly one `President` per prompt. Pageview tiering fills it; humans adjust. |
| `hint` | text | Hand-written nudge, e.g. "Two of the answers are in West Africa". Same for every row of a prompt. |
| `source_url` | `https://...` | Source for the answer list. |
| `context_note` | one line | Shown on the results screen. |
| `status` | `draft`, `approved`, `denied` (dropdown) | Only `approved` rows are served; `denied` rows are ignored. One reviewer sets `approved`. Automation never edits approved rows. |

## Row order

Rows are sorted by `date`, then `prompt_id`, then tier from Citizen (least rare) to President (rarest). Untiered rows sit at the end of their prompt. `python -m politicle_pipeline sort` re-sorts; `ingest` and `sync` do it automatically.

## Folders

- [sample/](sample/): one complete sample day used when no sheet is configured (local development and template previews). Facts in it are real and sourced, but it is not part of the live buffer.
- [drafts/](drafts/): local drafting briefs and drafted JSON from Claude Code. Git-ignored, because drafts contain answers.

## Rules a day must meet

- 5 prompts, positions 1 to 5.
- **Unbreakable rule:** every prompt has at least 6 valid answers, one per rarity tier. A prompt with fewer is replaced, never served, whatever its status.
- History prompts: 0, 1 or 2 (target odds 20% / 73% / 7%).
- See [knowledge/content-rules.md](../knowledge/content-rules.md) for the full content rules.
