import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://minoak-tools.web.app',
  integrations: [react(), sitemap()],
  output: 'static',
  build: {
    format: 'directory',
  },
});
