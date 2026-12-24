import { expect, test, type Page } from '@playwright/test';
import mysteryLake from '../src/data/regions/mystery-lake.json' with { type: 'json' };
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { skipWelcome } from './welcome';

// Not the shared fixture: it fails a test for the error that a blocked image causes.

test.beforeEach(({ context }) => skipWelcome(context));

// The addresses end with a version.
const image = `**/${mysteryLake.image.src}?*`;
const tiles = '**/maps/mystery-lake/*.svg?*';
const data = `**/data/${mysteryLake.id}.json?*`;
const loading = (page: Page) => page.getByText(text.map.loading, { exact: true });
const details = (page: Page) => page.getByText(text.map.loadingDetails, { exact: true });

/** Holds back the files at an address. Returns a function that lets them through. */
async function holdBack(page: Page, address: string) {
  let letThrough = () => {};
  const wait = new Promise<void>((resolve) => (letThrough = resolve));
  await page.route(address, async (route) => {
    await wait;
    await route.continue();
  });
  return letThrough;
}

test('says so while the page itself loads', async ({ page }) => {
  const start = await holdBack(page, '**/assets/*.js');
  await page.goto('./', { waitUntil: 'commit' });
  await expect(loading(page)).toBeVisible();
  start();
  await expect(page.locator('.world-map')).toBeVisible();
  await expect(loading(page)).toHaveCount(0);
});

test('says so until the map image is there', async ({ page }) => {
  const start = await holdBack(page, image);
  await page.goto(selectionSearch(mysteryLake.id), { waitUntil: 'commit' });
  await expect(page.locator('.map-frame').getByText(text.map.loading)).toBeVisible();
  start();
  await expect(loading(page)).toHaveCount(0);
});

for (const [name, address] of [
  ['map image', image],
  ['markers', data],
] as const) {
  test(`says so when the ${name} cannot be loaded`, async ({ page }) => {
    await page.route(address, (route) => route.abort());
    await page.goto(selectionSearch(mysteryLake.id));
    await expect(page.getByText(text.map.loadFailed)).toBeVisible();
    await expect(loading(page)).toHaveCount(0);
  });
}

test('shows the map before its markers, and then opens the linked one', async ({ page }) => {
  const start = await holdBack(page, data);
  const cairn = mysteryLake.markers.find(({ type }) => type === 'cairn');
  await page.goto(selectionSearch(mysteryLake.id, cairn?.id));
  await expect(page.locator('img.leaflet-image-layer')).toBeVisible();
  await expect(loading(page)).toBeVisible();
  start();
  await expect(page.locator('.leaflet-popup-content')).toContainText(cairn?.name ?? '');
  await expect(loading(page)).toHaveCount(0);
});

test('says so while the details of a zoomed map load', async ({ page }) => {
  const start = await holdBack(page, tiles);
  await page.goto(selectionSearch(mysteryLake.id));
  const zoom = (name: string) => page.getByRole('button', { name }).click({ clickCount: 4 });
  await zoom('Zoom in');
  await expect(details(page)).toBeVisible();

  // Zoomed out they are not needed, so nothing is missing.
  await zoom('Zoom out');
  await expect(details(page)).toHaveCount(0);

  await zoom('Zoom in');
  await expect(details(page)).toBeVisible();
  start();
  await expect(details(page)).toHaveCount(0);
});
