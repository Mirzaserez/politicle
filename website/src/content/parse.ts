// Turns question-store rows (one per answer) into a day's puzzle. Column spec: questions/README.md.
import { MIN_ANSWERS_PER_PROMPT, PROMPTS_PER_DAY } from '@/game/rules';
import { parseTier } from '@/game/tiers';
import type { Answer, Prompt, Puzzle } from '@/game/types';

export const SHEET_COLUMNS = [
  'prompt_id',
  'date',
  'prompt_text',
  'answer',
  'aliases',
  'tier',
  'hint',
  'source_url',
  'context_note',
  'status',
] as const;

export type SheetRow = Record<(typeof SHEET_COLUMNS)[number], string>;

const PROMPT_ID = /^(\d{8})-([1-9])$/;

/** Maps a header row plus value rows to SheetRow objects. Unknown columns are ignored. */
export function rowsFromTable(table: string[][]): SheetRow[] {
  const [header, ...body] = table;
  if (!header) return [];
  const index = header.map((h) => h.trim().toLowerCase().replace(/\s+/g, '_'));
  return body
    .filter((cells) => cells.some((c) => c && c.trim()))
    .map((cells) => {
      const row = {} as SheetRow;
      for (const col of SHEET_COLUMNS) {
        const i = index.indexOf(col);
        row[col] = i === -1 ? '' : (cells[i] ?? '').trim();
      }
      return row;
    });
}

/** Minimal RFC 4180 CSV parser (quotes, escaped quotes, newlines in quotes). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

/**
 * Builds the puzzle for `date` from approved rows only. Returns null unless the day has exactly
 * PROMPTS_PER_DAY prompts at positions 1..5, each with 2+ answers and exactly one President.
 */
export function puzzleFromRows(rows: readonly SheetRow[], puzzleNumber: number, date: string): Puzzle | null {
  const approved = rows.filter((r) => r.status.toLowerCase() === 'approved' && r.date === date);
  const byPrompt = new Map<string, SheetRow[]>();
  for (const r of approved) byPrompt.set(r.prompt_id, [...(byPrompt.get(r.prompt_id) ?? []), r]);

  const prompts: Prompt[] = [];
  for (const [promptId, group] of byPrompt) {
    const m = PROMPT_ID.exec(promptId);
    if (!m) return null;
    const first = group[0];
    const answers: Answer[] = [];
    for (const [i, r] of group.entries()) {
      const tier = parseTier(r.tier);
      if (!tier || !r.answer) return null;
      answers.push({
        id: `${promptId}:${i}`,
        name: r.answer,
        aliases: r.aliases.split('|').map((a) => a.trim()).filter(Boolean),
        tier,
        sourceUrl: r.source_url && r.source_url !== first.source_url ? r.source_url : undefined,
        contextNote: r.context_note && r.context_note !== first.context_note ? r.context_note : undefined,
      });
    }
    if (answers.length < MIN_ANSWERS_PER_PROMPT || answers.filter((a) => a.tier === 'president').length !== 1) return null;
    prompts.push({
      id: promptId,
      position: Number(m[2]),
      text: first.prompt_text,
      hint: first.hint,
      sourceUrl: first.source_url,
      contextNote: first.context_note,
      answers,
    });
  }

  prompts.sort((a, b) => a.position - b.position);
  const positionsOk = prompts.length === PROMPTS_PER_DAY && prompts.every((p, i) => p.position === i + 1);
  return positionsOk ? { number: puzzleNumber, date, prompts } : null;
}
