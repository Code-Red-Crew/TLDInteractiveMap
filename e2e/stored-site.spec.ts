import { expect, test, type Page } from '@playwright/test';
import region from './regions/sample-region.json' with { type: 'json' };
import { OFFLINE_MAP_PREFIX } from '../src/constants/offline';
import { selectionSearch } from '../src/utils/selection';
import { expectMarkers } from './markers';
import { startSiteServer } from './siteServer';
import { skipWelcome } from './welcome';

// The site once stored itself with a service worker, for every visitor. These tests start in a browser that still
// has that copy.

const OTHER_SITE_CACHE = 'workbox-precache-v2-http://localhost/OtherSite/';

/** Does what the old worker did: it answers with the stored page, whatever is on the server. */
const oldWorker = `
  const precache = 'workbox-precache-v2-' + self.registration.scope;
  const store = async () => {
    await caches.open('${OTHER_SITE_CACHE}');
    const cache = await caches.open(precache);
    await cache.put('page', new Response('<h1>Old site</h1>', { headers: { 'Content-Type': 'text/html' } }));
  };
  self.addEventListener('install', (event) => event.waitUntil(store()));
  self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
  self.addEventListener('fetch', (event) => {
    if (event.request.mode === 'navigate') event.respondWith(caches.match('page'));
  });
`;

let replaced: Map<string, string>;
let site: Awaited<ReturnType<typeof startSiteServer>>;
test.beforeEach(async ({ context, page }) => {
  await skipWelcome(context);
  replaced = new Map([['sw.js', oldWorker]]);
  site = await startSiteServer(replaced);
  await page.goto(site.url);
  await page.evaluate(async () => {
    await navigator.serviceWorker.register('sw.js');
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect(oldSite(page)).toBeVisible();
});
test.afterEach(() => site.stop());

const oldSite = (page: Page) => page.getByRole('heading', { name: 'Old site' });

/** Puts this version of the site online and waits until the browser has found its worker. */
async function publish(page: Page) {
  replaced.delete('sw.js');
  await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    await registration.update();
  });
  await page.waitForFunction(async () => !!(await navigator.serviceWorker.ready).waiting);
}

/** Does what the "Reload" button of the old site did. */
const pressReload = (page: Page) =>
  page.evaluate(async () => {
    const changed = new Promise((resolve) =>
      navigator.serviceWorker.addEventListener('controllerchange', resolve),
    );
    (await navigator.serviceWorker.ready).waiting?.postMessage({ type: 'SKIP_WAITING' });
    await changed;
  });

async function expectNewSite(page: Page) {
  await page.goto(site.url + selectionSearch(region.id));
  await expectMarkers(page, region.markers.length);
  await expect.poll(() => page.evaluate(() => caches.keys())).toEqual([OTHER_SITE_CACHE]);
  const workers = () =>
    page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length);
  await expect.poll(workers).toBe(0);
}

test('the reload button of the old site opens the new one and deletes the copy', async ({
  page,
}) => {
  await publish(page);
  // A page that is open keeps working until the player reloads it.
  await page.reload();
  await expect(oldSite(page)).toBeVisible();

  await pressReload(page);
  await expectNewSite(page);
});

test('closing the old site is enough as well', async ({ page, context }) => {
  await publish(page);
  await page.close();
  const next = await context.newPage();
  // The browser changes workers a moment after the last tab is closed.
  await expect(async () => {
    await next.goto(site.url);
    await expect(oldSite(next)).toHaveCount(0, { timeout: 500 });
    await next.goto('about:blank');
  }).toPass();
  await expectNewSite(next);
});

test('maps that were saved on the old site are kept and brought up to date', async ({ page }) => {
  const oldMap = `${OFFLINE_MAP_PREFIX}${region.id}.old`;
  await page.evaluate((name) => caches.open(name), oldMap);
  await publish(page);
  await pressReload(page);
  await page.goto(site.url + selectionSearch(region.id));
  await expect
    .poll(() => page.evaluate(() => caches.keys()), { timeout: 20_000 })
    .not.toContain(oldMap);

  await site.stop();
  await page.reload();
  await expectMarkers(page, region.markers.length);
});
