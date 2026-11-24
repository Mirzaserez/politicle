// Copies assets that live outside the website folder into it before dev/build:
//   maps/modern/*.svg                  -> public/maps/modern/
//   questions/sample/sample-puzzle.csv -> .generated/sample-puzzle.csv
// Map files stay in /maps (separate from game code, per the spec); this copy is git-ignored.
import { cpSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const website = join(dirname(fileURLToPath(import.meta.url)), '..');
const repo = join(website, '..');

const mapsSrc = join(repo, 'maps', 'modern');
const mapsDest = join(website, 'public', 'maps', 'modern');
mkdirSync(mapsDest, { recursive: true });
const svgs = existsSync(mapsSrc) ? readdirSync(mapsSrc).filter((f) => f.endsWith('.svg')) : [];
for (const file of svgs) cpSync(join(mapsSrc, file), join(mapsDest, file));
if (svgs.length === 0) {
  console.warn('[sync-assets] No map SVGs in maps/modern. Run: python3 maps/scripts/build_modern_map.py');
}

const sample = join(repo, 'questions', 'sample', 'sample-puzzle.csv');
const generated = join(website, '.generated');
mkdirSync(generated, { recursive: true });
if (existsSync(sample)) cpSync(sample, join(generated, 'sample-puzzle.csv'));

console.log(`[sync-assets] maps: ${svgs.length} file(s), sample puzzle: ${existsSync(sample) ? 'yes' : 'missing'}`);
