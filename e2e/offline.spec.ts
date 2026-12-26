import { expect, test, type Page } from '@playwright/test';
import region from './regions/sample-region.json' with { type: 'json' };
import { SITE_FILES_PATH } from '../src/constants/offline';
import { LEGAL_PATH } from '../src/constants/url';
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { REGION_COUNT } from './gameRegions';
import { expectMarkers } from './markers';
import { openSidebar } from './sidebar';
import { startSiteServer } from './siteServer';
import { skipWelcome } from './welcome';

const { offlineMaps } = text;
/** Saving stores the whole site as well. */
const SAVE_TIMEOUT = 20_000;

let replaced: Map<string, string>;
let site: Awaited<ReturnType<typeof startSiteServer>>;
test.beforeEach(async ({ context }) => {
  await skipWelcome(context);
  replaced = new Map();
  site = await startSiteServer(replaced);
});
test.afterEach(() => site.stop());

async function openRegion(page: Page) {
  await page.goto(site.url + selectionSearch(region.id));
  await expectMarkers(page, region.markers.length);
}

const summary = (page: Page, savedCount: number) =>
  page.getByText(offlineMaps.summary(savedCount, REGION_COUNT));

/** Opens the list of maps that can be saved. */
async function openMapList(page: Page) {
  await openSidebar(page);
  await page.getByRole('button', { name: offlineMaps.choose, exact: true }).click();
  return page.getByRole('dialog', { name: offlineMaps.title });
}

async function saveMap(page: Page, name: string) {
  const list = await openMapList(page);
  await list.getByRole('button', { name: offlineMaps.saveNamed(name) }).click();
  await expect(list.getByRole('button', { name: offlineMaps.removeNamed(name) })).toBeVisible({
    timeout: SAVE_TIMEOUT,
  });
  await list.getByRole('button', { name: text.editor.close }).click();
}

const storedCaches = (page: Page) => page.evaluate(() => caches.keys());
const workerCount = (page: Page) =>
  page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length);

test('opens a saved map without internet, with search, buildings and saved progress', async ({
  page,
}) => {
  await page.goto(site.url + selectionSearch(region.id, 'deer-clearing'));
  const found = page.getByRole('checkbox', { name: text.marker.found, exact: true });
  await found.check();
  await saveMap(page, region.name);

  await site.stop();
  await page.reload();
  await expect(found).toBeChecked();
  await expectMarkers(page, region.markers.length);
  await expect(page.locator('img.leaflet-image-layer')).toHaveJSProperty(
    'naturalWidth',
    region.image.width,
  );

  // An address that was never opened before works as well.
  await page.goto(site.url + selectionSearch(region.id, 'east-tunnel'));
  await expect(page.locator('.leaflet-popup-content')).toContainText('East tunnel');

  // So does the inside of a building.
  await page.goto(site.url + selectionSearch(region.id, 'lakeside-cabin', { floorId: 'loft' }));
  await expect(page.locator('.interior img.leaflet-image-layer')).toHaveJSProperty(
    'naturalWidth',
    600,
  );

  // So does the page of the region that search engines list, and the search.
  await page.goto(`${site.url}${region.id}/`);
  await expectMarkers(page, region.markers.length);
  await page.getByRole('combobox', { name: text.search.label }).fill('deer hollow');
  await page.getByRole('listbox', { name: text.search.label }).getByRole('option').first().click();
  await expect(page.locator('.leaflet-popup-content')).toContainText('Deer hollow');

  // The legal notice opens too, not the map in its place.
  await page.goto(site.url + LEGAL_PATH);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(text.app.legalNotice);
});

test('stores nothing until a map is chosen, and nothing after the last is removed', async ({
  page,
}) => {
  await openRegion(page);
  await openSidebar(page);
  await expect(summary(page, 0)).toBeVisible();
  expect(await storedCaches(page)).toEqual([]);
  expect(await workerCount(page)).toBe(0);

  await saveMap(page, region.name);
  await page.reload();
  await expectMarkers(page, region.markers.length);
  await openSidebar(page);
  await expect(summary(page, 1)).toBeVisible();

  const list = await openMapList(page);
  await list.getByRole('button', { name: offlineMaps.removeNamed(region.name) }).click();
  await expect(
    list.getByRole('button', { name: offlineMaps.saveNamed(region.name) }),
  ).toBeVisible();
  expect(await storedCaches(page)).toEqual([]);
  expect(await workerCount(page)).toBe(0);
});

test('a map that was not chosen does not open without internet', async ({ page }) => {
  await openRegion(page);
  await saveMap(page, region.name);
  await site.stop();
  await page.goto(site.url + selectionSearch('pleasant-valley'));
  await expect(page.getByText(text.map.loadFailed)).toBeVisible();
});

test('says so when a map cannot be saved', async ({ page }) => {
  await openRegion(page);
  await site.stop();
  const list = await openMapList(page);
  await list.getByRole('button', { name: offlineMaps.saveNamed(region.name) }).click();
  await expect(list.getByText(offlineMaps.states.failed())).toBeVisible();
  expect(await storedCaches(page)).toEqual([]);
});

test('with internet, a new version of the site opens right away and is stored', async ({
  page,
}) => {
  await page.goto(site.url);
  await saveMap(page, region.name);

  const response = await page.request.get(site.url);
  const list = await (await page.request.get(site.url + SITE_FILES_PATH)).json();
  const newTitle = 'A newer version';
  replaced.set(
    'index.html',
    (await response.text()).replace('</body>', `<p>${newTitle}</p></body>`),
  );
  replaced.set(SITE_FILES_PATH, JSON.stringify({ ...list, version: 'newer' }));

  await page.reload();
  await expect(page.getByText(newTitle)).toBeAttached();
  await expect
    .poll(async () => (await storedCaches(page)).filter((name) => name.includes('.site.')), {
      timeout: SAVE_TIMEOUT,
    })
    .toEqual(['tld-interactive-map.site.newer']);

  await site.stop();
  await page.reload();
  await expect(page.getByText(newTitle)).toBeAttached();
});
