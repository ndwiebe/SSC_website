// Public Supabase keys for the browser, whichever kind is configured.
//
// Each project's new publishable key (sb_publishable_...) wins when its
// variable is set; until then the older anon key is used, so the site builds
// and works before, during and after the switch.

const pick = (...values: (string | undefined)[]) =>
  values.map((value) => value?.trim()).find(Boolean) ?? '';

// This site's own project (sign-ups).
export const supabaseUrl = pick(import.meta.env.PUBLIC_SUPABASE_URL);
export const supabasePublicKey = pick(
  import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  import.meta.env.PUBLIC_SUPABASE_ANON_KEY
);

// The separate card-books project (/inventory).
export const cardBooksUrl = pick(import.meta.env.PUBLIC_CARD_BOOKS_SUPABASE_URL);
export const cardBooksPublicKey = pick(
  import.meta.env.PUBLIC_CARD_BOOKS_SUPABASE_PUBLISHABLE_KEY,
  import.meta.env.PUBLIC_CARD_BOOKS_SUPABASE_ANON_KEY
);

/**
 * Key headers for a direct edge function call. New keys go on `apikey` only:
 * they are not JWTs, and Supabase can reject one sent as a Bearer token.
 */
export function functionAuthHeaders(key: string): Record<string, string> {
  if (!key) return {};
  return key.startsWith('sb_') ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` };
}
