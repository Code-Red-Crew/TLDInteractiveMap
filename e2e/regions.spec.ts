import type { Locator, Page } from '@playwright/test';
import mysteryLake from '../src/data/regions/mystery-lake.json' with { type: 'json' };
import pleasantValley from '../src/data/regions/pleasant-valley.json' with { type: 'json' };
import { TILES_AHEAD_DELAY } from '../src/constants/map';
import { MapFeature } from '../src/enums/MapFeature';
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { choose } from './choose';
import { expect, test } from './fixtures';
import { gameRegions } from './gameRegions';
import { holdBack } from './holdBack';
import { inMapSettings } from './mapSettings';
import { openSidebar } from './sidebar';

/** Files of a map have their version at the end. */
const addressOf = (src: string) => new RegExp(`${src}\\?v=\\w+$`);
/** The words of a text that are split over two lines. */
const brokenWords = (element: Locator) =>
  element.evaluate((node) => {
    const content = node.firstChild;
    if (!content?.textContent) throw new Error('The element has no text');
    return [...content.textContent.matchAll(/\S+/g)]
      .filter(({ 0: word, index }) => {
        const range = document.createRange();
        range.setStart(content, index);
        range.setEnd(content, index + word.length);
        return range.getClientRects().length > 1;
      })
      .map(([word]) => word);
  });
const mapImage = (page: Page) => page.locator('img.leaflet-image-layer');

test('opens a game region with its whole map', async ({ page }) => {
  await page.goto(selectionSearch(mysteryLake.id));
  await expect(mapImage(page)).toHaveAttribute('src', addressOf(mysteryLake.image.src));
  // Half size, because the tiles take over when zoomed in; a larger one makes the first zoom stop.
  await expect(mapImage(page)).toHaveJSProperty('naturalWidth', mysteryLake.image.width / 2);
});

test('adds sharp tiles when zoomed in, over a whole map that never goes away', async ({ page }) => {
  await page.goto(selectionSearch(mysteryLake.id));
  const tiles = page.locator('img.leaflet-tile');
  const zoomIn = page.getByRole('button', { name: 'Zoom in' });
  const zoomOut = page.getByRole('button', { name: 'Zoom out' });

  // Phones start further out, and a click during a zoom animation can be dropped: zoom until tiles show.
  await expect
    .poll(async () => {
      await zoomIn.click();
      return tiles.count();
    })
    .toBeGreaterThan(0);
  await expect(tiles.first()).toHaveAttribute('src', /maps\/mystery-lake\/\d+_\d+\.svg\?v=/);
  await expect(mapImage(page)).toHaveCount(1);
  // Leaflet's own blending adds the tiles to the image below them, which draws white lines at their edges.
  await expect(tiles.first()).toHaveCSS('mix-blend-mode', 'normal');

  // All the way out the button is off, and a click would wait for it. The tiles go a moment after the map stops.
  await expect
    .poll(async () => {
      if (await zoomOut.isEnabled()) await zoomOut.click();
      return tiles.count();
    })
    .toBe(0);
  await expect(mapImage(page)).toBeVisible();
});

test('loads tiles only when the map is neither zoomed nor dragged', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones have no wheel');
  await page.goto(selectionSearch(mysteryLake.id));
  await expect(mapImage(page)).toHaveJSProperty('complete', true);
  const tiles = page.locator('img.leaflet-tile');
  const frame = await page.locator('.map-frame').boundingBox();
  if (!frame) throw new Error('The map is not visible');
  const [x, y] = [frame.x + frame.width / 2, frame.y + frame.height / 2];
  // How many tiles were added while the map glides.
  const addedInZoom = await page.evaluateHandle(() => {
    const counter = { tiles: 0 };
    const panes = document.querySelector('.leaflet-tile-pane');
    if (!panes) throw new Error('The map has no tiles');
    new MutationObserver((changes) => {
      const added = changes.flatMap(({ addedNodes }) => [...addedNodes]);
      if (document.querySelector('.map.is-gliding')) {
        counter.tiles += added.filter((node) => node instanceof HTMLImageElement).length;
      }
    }).observe(panes, { childList: true, subtree: true });
    return counter;
  });

  await page.mouse.move(x, y);
  for (let turn = 0; turn < 5; turn++) {
    await page.mouse.wheel(0, -100);
    await page.waitForTimeout(40);
  }
  await expect(tiles.first()).toBeVisible();
  await expect(page.locator('.map')).not.toHaveClass(/is-gliding/);
  expect(await addedInZoom.jsonValue()).toEqual({ tiles: 0 });

  const sources = () =>
    tiles.evaluateAll((images) => images.map((image) => image.getAttribute('src')));
  // They load one after another.
  await expect.poll(async () => (await sources()).includes(null)).toBe(false);
  const before = await sources();
  await page.mouse.down();
  await page.mouse.move(x - frame.width / 2 + 10, y - frame.height / 2 + 10, { steps: 10 });
  // Longer than Leaflet waits between two updates of a map that is dragged.
  await page.waitForTimeout(400);
  expect(await sources()).toEqual(before);
  await page.mouse.up();
  await expect.poll(async () => (await sources()).some((src) => !before.includes(src))).toBe(true);
});

