import react from '@vitejs/plugin-react';
import { defineConfig, type ViteUserConfig } from 'vitest/config';
// With the extension: Vite's planned native config loader needs it.
import type { DataFolder } from './vite.edits.ts';
import { regionData } from './vite.regionData.ts';
import { searchPages } from './vite.searchPages.ts';
import { workshop } from './vite.workshop.ts';

/** The site with the map data of some folders. The browser tests add their own. */
export const siteConfig = (folders: readonly DataFolder[]): ViteUserConfig => ({
  // GitHub Pages serves the site from /<repository name>/; the deploy workflow sets BASE_PATH.
  base: process.env.BASE_PATH ?? '/',
  // The browser tests use their own cache, so they can run next to `npm run dev`.
  cacheDir: process.env.CACHE_DIR,
  plugins: [react(), regionData(folders), searchPages(folders), workshop(folders)],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});

export default defineConfig(siteConfig([{ data: 'src/data', images: 'public' }]));
