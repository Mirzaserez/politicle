# Maps

Map files live here, separate from the game code. The website copies `modern/*.svg` into `website/public/maps/modern/` before each dev run and build (`website/scripts/sync-assets.mjs`); that copy is git-ignored.

The map is decorative only. It never highlights answers.

| Folder | Version | Source | Licence | Credit |
|---|---|---|---|---|
| [modern/](modern/) | v1 (one fixed modern map) | [Natural Earth](https://www.naturalearthdata.com/) 1:110m Admin 0 countries | Public domain | Footer credit (courtesy, not required) |
| [historical/](historical/) | v1.1 (era rotation) | [aourednik/historical-basemaps](https://github.com/aourednik/historical-basemaps) | GPL-3.0 | Required: credit the author in the footer |

## Build the modern map

```bash
python3 maps/scripts/build_modern_map.py
```

This downloads the Natural Earth GeoJSON once into `maps/.cache/` (git-ignored) and writes:

- `modern/world-desktop.svg`: full 1:110m geometry, territory colours by continent, thick navy borders
- `modern/world-mobile.svg`: simplified border geometry (fewer points), for phones

The style follows the spec: board-game territory colours and thick borders, with no Risk name, logo, board art or card designs. Commit both SVGs.
