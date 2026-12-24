/**
 * The server-side Supabase key, whichever kind the project has.
 *
 * The new secret keys arrive in SUPABASE_SECRET_KEYS as a JSON object keyed by
 * key name ("default" is the one the dashboard creates). Until that exists the
 * old SUPABASE_SERVICE_ROLE_KEY is used, so this can be deployed before the new
 * keys are created and keeps working after the old ones are switched off.
 */
export function getSupabaseSecretKey(): string {
  const raw = Deno.env.get('SUPABASE_SECRET_KEYS')
  if (raw) {
    try {
      const key = JSON.parse(raw)?.default
      if (typeof key === 'string' && key) return key
    } catch {
      // Never log the value itself.
      console.error('supabase_secret_keys_unreadable')
    }
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
}
