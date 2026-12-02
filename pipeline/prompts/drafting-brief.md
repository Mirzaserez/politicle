# Politicle drafting brief: {{DATE}}

You are drafting one day of Politicle, a daily politics quiz. Write the result as JSON to `{{OUTPUT}}`, then run:

```bash
cd pipeline && python -m politicle_pipeline check-draft ../{{OUTPUT}}
```

Fix every problem it reports before finishing.

## Today's slots

Draft exactly 5 prompts, one per slot. The order here does not matter; the pipeline shuffles it.

{{SLOTS}}

## Rules (from CLAUDE.md, all mandatory)

- Language: English.
- Every prompt is open and multi-answer. **Unbreakable rule: at least 6 valid answers (one per rarity tier).** If the complete answer list has fewer than 6, choose a different prompt or widen its scope (for example a longer date range). `check-draft` rejects anything below 6. Big sets (50+) are fine.
- Western = Europe (including Russia), US, Canada, Australia, New Zealand. Rest of world may include famous African and Asian events and people.
- Modern = 1990 to today. History = before 1990 (past governments, ideologies, coups). Balance history across regions over time.
- Factual and verifiable only. No opinion questions.
- Exclude any prompt whose answers could change within a month: no "current officeholder" prompts, no very recent news.
- Answer lists must be complete. Use deep search and check several sources; list every valid answer, not a sample.
- Each prompt needs: a hand-written hint that nudges without giving an answer away (e.g. "Two of the answers are in West Africa"), a source URL for the full answer list, and a one-line context note.
- Aliases: add common alternative names and spellings (short forms, former names where the prompt allows them). The pipeline adds Wikidata aliases later.
- Tiers: leave `tier` as `null`. The pipeline tiers by Wikipedia pageviews (fewer views = rarer). Then edge cases are adjusted and a human reviews. Each prompt ends with exactly one President answer.

## Output format

```json
{
  "date": "{{DATE}}",
  "prompts": [
    {
      "era": "modern",
      "region": "western",
      "text": "Name a country that joined the European Union in 2004.",
      "hint": "Two of the answers are islands in the Mediterranean.",
      "source_url": "https://en.wikipedia.org/wiki/2004_enlargement_of_the_European_Union",
      "context_note": "The largest single EU enlargement, on 1 May 2004, added ten countries.",
      "answers": [
        { "answer": "Czech Republic", "aliases": ["Czechia"], "tier": null }
      ]
    }
  ]
}
```

## After the pageview step

When the tiering step flags a prompt (ties, answers with no Wikipedia article), adjust those tiers in the sheet by hand or with Claude Code, keeping exactly one President per prompt. Then a reviewer sets `status` to `approved`.
