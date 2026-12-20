import { defineConfig, devices } from '@playwright/test';

const port = 4173;
const basePath = '/TLDInteractiveMap/';
// Separate from dist/, so the tests can run at the same time as a normal build.
const outDir = 'node_modules/.cache/e2e-site';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${port}${basePath}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    // Same subpath as GitHub Pages, so wrong asset paths are caught here.
    command: `vite build --outDir ${outDir} && vite preview --outDir ${outDir} --port ${port} --strictPort`,
    env: { BASE_PATH: basePath },
    url: `http://localhost:${port}${basePath}`,
  },
});
