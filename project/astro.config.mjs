import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// PUBLIC_* settings are baked into the pages everyone downloads. Stop the build
// if a Supabase secret key was pasted into one by mistake.
for (const [name, value] of Object.entries(process.env)) {
  if (name.startsWith('PUBLIC_') && value?.trim().startsWith('sb_secret_')) {
    throw new Error(`${name} holds a Supabase secret key. Use the publishable key instead.`);
  }
}

export default defineConfig({
  site: 'https://www.slabsavvycpa.com',
  integrations: [
    react(),
    sitemap(),
  ],
  output: 'static',
});
