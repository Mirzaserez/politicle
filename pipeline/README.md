# Content pipeline (Python)

Turns drafted prompts into approved rows in the Google Sheet. Full flow and command table: [knowledge/content-pipeline.md](../knowledge/content-pipeline.md).

- The LLM step runs locally in Claude Code (a partner's Claude Pro plan has no API access). No code here calls an LLM.
- GitHub Actions runs the no-LLM steps: pageview tiering, Wikidata aliases, validation, sheet sync ([workflow](../.github/workflows/content-pipeline.yml)).
- Automation never edits `approved` rows. Pageview tiering only fills prompts that are still `draft` with no tiers.

## Setup

```bash
cd pipeline
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
```

Environment (never commit these; in Actions they come from GitHub Secrets):

| Variable | Meaning |
|---|---|
| `GOOGLE_SHEET_ID` | The question sheet's ID |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Service account key JSON (edit access to the sheet), or set `GOOGLE_SERVICE_ACCOUNT_FILE` to a local path |
| `GOOGLE_SHEET_TAB` | Tab name, default `Questions` |

## Daily drafting (local)

```bash
python -m politicle_pipeline brief --date 2026-12-15
# In Claude Code: "Follow questions/drafts/2026-12-15.brief.md"
python -m politicle_pipeline check-draft ../questions/drafts/2026-12-15.json
python -m politicle_pipeline ingest ../questions/drafts/2026-12-15.json
```

## Tests

```bash
python -m pytest
```
