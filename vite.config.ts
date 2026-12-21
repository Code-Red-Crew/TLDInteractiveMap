import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';
// With the extension: Vite's planned native config loader needs it.
import { MAX_STORED_FILE_BYTES } from './src/constants/offline.ts';

export default defineConfig({
  // GitHub Pages serves the site from /<repository name>/; the deploy workflow sets BASE_PATH.
  base: process.env.BASE_PATH ?? '/',
  // The browser tests use their own cache, so they can run next to `npm run dev`.
  cacheDir: process.env.CACHE_DIR,
  plugins: [
    react(),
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
        globIgnores: ['social-preview.png'],
        // Larger maps would not be stored; regions.test.ts checks every map against it.
        maximumFileSizeToCacheInBytes: MAX_STORED_FILE_BYTES,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
