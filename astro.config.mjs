import { defineConfig } from 'astro/config';

// Sitemap wird selbst erzeugt (src/pages/sitemap-index.xml.ts) – inkl. hreflang für alle Sprachversionen.
export default defineConfig({
  site: 'https://gebets-zeiten.de',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never', concurrency: 4 },
  vite: { build: { chunkSizeWarningLimit: 800 } },
});