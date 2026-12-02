import 'server-only';

function read(name: string): string {
  return process.env[name]?.trim() ?? '';
}

/**
 * Google service account credentials. Either the whole key file pasted into
 * GOOGLE_SERVICE_ACCOUNT_JSON (as in the pipeline's GitHub secret), or the two
 * separate variables. The JSON wins when both are set.
 */
function googleCredentials(): { email: string; key: string } {
  const json = read('GOOGLE_SERVICE_ACCOUNT_JSON');
  if (json) {
    try {
      const parsed = JSON.parse(json) as { client_email?: string; private_key?: string };
      return { email: parsed.client_email?.trim() ?? '', key: parsed.private_key ?? '' };
    } catch {
      // Never log the value: it holds a private key.
      throw new Error('GOOGLE_SERVICE_ACCOUNT_JSON is not valid JSON');
    }
  }
  return {
    email: read('GOOGLE_SERVICE_ACCOUNT_EMAIL'),
    key: read('GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY').replace(/\\n/g, '\n'),
  };
}

export const env = {
  hasGoogleSheet(): boolean {
    if (!read('GOOGLE_SHEET_ID')) return false;
    const { email, key } = googleCredentials();
    return Boolean(email && key);
  },
  google() {
    const { email, key } = googleCredentials();
    return {
      sheetId: read('GOOGLE_SHEET_ID'),
      sheetRange: read('GOOGLE_SHEET_RANGE') || 'Questions!A:J',
      serviceAccountEmail: email,
      serviceAccountKey: key,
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
