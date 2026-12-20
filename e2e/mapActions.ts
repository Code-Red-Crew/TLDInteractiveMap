import type { Page } from '@playwright/test';

export async function mapImageBox(page: Page) {
  const box = await page.locator('img.leaflet-image-layer').boundingBox();
  if (!box) throw new Error('The map image is not visible');
  return box;
}

/** Clicks the map at a position given as fractions of the image size. */
export async function clickMap(page: Page, x: number, y: number) {
  const box = await mapImageBox(page);
  await page.mouse.click(box.x + box.width * x, box.y + box.height * y);
}

/** Drags the map sideways and returns how far it ended up from where it was. */
export async function dragMap(page: Page, distance: number) {
  const before = await mapImageBox(page);
  const start = { x: before.x + before.width / 2, y: before.y + before.height * 0.9 };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + distance, start.y, { steps: 10 });
  // Pause before letting go, so the map does not keep gliding.
  await page.waitForTimeout(200);
  await page.mouse.up();
  await page.waitForTimeout(500);
  return (await mapImageBox(page)).x - before.x;
}
