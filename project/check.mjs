// Throwaway: builds the site with placeholder settings and prints only yes/no facts.
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync, rmSync } from 'node:fs'
import http from 'node:http'
const OLD1='eyJ-placeholder-one', OLD2='eyJ-placeholder-two', N1='sb_publishable_placeholder1', N2='sb_publishable_placeholder2'
const strip = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('PUBLIC_')))
const base = { ...strip, PUBLIC_SUPABASE_URL: 'https://ssc.invalid', PUBLIC_CARD_BOOKS_SUPABASE_URL: 'https://cards.invalid' }
const build = (e) => { rmSync('dist', { recursive: true, force: true }); return spawnSync('npx', ['astro', 'build'], { env: { ...base, ...e }, encoding: 'utf8' }) }
const all = (d) => readdirSync(d, { withFileTypes: true }).flatMap((f) => f.isDirectory() ? all(d + '/' + f.name) : /\.(js|html)$/.test(f.name) ? [readFileSync(d + '/' + f.name, 'utf8')] : []).join('\n')
let bad = 0; const say = (n, ok) => { console.log('CHECK', ok ? 'PASS' : 'FAIL', n); if (!ok) bad++ }
const oldK = { PUBLIC_SUPABASE_ANON_KEY: OLD1, PUBLIC_CARD_BOOKS_SUPABASE_ANON_KEY: OLD2 }, newK = { PUBLIC_SUPABASE_PUBLISHABLE_KEY: N1, PUBLIC_CARD_BOOKS_SUPABASE_PUBLISHABLE_KEY: N2 }
let r = build(oldK), t = r.status === 0 ? all('dist') : ''
say('old settings only: site builds', r.status === 0); say('old settings only: both old keys used', t.includes(OLD1) && t.includes(OLD2) && !t.includes('sb_publishable_placeholder'))
r = build({ ...newK, PUBLIC_SUPABASE_ANON_KEY: '', PUBLIC_CARD_BOOKS_SUPABASE_ANON_KEY: '' })
say('new settings only: site builds', r.status === 0)
r = build({ ...newK, PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_secret_placeholder' })
say('secret key in a public setting: build refused', r.status !== 0 && /holds a Supabase secret key/.test(r.stdout + r.stderr) && !(r.stdout + r.stderr).includes('sb_secret_placeholder'))
r = build({ ...oldK, ...newK }); t = r.status === 0 ? all('dist') : console.log(r.stderr)
say('both settings: site builds', r.status === 0); say('both settings: new keys present, sign-up address present', t.includes(N1) && t.includes(N2) && t.includes('/functions/v1/submit-waitlist'))
for (const p of ['playbook', 'waitlist', 'inventory']) say('page exists: ' + p, readFileSync(`dist/${p}/index.html`, 'utf8').length > 2000)
// real supabase-js against a local listener
const { createClient } = await import('@supabase/supabase-js')
let seen; const s = http.createServer((q, a) => { seen = q.headers; a.setHeader('content-type', 'application/json'); a.end('[]') }).listen(0); await new Promise((k) => s.once('listening', k))
const c = createClient('http://127.0.0.1:' + s.address().port, N2); const { error } = await c.from('public_catalogue').select('id'); s.close()
say('card list library sends the new key on apikey', !error && seen.apikey === N2); console.log('CHECK INFO library also sends Authorization:', seen.authorization === 'Bearer ' + N2)
console.log('CHECK DONE, failures:', bad); process.exit(bad ? 1 : 0)
