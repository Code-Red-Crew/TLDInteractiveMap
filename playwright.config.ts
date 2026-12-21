import { defineConfig, devices } from '@playwright/test';

const port = 4173;
const devPort = 4174;
const devTests = /\.dev\.spec\.ts$/;
const offlineTests = /offline\.spec\.ts$/;
const basePath = '/TLDInteractiveMap/';
// Separate from dist/, so the tests can run at the same time as a normal build.
// The offline tests read it too.
const outDir = 'node_modules/.cache/e2e-site';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${port}${basePath}`,
    actionTimeout: 5000,
    trace: 'retain-on-failure',
    // Only the offline tests use the stored copy of the site.
    serviceWorkers: 'block',
  },
  projects: [
    {
      name: 'desktop',
      testIgnore: [devTests, offlineTests],
      use: { ...devices['Desktop Chrome'] },
    },
    { name: 'phone', testIgnore: [devTests, offlineTests], use: { ...devices['Pixel 7'] } },
    {
      name: 'offline',
      testMatch: offlineTests,
      use: { ...devices['Pixel 7'], serviceWorkers: 'allow' },
    },
    {
      // Developer tools exist only on the development server.
      name: 'dev',
      testMatch: devTests,
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${devPort}/` },
    },
  ],
  webServer: [
    {
      // Same subpath as GitHub Pages, so wrong asset paths are caught here.
      command: `vite build --config e2e/vite.config.ts --outDir ${outDir} && vite preview --outDir ${outDir} --port ${port} --strictPort`,
      // Its own cache, because Vite refuses to run two builds that share one.
      env: { BASE_PATH: basePath, CACHE_DIR: 'node_modules/.cache/e2e-build' },
      url: `http://localhost:${port}${basePath}`,
    },
    {
      command: `vite --config e2e/vite.config.ts --port ${devPort} --strictPort`,
      env: { CACHE_DIR: 'node_modules/.cache/e2e-vite' },
      url: `http://localhost:${devPort}/`,
    },
  ],
});
