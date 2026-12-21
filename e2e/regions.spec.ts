import type { Page } from '@playwright/test';
import mysteryLake from '../src/data/regions/mystery-lake.json' with { type: 'json' };
import pleasantValley from '../src/data/regions/pleasant-valley.json' with { type: 'json' };
import { en as text } from '../src/text_resources/en';
import { expect, test } from './fixtures';
import { openSidebar } from './sidebar';

const mapImage = (page: Page) => page.locator('img.leaflet-image-layer');

test('opens a game region first, with its whole map drawn as SVG', async ({ page }) => {
  await page.goto('./');
  await expect(mapImage(page)).toHaveAttribute('src', new RegExp(`${mysteryLake.image.src}$`));
  await expect(mapImage(page)).toHaveJSProperty('naturalWidth', mysteryLake.image.width);
});

test('shows the map as tiles when zoomed in, and whole again when zoomed out', async ({ page }) => {
  await page.goto('./');
  const tiles = page.locator('img.leaflet-tile');
  const zoomIn = page.getByRole('button', { name: 'Zoom in' });
  const zoomOut = page.getByRole('button', { name: 'Zoom out' });

  // Phones start further out, and a click during a zoom animation can be dropped: zoom until it switches.
  await expect
    .poll(async () => {
      await zoomIn.click();
      return tiles.count();
    })
    .toBeGreaterThan(0);
  await expect(tiles.first()).toHaveAttribute('src', /maps\/mystery-lake\/\d+_\d+\.svg$/);
  await expect(mapImage(page)).toHaveCount(0);

  await expect
    .poll(async () => {
      await zoomOut.click();
      return mapImage(page).count();
    })
    .toBe(1);
  await expect(tiles).toHaveCount(0);
});

test('switches between the game regions', async ({ page }) => {
  await page.goto('./');
  await openSidebar(page);
  await page
    .getByRole('combobox', { name: text.sidebar.region, exact: true })
    .selectOption(pleasantValley.id);
  await expect(mapImage(page)).toHaveAttribute('src', new RegExp(`${pleasantValley.image.src}$`));
  await expect(mapImage(page)).toHaveJSProperty('naturalWidth', pleasantValley.image.width);
});
