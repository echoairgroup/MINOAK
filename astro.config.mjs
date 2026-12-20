import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

const isFirebaseBuild = process.env.SITE_TARGET === 'firebase';

export default defineConfig({
  site: isFirebaseBuild
    ? 'https://minoak-73d16.web.app'
    : 'https://echoairgroup.github.io',
  base: isFirebaseBuild ? '/' : '/MINOAK',
  integrations: [
    react(),
    // Firebase is the canonical public site. The GitHub Pages copy is a noindex fallback.
    ...(isFirebaseBuild ? [sitemap()] : []),
  ],
  output: 'static',
  build: {
    format: 'directory',
  },
});
