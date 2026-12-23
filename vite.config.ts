import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig, type ViteUserConfig } from 'vitest/config';
// With the extension: Vite's planned native config loader needs it.
import { regionData, type DataFolder } from './vite.regionData.ts';
import { searchPages } from './vite.searchPages.ts';

/** The site with the map data of some folders. The browser tests add their own. */
export const siteConfig = (folders: readonly DataFolder[]): ViteUserConfig => ({
  // GitHub Pages serves the site from /<repository name>/; the deploy workflow sets BASE_PATH.
  base: process.env.BASE_PATH ?? '/',
  // The browser tests use their own cache, so they can run next to `npm run dev`.
  cacheDir: process.env.CACHE_DIR,
  plugins: [
    react(),
    regionData(folders),
    searchPages(folders),
    // Makes the site installable and stores it for use without internet.
    VitePWA({
      // Ask before updating, see UpdateNotice. Never reload while a player is typing.
      registerType: 'prompt',
      manifest: {
        name: 'TLD Interactive Map (fan-made)',
        short_name: 'TLD Map',
        description: 'Fan-made interactive map for The Long Dark',
        theme_color: '#161d22',
        background_color: '#161d22',
        display: 'standalone',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2}'],
        // The search index of all regions is a few MB of text, about a tenth of that when sent. The default limit is 2 MiB.
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
        // Maps are stored only when the player chooses them, see src/data/offlineMaps.ts.
        // The pages of the regions are not needed either: without internet, index.html opens in their place.
        globIgnores: [
          'social-preview.jpg',
          'maps/**',
          'interiors/**',
          // The privacy notice is kept, or the map would open in its place too.
          '!(privacy)/index.html',
          'google*.html',
        ],
        navigateFallbackDenylist: [/\/(?:sitemap\.xml|indexnow\.txt)$/],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: /\/(?:maps|interiors|data)\/.+\?v=/,
            // Copied into the service worker as text, so it cannot use anything from this file.
            handler: async ({ request }) =>
              (await caches.match(request, { ignoreVary: true })) ?? fetch(request),
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});

export default defineConfig(siteConfig([{ data: 'src/data', images: 'public' }]));
