# Roadmap

## v1 (launch Tuesday 29 December 2026)

Buffer deadline: puzzles #1 to #14 (Dec 29 to Jan 11, 70 prompts) approved by Dec 28.

| Feature | Status in this template |
|---|---|
| Daily game | Built |
| Lives | Built |
| Hints | Built |
| Results screen | Built |
| Share | Built |
| Guest stats | Built (browser storage) |
| Percentile curve | Built (needs Supabase) |
| Fixed modern map | Built (run `maps/scripts/build_modern_map.py` once) |

## v1.1

Login, guest merge, leaderboard, streaks, archive, report button, era maps. Each has a flag in [website/src/config/features.ts](../website/src/config/features.ts), all off. Schema drafts are in [supabase/v1.1/](../supabase/v1.1/).

## Open items

- Team roles inside the site build (all three build; split not yet defined).
