import { expect, test, type Page } from '@playwright/test';
import region from './regions/sample-region.json' with { type: 'json' };
import { LEGAL_PATH } from '../src/constants/url';
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { REGION_COUNT } from './gameRegions';
import { expectMarkers } from './markers';
import { openSidebar } from './sidebar';
import { startSiteServer } from './siteServer';
import { skipWelcome } from './welcome';

let site: Awaited<ReturnType<typeof startSiteServer>>;
test.beforeEach(async ({ context }) => {
  await skipWelcome(context);
  site = await startSiteServer();
});
test.afterEach(() => site.stop());

const notice = (page: Page) => page.getByText(text.update.ready);

/** Opens the site and waits until it is stored. */
async function openAndStore(page: Page, url: string) {
  await page.goto(url);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
}

const { offline } = text;

/** Opens the list of maps that can be saved. */
async function openMapList(page: Page) {
  await openSidebar(page);
  await page.getByRole('button', { name: offline.chooseMaps }).click();
  return page.getByRole('dialog', { name: offline.title });
}

async function saveMap(page: Page, name: string) {
  const list = await openMapList(page);
  await list.getByRole('button', { name: offline.saveNamed(name) }).click();
  await expect(list.getByRole('button', { name: offline.removeNamed(name) })).toBeVisible();
  await list.getByRole('button', { name: text.editor.close }).click();
}

test('opens a saved map without internet, with search and saved progress', async ({ page }) => {
  await openAndStore(page, site.url + selectionSearch(region.id, 'deer-clearing'));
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
  await openSidebar(page);
  await page.getByRole('combobox', { name: text.search.label }).fill('deer clearing');
  await page.getByRole('listbox', { name: text.search.label }).getByRole('option').click();
  await expect(page.locator('.leaflet-popup-content')).toContainText('Deer clearing');

  // So does the page of the region that search engines list.
  await page.goto(`${site.url}${region.id}/`);
  await expectMarkers(page, region.markers.length);

  // So does the inside of a building.
  await page.goto(site.url + selectionSearch(region.id, 'lakeside-cabin', { floorId: 'loft' }));
  await expect(page.locator('.interior img.leaflet-image-layer')).toHaveJSProperty(
    'naturalWidth',
    600,
  );
});

test('offers a new version and reloads only when asked', async ({ page }) => {
  await openAndStore(page, site.url + selectionSearch(region.id));
  await page.reload();
  await expectMarkers(page, region.markers.length);
  await expect(notice(page)).toHaveCount(0);

  site.publishNewVersion();
  await page.reload();
  await expect(notice(page)).toBeVisible();
  // The notice must not cover the zoom buttons, even on a very small phone.
  await page.setViewportSize({ width: 320, height: 640 });
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await page.evaluate(() => Object.assign(window, { notReloaded: true }));
  await page.getByRole('button', { name: text.update.later }).click();
  await expect(notice(page)).toHaveCount(0);
  expect(await page.evaluate(() => 'notReloaded' in window)).toBe(true);

  // It is offered again on the next visit.
  await page.reload();
  await expect(notice(page)).toBeVisible();
  await page.evaluate(() => Object.assign(window, { notReloaded: true }));
  await page.getByRole('button', { name: text.update.reload }).click();
  await page.waitForFunction(() => !('notReloaded' in window));
  await expectMarkers(page, region.markers.length);

  await page.reload();
  await expectMarkers(page, region.markers.length);
  await expect(notice(page)).toHaveCount(0);
});

test('the stored site opens the legal notice, not the map in its place', async ({ page }) => {
  await openAndStore(page, site.url + selectionSearch(region.id));
  await site.stop();
  await page.goto(site.url + LEGAL_PATH);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(text.app.legalNotice);
});

test('can be installed', async ({ page }) => {
  await page.goto(site.url);
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const address = new URL(href ?? '', site.url);
  const manifest = await (await page.request.get(address.href)).json();

  expect(manifest).toMatchObject({ display: 'standalone', start_url: '/TLDInteractiveMap/' });
  for (const { src, sizes } of manifest.icons) {
    const icon = await page.request.get(new URL(src, address).href);
    expect(icon.ok()).toBe(true);
    // The width of a PNG is stored at byte 16.
    expect((await icon.body()).readUInt32BE(16)).toBe(parseInt(sizes, 10));
  }
});

test('stores only the maps that the player chooses, until they are removed', async ({ page }) => {
  await openAndStore(page, site.url + selectionSearch(region.id));
  await saveMap(page, region.name);
  const summary = page.getByText(offline.summary(1, REGION_COUNT));
  await expect(summary).toBeVisible();

  // The choice is still there on the next visit, and another map was never stored.
  await page.reload();
  await openSidebar(page);
  await expect(summary).toBeVisible();
  await site.stop();
  await page.goto(site.url + selectionSearch('pleasant-valley'));
  await expect(page.getByText(text.map.loadFailed)).toBeVisible();

  const list = await openMapList(page);
  await list.getByRole('button', { name: offline.removeNamed(region.name) }).click();
  await expect(list.getByRole('button', { name: offline.saveNamed(region.name) })).toBeVisible();
  await page.goto(site.url + selectionSearch(region.id));
  await expect(page.getByText(text.map.loadFailed)).toBeVisible();
});

test('says so when a map cannot be saved', async ({ page }) => {
  await openAndStore(page, site.url + selectionSearch(region.id));
  await expectMarkers(page, region.markers.length);
  await site.stop();
  const list = await openMapList(page);
  await list.getByRole('button', { name: offline.saveNamed(region.name) }).click();
  await expect(list.getByText(offline.states.failed())).toBeVisible();
});
