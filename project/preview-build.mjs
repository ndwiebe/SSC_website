// Throwaway: builds with placeholder settings (cannot reach any live service) and compares every page with the live site.
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync } from 'node:fs'
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('PUBLIC_')))
Object.assign(env, { PUBLIC_SUPABASE_URL: 'https://ssc.invalid', PUBLIC_SUPABASE_ANON_KEY: 'placeholder', PUBLIC_CARD_BOOKS_SUPABASE_URL: 'https://cards.invalid', PUBLIC_CARD_BOOKS_SUPABASE_ANON_KEY: 'placeholder' })
const r = spawnSync('npx', ['astro', 'build'], { env, stdio: 'inherit' }); if (r.status !== 0) process.exit(1)
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((f) => f.isDirectory() ? walk(d + '/' + f.name) : f.name.endsWith('.html') ? [d + '/' + f.name] : [])
const norm = (h) => h.replace(/<script[\s\S]*?<\/script>/g, (s) => /ld\+json/.test(s) ? s : '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/\/_astro\/[^"' )]+/g, 'ASSET').replace(/ (uid|data-astro-cid-\w+|props|component-url|renderer-url|before-hydration-url)="[^"]*"/g, '')
const blocks = (h) => norm(h).split(/(?=<(?:p|h[1-6]|li|div|section|article|header|footer|main|nav|meta|link|title|table|script)\b)/).map((s) => s.trim()).filter(Boolean)
for (const f of walk('dist')) {
  const path = f.replace(/^dist/, '').replace(/\/index\.html$/, '').replace(/\.html$/, '') || '/'
  const live = await fetch('https://www.slabsavvycpa.com' + path); const L = blocks(await live.text()), N = blocks(readFileSync(f, 'utf8'))
  const gone = L.filter((b) => !N.includes(b)), add = N.filter((b) => !L.includes(b))
  console.log('CHECK', path, 'live', live.status, 'blocks', L.length, '->', N.length, 'removed', gone.length, 'added', add.length)
  for (const b of gone) console.log('CHECK   -', b.slice(0, 700)); for (const b of add) console.log('CHECK   +', b.slice(0, 700))
}
