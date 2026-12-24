// Throwaway: builds a preview with placeholder settings so it cannot reach any live service.
import { spawnSync } from 'node:child_process'
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('PUBLIC_')))
Object.assign(env, { PUBLIC_SUPABASE_URL: 'https://ssc.invalid', PUBLIC_SUPABASE_ANON_KEY: 'placeholder', PUBLIC_CARD_BOOKS_SUPABASE_URL: 'https://cards.invalid', PUBLIC_CARD_BOOKS_SUPABASE_ANON_KEY: 'placeholder' })
process.exit(spawnSync('npx', ['astro', 'build'], { env, stdio: 'inherit' }).status ?? 1)
