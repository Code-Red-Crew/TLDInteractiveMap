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

test('switches between the game regions', async ({ page }) => {
  await page.goto('./');
  await openSidebar(page);
  await page
    .getByRole('combobox', { name: text.sidebar.region, exact: true })
    .selectOption(pleasantValley.id);
  await expect(mapImage(page)).toHaveAttribute('src', new RegExp(`${pleasantValley.image.src}$`));
  await expect(mapImage(page)).toHaveJSProperty('naturalWidth', pleasantValley.image.width);
});
