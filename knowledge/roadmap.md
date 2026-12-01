# Roadmap

## v1 (launch Dec 1 to 6, 2026)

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

- Register Politicle.io (no record at the .io registry on 2026-12-01; not yet bought).
- Team roles inside the site build (all three build; split not yet defined).
- Set the launch date: `NEXT_PUBLIC_PUZZLE_EPOCH` (puzzle #1), currently 2026-12-01.
