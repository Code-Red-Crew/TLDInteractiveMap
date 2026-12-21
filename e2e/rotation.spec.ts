import type { Locator, Page } from '@playwright/test';
import { ROTATION_STEP } from '../src/constants/map';
import { EditorKind } from '../src/enums/EditorKind';
import { en as text } from '../src/text_resources/en';
import { expect, test } from './fixtures';
import { mapImageBox } from './mapActions';

// Without the turning animation, every check sees the final angle.
test.use({ reducedMotion: 'reduce' });

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

async function turnRight(page: Page, degrees: number) {
  for (let turned = 0; turned < degrees; turned += ROTATION_STEP) {
    await button(page, text.map.turnRight).click();
  }
}

/** On-screen width against layout width: 1 when upright, about 1.41 when turned 45 degrees. */
const screenScale = (element: Locator) =>
  element.evaluate((node: HTMLElement) => node.getBoundingClientRect().width / node.offsetWidth);

async function frameCenter(page: Page) {
  const box = await page.locator('.map-frame').boundingBox();
  if (!box) throw new Error('The map is not visible');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

test('turns the map with markers upright, and back to north', async ({ page }) => {
  const north = await mapImageBox(page);
  await turnRight(page, 45);

  const turned = await mapImageBox(page);
  expect(turned.width).toBeGreaterThan(north.width);
  const marker = page.locator('.map-marker').first();
  expect(await screenScale(marker)).toBeCloseTo(Math.SQRT2, 1);
  expect(await screenScale(marker.locator('.line-icon'))).toBeCloseTo(1, 1);
  // The controls do not turn.
  expect(await screenScale(button(page, text.editor.add))).toBeCloseTo(1, 1);

  await button(page, text.map.northUp).click();
  const back = await mapImageBox(page);
  expect(back.width).toBeCloseTo(north.width, 0);
  expect(back.height).toBeCloseTo(north.height, 0);
});

test('puts a new marker where the turned map is tapped', async ({ page }) => {
  await turnRight(page, 60);
  const image = await mapImageBox(page);
  const spot = { x: image.x + image.width / 2 + 30, y: image.y + image.height / 2 + 20 };

  await button(page, text.editor.add).click();
  await page.mouse.click(spot.x, spot.y);
  const form = page.getByRole('dialog', { name: text.editor.titles[EditorKind.NewMarker] });
  await form.getByLabel(text.editor.name, { exact: true }).fill('Turned');
  await form.getByRole('button', { name: text.editor.save }).click();

  // Measured from the image, because the new marker's popup may move the map into view.
  await expect(async () => {
    const placed = await page.locator('.map-marker.is-own').boundingBox();
    if (!placed) throw new Error('The new marker is not visible');
    const moved = await mapImageBox(page);
    expect(placed.x + placed.width / 2 - moved.x).toBeCloseTo(spot.x - image.x, -1);
    expect(placed.y + placed.height / 2 - moved.y).toBeCloseTo(spot.y - image.y, -1);
  }).toPass();
});

test('drags the turned map the way the pointer moves', async ({ page }) => {
  await turnRight(page, 90);
  const before = await mapImageBox(page);
  const start = await frameCenter(page);

  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 80, start.y, { steps: 10 });

  // Measured before letting go: on phones the map then springs back inside its limits.
  const during = await mapImageBox(page);
  await page.mouse.up();
  expect(during.x - before.x).toBeCloseTo(80, -1);
  expect(during.y - before.y).toBeCloseTo(0, -1);
});

test('moves the turned map the way the arrow keys point', async ({ page }) => {
  await turnRight(page, 90);
  const before = await mapImageBox(page);

  await page.locator('.map').press('ArrowRight');
  await expect(async () => {
    const after = await mapImageBox(page);
    expect(after.x).toBeLessThan(before.x - 20);
    expect(after.y).toBeCloseTo(before.y, -1);
  }).toPass();
});
