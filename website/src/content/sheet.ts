import 'server-only';
import { JWT } from 'google-auth-library';
import { env } from '@/server/env';
import { rowsFromTable, type SheetRow } from './parse';

/** Reads the private question sheet with a service account (view access). */
export async function fetchSheetRows(): Promise<SheetRow[]> {
  const { sheetId, sheetRange, serviceAccountEmail, serviceAccountKey } = env.google();
  const auth = new JWT({
    email: serviceAccountEmail,
    key: serviceAccountKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });
  const { token } = await auth.getAccessToken();
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(sheetId)}/values/${encodeURIComponent(sheetRange)}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
  if (!res.ok) throw new Error(`Google Sheets API ${res.status}`);
  const data = (await res.json()) as { values?: string[][] };
  return rowsFromTable(data.values ?? []);
}
