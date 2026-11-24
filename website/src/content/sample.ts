import 'server-only';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseCsv, puzzleFromRows, rowsFromTable } from './parse';
import type { Puzzle } from '@/game/types';

/**
 * Sample days from questions/sample/ (copied to .generated/ by scripts/sync-assets.mjs).
 * Used only when no Google Sheet is configured. Puzzle N plays sample day ((N - 1) mod days),
 * so consecutive puzzle numbers give different questions.
 */
export async function loadSamplePuzzle(puzzleNumber: number): Promise<Puzzle | null> {
  const csv = await readFile(join(process.cwd(), '.generated', 'sample-puzzle.csv'), 'utf8');
  const rows = rowsFromTable(parseCsv(csv));
  const dates = [...new Set(rows.map((r) => r.date))].sort();
  if (dates.length === 0) return null;
  const date = dates[(puzzleNumber - 1) % dates.length];
  return puzzleFromRows(rows, puzzleNumber, date);
}
