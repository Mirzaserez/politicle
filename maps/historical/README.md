# Historical maps (v1.1, not used in v1)

Era rotation: the map era matches the day's history prompt when there is one, otherwise a random era.

- Source: [aourednik/historical-basemaps](https://github.com/aourednik/historical-basemaps) by André Ourednik
- Licence: GPL-3.0. Keep these files in this folder, separate from the game code, with the upstream licence file alongside them.
- Credit: the author must be credited in the site footer. The footer credit is already written and appears when `features.eraMaps` is on (`website/src/config/features.ts`).

When v1.1 starts: add the chosen era GeoJSON files here with a copy of the upstream `LICENSE`, and extend the map build script to output one SVG per era.
