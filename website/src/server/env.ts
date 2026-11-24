import 'server-only';

function read(name: string): string {
  return process.env[name]?.trim() ?? '';
}

export const env = {
  hasGoogleSheet(): boolean {
    return Boolean(read('GOOGLE_SHEET_ID') && read('GOOGLE_SERVICE_ACCOUNT_EMAIL') && read('GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY'));
  },
  google() {
    return {
      sheetId: read('GOOGLE_SHEET_ID'),
      sheetRange: read('GOOGLE_SHEET_RANGE') || 'Questions!A:J',
      serviceAccountEmail: read('GOOGLE_SERVICE_ACCOUNT_EMAIL'),
      serviceAccountKey: read('GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY').replace(/\\n/g, '\n'),
    };
  },
  hasSupabase(): boolean {
    return Boolean(read('SUPABASE_URL') && read('SUPABASE_SERVICE_ROLE_KEY'));
  },
  supabase() {
    return { url: read('SUPABASE_URL'), serviceRoleKey: read('SUPABASE_SERVICE_ROLE_KEY') };
  },
  rateLimitPerMinute(): number {
    return Number(read('RATE_LIMIT_PER_MINUTE')) || 60;
  },
  isDevelopment(): boolean {
    return process.env.NODE_ENV === 'development';
  },
};
