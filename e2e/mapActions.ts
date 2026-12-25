import { expect, type Page } from '@playwright/test';
import { ALL_MODES } from '../src/constants/modes';
import { en as text } from '../src/text_resources/en';
import type { ModeFilter } from '../src/types/filters';

/** The difficulty tab of a mode, on the map. */
export const modeTab = (page: Page, mode: ModeFilter) =>
  page.getByRole('group', { name: text.sidebar.mode }).getByRole('radio', {
    name: mode === ALL_MODES ? text.sidebar.allModes : text.modes[mode],
    exact: true,
  });

/** Waits until the map stands still: it glides to a card that opens, and a click on the card could miss. */
export const mapStandsStill = (page: Page) =>
  expect(page.locator('.leaflet-pan-anim')).toHaveCount(0);

/** The found mark of the open card, once it can be clicked. */
export async function foundMark(page: Page) {
  const mark = page.getByRole('checkbox', { name: text.marker.found, exact: true });
  await expect(mark).toBeVisible();
  await mapStandsStill(page);
  return mark;
}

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