test('loads the rest of the map once what is in view is there', async ({ page }) => {
  const asked = new Set<string>();
  page.on('request', (request) => {
    const file = /maps\/mystery-lake\/(\d+_\d+)\.svg/.exec(request.url())?.[1];
    if (file) asked.add(file);
  });
  const showImage = await holdBack(page, `**/${mysteryLake.image.src}?*`);
  await page.goto(selectionSearch(mysteryLake.id), { waitUntil: 'commit' });
  await expect(page.locator('.marker-canvas')).toBeAttached();
  await page.waitForTimeout(2 * TILES_AHEAD_DELAY);
  expect(asked.size).toBe(0);

  showImage();
  await expect.poll(() => asked.size, { timeout: 20_000 }).toBe(mysteryLake.image.tiles.count ** 2);
});

test('puts the tiles of a map that is not square in the right place', async ({ page }) => {
  const wide = gameRegions.find(({ image }) => image.width !== image.height);
  if (!wide) throw new Error('Every map is square');
  await page.goto(selectionSearch(wide.id));
  const tiles = page.locator('img.leaflet-tile');
  await expect
    .poll(async () => {
      await page.getByRole('button', { name: 'Zoom in' }).click();
      return tiles.count();
    })
    .toBeGreaterThan(0);

  // How far the worst tile is from its place in the whole image, in pixels, once the map stands still.
  await expect
    .poll(() =>
      tiles.evaluateAll((images, count) => {
        const whole = document.querySelector('img.leaflet-image-layer')?.getBoundingClientRect();
        if (!whole) return Infinity;
        return Math.max(
          ...images.map((image) => {
            const [, column, row] = /(\d+)_(\d+)\.svg/.exec(image.getAttribute('src') ?? '') ?? [];
            const { x, y } = image.getBoundingClientRect();
            return Math.max(
              Math.abs(x - whole.x - (Number(column) * whole.width) / count),
              Math.abs(y - whole.y - (Number(row) * whole.height) / count),
            );
          }),
        );
      }, wide.image.tiles?.count ?? 1),
    )
    .toBeLessThan(2);
});

for (const region of gameRegions.filter(({ id }) => id !== mysteryLake.id)) {
  test(`switches to ${region.name}`, async ({ page }) => {
    await page.goto(selectionSearch(mysteryLake.id));
    await openSidebar(page);
    await choose(
      page.getByRole('combobox', { name: text.sidebar.region, exact: true }),
      region.name,
    );
    await expect(mapImage(page)).toHaveAttribute('src', addressOf(region.image.src));
    await expect(mapImage(page)).toHaveJSProperty('naturalWidth', region.image.width / 2);
    expect(await brokenWords(page.locator('.region-name'))).toEqual([]);
  });
}

test('downloads a region when it is opened, and the search when it is used', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', (request) => requested.push(new URL(request.url()).pathname));
  const wasRequested = (part: string) => requested.some((path) => path.includes(part));

  await page.goto(selectionSearch(mysteryLake.id));
  await expect(page.locator('.marker-canvas')).toHaveAttribute('aria-label', /^[1-9]/);
  expect(wasRequested(`data/${mysteryLake.id}.json`)).toBe(true);
  expect(wasRequested(pleasantValley.id)).toBe(false);
  expect(wasRequested('search-index')).toBe(false);

  // The search still finds what is in the other regions, and opens it.
  await openSidebar(page);
  await page.getByRole('combobox', { name: text.search.label }).fill('barn');
  const results = page.getByRole('listbox', { name: text.search.label }).getByRole('option');
  await results.filter({ hasText: pleasantValley.name }).first().click();
  expect(wasRequested('search-index')).toBe(true);
  await expect(page).toHaveURL(new RegExp(`region=${pleasantValley.id}&marker=`));
  await expect(page.locator('.leaflet-popup-content')).toBeVisible();
  expect(wasRequested(`data/${pleasantValley.id}.json`)).toBe(true);
});

test('colours the land by its height, on the whole map and its tiles, until that is switched off', async ({
  page,
}) => {
  const { src, heights } = mysteryLake.image;
  await page.goto(selectionSearch(mysteryLake.id));
  await expect(mapImage(page)).toHaveAttribute('src', addressOf(src));
  const tiles = page.locator('img.leaflet-tile');
  await expect
    .poll(async () => {
      await page.getByRole('button', { name: 'Zoom in' }).click();
      return tiles.count();
    })
    .toBeGreaterThan(0);
  await expect(tiles.first()).toHaveCSS('background-image', new RegExp(`${heights.src}\\?v=`));

  await openSidebar(page);
  const key = page.getByText(text.sidebar.mapKeySamples[MapFeature.Height]);
  await expect(key).toBeVisible();
  await inMapSettings(page, () =>
    page.getByRole('checkbox', { name: text.settings.heights }).uncheck(),
  );
  await expect(mapImage(page)).toHaveAttribute('src', addressOf(heights.plainMap));
  await expect(tiles.first()).toHaveCSS('background-image', 'none');
  // The new image must not cover the sharp tiles.
  await expect(mapImage(page)).toHaveCSS('z-index', '1');
  await expect(page.locator('.region-tiles')).toHaveCSS('z-index', '2');
  await expect(key).toHaveCount(0);

  await page.reload();
  await expect(mapImage(page)).toHaveAttribute('src', addressOf(heights.plainMap));
});
