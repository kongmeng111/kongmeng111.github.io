import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// User site repo: no base path. Deploy via GitHub Actions once the repo exists.
export default defineConfig({
  site: 'https://kongmeng111.github.io',
  integrations: [react()],
});
