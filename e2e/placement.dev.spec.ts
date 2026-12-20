import type { Page } from '@playwright/test';
import region from '../src/data/regions/sample-region.json' with { type: 'json' };
import { MarkerType } from '../src/enums/MarkerType';
import { SurvivalMode } from '../src/enums/SurvivalMode';
import { en as text } from '../src/text_resources/en';
import { placementText } from '../src/text_resources/placement';
import { expect, test } from './fixtures';

/** Clicks the map at a position given as fractions of the image size. */
async function clickMap(page: Page, x: number, y: number) {
  const box = await page.locator('img.leaflet-image-layer').boundingBox();
  if (!box) throw new Error('The map image is not visible');
  await page.mouse.click(box.x + box.width * x, box.y + box.height * y);
}

test('places a marker and copies its JSON', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const panel = page.locator('.map-panel');
  await panel.getByRole('button', { name: placementText.open }).click();

  await clickMap(page, 0.25, 0.5);

  const copy = panel.getByRole('button', { name: placementText.copy });
  await expect(copy).toBeDisabled();

  await panel.getByLabel(placementText.name, { exact: true }).fill("Trapper's Cabin");
  await panel.getByRole('combobox').selectOption(MarkerType.Cave);
  await panel.getByRole('checkbox', { name: text.modes[SurvivalMode.Misery] }).uncheck();
  await copy.click();
  await expect(panel.getByRole('status')).toHaveText(placementText.copied);

  const marker = JSON.parse(await page.evaluate(() => navigator.clipboard.readText()));
  expect(marker).toEqual({
    id: 'trappers-cabin',
    type: 'cave',
    name: "Trapper's Cabin",
    modes: ['pilgrim', 'voyageur', 'stalker', 'interloper'],
    x: expect.any(Number),
    y: expect.any(Number),
  });
  // One screen pixel covers several image pixels, so allow a small difference.
  expect(Math.abs(marker.x - region.image.width * 0.25)).toBeLessThan(10);
  expect(Math.abs(marker.y - region.image.height * 0.5)).toBeLessThan(10);
});

test('reaches spots that start under the panel', async ({ page }) => {
  const panel = page.locator('.map-panel');
  await panel.getByRole('button', { name: placementText.open }).click();

  const image = page.locator('img.leaflet-image-layer');
  const before = await image.boundingBox();
  if (!before) throw new Error('The map image is not visible');
  await page.mouse.move(before.x + 200, before.y + 100);
  await page.mouse.down();
  await page.mouse.move(before.x, before.y + 100, { steps: 10 });
  // Pause before letting go, so the map does not keep gliding.
  await page.waitForTimeout(200);
  await page.mouse.up();
  await page.waitForTimeout(500);

  const after = await image.boundingBox();
  expect(Math.round((after?.x ?? 0) - before.x)).toBeCloseTo(-200, -1);
});

test('refuses an id that is already used', async ({ page }) => {
  const panel = page.locator('.map-panel');
  await panel.getByRole('button', { name: placementText.open }).click();
  await clickMap(page, 0.1, 0.1);
  await panel.getByLabel(placementText.name, { exact: true }).fill('Deer clearing');

  await expect(panel.getByRole('listitem')).toContainText('deer-clearing');
  await expect(panel.getByRole('button', { name: placementText.copy })).toBeDisabled();
});
