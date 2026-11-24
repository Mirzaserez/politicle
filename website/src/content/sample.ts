import 'server-only';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseCsv, puzzleFromRows, rowsFromTable } from './parse';
import type { Puzzle } from '@/game/types';

/**
 * The sample day from questions/sample/ (copied to .generated/ by scripts/sync-assets.mjs).
 * Used only when no Google Sheet is configured. Served for every puzzle number.
 */
export async function loadSamplePuzzle(puzzleNumber: number): Promise<Puzzle | null> {
  const csv = await readFile(join(process.cwd(), '.generated', 'sample-puzzle.csv'), 'utf8');
  const rows = rowsFromTable(parseCsv(csv));
  const sampleDate = rows[0]?.date;
  if (!sampleDate) return null;
  const puzzle = puzzleFromRows(rows, puzzleNumber, sampleDate);
  return puzzle && { ...puzzle, number: puzzleNumber };
}
