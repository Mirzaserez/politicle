# Look and feel

- Parliamentary style: deep navy, gold accents, seal-style badges per tier. Tokens in [globals.css](../website/src/app/globals.css); seals in [TierSeal.tsx](../website/src/ui/components/TierSeal.tsx).
- Board-game feel inspired by Risk: territory colours, thick borders, game-piece badges. No Risk name, logo, board art or card designs.
- Background: world map, decorative only. It never highlights answers: [MapBackground.tsx](../website/src/ui/components/MapBackground.tsx).
- Mobile: dimmed overlay and simplified border geometry (`world-mobile.svg`) behind the content.
- v1: one fixed modern map built from Natural Earth by [maps/scripts/build_modern_map.py](../maps/scripts/build_modern_map.py).
- v1.1: era rotation. The map era matches the day's history prompt when there is one, otherwise a random era. Source: aourednik/historical-basemaps (GPL-3.0); credit the author in the footer; map files stay in [maps/historical/](../maps/historical/).
- Modern borders: Natural Earth (public domain).

## Tier colours

| Tier | Colour |
|---|---|
| Citizen | Stone grey |
| Councillor | Green |
| Mayor | Blue |
| Minister | Purple |
| Prime Minister | Crimson |
| President | Gold |
