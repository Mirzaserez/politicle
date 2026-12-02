# Content rules

- Language: English.
- Region split: 75% Western, 25% rest of world.
  - Western = Europe (including Russia), US, Canada, Australia, New Zealand.
  - Include occasional famous African and Asian events and people.
- Modern = 1990 to today. History = before 1990. History questions are balanced across regions.
- History prompts per day: 0 (20%), 1 (73%), 2 (7%, about once per fortnight). Max 2.
- **Unbreakable rule:** every prompt has at least 6 valid answers, one per rarity tier. A prompt with fewer is replaced, never served, whatever its status.
- Factual and verifiable only. No opinion questions.
- Exclude any prompt whose answers could change within a month (no "current officeholder" prompts, no very recent news).
- Every prompt carries a source URL and a one-line context note.

## Where it lives

- Drafting brief given to Claude Code (encodes every rule above): [pipeline/prompts/drafting-brief.md](../pipeline/prompts/drafting-brief.md)
- Per-day history count and region draw (20/73/7 and 75/25): [pipeline/politicle_pipeline/drafting.py](../pipeline/politicle_pipeline/drafting.py)
- Draft checks (era, region, history max 2, source URL, context note): `check_draft` in [drafting.py](../pipeline/politicle_pipeline/drafting.py)
- 6-answer minimum: `check_draft` and `validate` (error for every status), plus the website parser
- Sheet checks (source URL, one-line context note, hint present): [validate.py](../pipeline/politicle_pipeline/validate.py)

The sheet has no era or region column, so era and region are checked at the draft stage, before rows reach the sheet.
