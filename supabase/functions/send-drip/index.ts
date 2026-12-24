import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { sendEmail, DRIP_EMAILS } from '../_shared/emails.ts'
import { getSupabaseSecretKey } from '../_shared/supabaseKeys.ts'

const sha256 = async (text: string) =>
  new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))

/**
 * verify_jwt is off for this function, so this secret is the only lock on it.
 * DRIP_SECRET_SHA256 (hex) lets the function check the secret without holding
 * it; DRIP_SECRET is the plain-text alternative. With neither set, nobody gets in.
 */
async function hasValidDripSecret(provided: string): Promise<boolean> {
  const hash = (Deno.env.get('DRIP_SECRET_SHA256') ?? '').trim().toLowerCase()
  const plain = Deno.env.get('DRIP_SECRET') ?? ''
  if (!hash && !plain) {
    console.error('drip_secret_not_configured')
    return false
  }
  if (!provided) return false
  if (hash && !/^[0-9a-f]{64}$/.test(hash)) {
    console.error('drip_secret_sha256_malformed')
    return false
  }

  const actual = await sha256(provided)
  const expected = hash
    ? Uint8Array.from(hash.match(/../g)!, (byte) => Number.parseInt(byte, 16))
    : await sha256(plain)
  let difference = 0
  for (let i = 0; i < actual.length; i++) difference |= actual[i] ^ expected[i]
  return difference === 0
}

Deno.serve(async (req) => {
  if (!(await hasValidDripSecret(req.headers.get('x-drip-secret') ?? ''))) {
    return new Response(JSON.stringify({ error: 'unauthorized' }), { status: 401 })
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    getSupabaseSecretKey()
  )

  let sentCount = 0
  let queryFailed = false
  // Reverse stage order: a row advanced to stage 1 this run must not also
  // match the stage-2 query in the same run (backlogged rows would get two
  // emails at once; reversed, they pace one stage per daily run).
  for (const drip of [...DRIP_EMAILS].reverse()) {
    const cutoff = new Date(Date.now() - drip.afterDays * 24 * 60 * 60 * 1000).toISOString()
    const { data: due, error } = await supabase
      .from('waitlist_signups')
      .select('id, email')
      .eq('drip_stage', drip.stage - 1)
      .not('welcome_sent_at', 'is', null)
      .lt('created_at', cutoff)
      .limit(50)
    if (error) {
      console.error('drip_query_error', error.message)
      queryFailed = true
      continue
    }
    for (const row of due ?? []) {
      const ok = await sendEmail(row.email, drip.subject, drip.html)
      if (ok) {
        await supabase.from('waitlist_signups').update({ drip_stage: drip.stage }).eq('id', row.id)
        sentCount++
      }
    }
  }
  // A rejected database key must not look like a quiet day with nothing to send.
  return new Response(JSON.stringify({ success: !queryFailed, sent: sentCount }), {
    status: queryFailed ? 500 : 200,
    headers: { 'Content-Type': 'application/json' },
  })
})
