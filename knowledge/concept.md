# Concept

- Daily politics quiz modeled on Krillion: open prompts with several valid answers, scored by rarity.
- 5 prompts per day, same puzzle for every player. Config: `PROMPTS_PER_DAY` in [website/src/game/rules.ts](../website/src/game/rules.ts).
- No time limit. A hint unlocks after 90 seconds per prompt.
- Mostly modern politics, plus occasional history (past governments, ideologies, coups).
- Domain: Politicle.io (no record at the .io registry on 2026-12-01; not yet bought). Config: [website/src/config/site.ts](../website/src/config/site.ts).
- Status: portfolio project published on the web, possible business later.
- Team: three people working asynchronously on their own computers (GitHub: Mirzaserez, eilknur, boraevinc); all build the site and share content review.
