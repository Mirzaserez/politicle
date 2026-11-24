# Scoring

| Tier (low to high) | Base points | With hint | Hint deduction |
|---|---|---|---|
| Citizen | 10 | 10 | 0% |
| Councillor | 20 | 18 | 10% |
| Mayor | 35 | 28 | 20% |
| Minister | 55 | 41 | 25% |
| Prime Minister | 80 | 54 | 32.5% |
| President | 100 | 60 | 40% |

- Max score: 500 per day (5 × President, no hints).
- Each prompt has exactly one President answer. On a rarity tie, the more viewed answer drops to Prime Minister.
- Tiers are author/pipeline assigned. Live player data does not override them.
- Big answer sets (50+ valid answers): every valid answer is accepted and tiered. The results screen shows at most 5 answers per tier.

## Where it lives

- Tier table (points, labels, colours, share emoji): [website/src/game/tiers.ts](../website/src/game/tiers.ts)
- Points and totals: [website/src/game/scoring.ts](../website/src/game/scoring.ts)
- 5-per-tier cap on big sets: [website/src/game/results.ts](../website/src/game/results.ts)
- One President per prompt and tie rule: [pipeline/politicle_pipeline/tiering.py](../pipeline/politicle_pipeline/tiering.py), checked by [validate.py](../pipeline/politicle_pipeline/validate.py)
- Python copy of the tier list: [pipeline/politicle_pipeline/tiers.py](../pipeline/politicle_pipeline/tiers.py). Keep both in sync.
