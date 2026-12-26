import type { Locator, Page } from '@playwright/test';
import { ROTATION_STEP } from '../src/constants/map';
import region from './regions/sample-region.json' with { type: 'json' };
import { EditorKind } from '../src/enums/EditorKind';
import { en as text } from '../src/text_resources/en';
import type { Point } from '../src/types/geometry';
import { rotatePoint } from '../src/utils/rotation';
import { expect, test } from './fixtures';
import { mapImageBox } from './mapActions';
import { expectNameAt, opacityAt, sampleMarker } from './markers';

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

/** Where a spot of the turned map is on the screen. */
async function onTurnedScreen(page: Page, spot: Point, degrees: number) {
  const box = await mapImageBox(page);
  const width = await page
    .locator('img.leaflet-image-layer')
    // The image is stretched to its size on the screen, and turned with the map around it.
    .evaluate(
      (node: HTMLElement) => node.offsetWidth * new DOMMatrix(getComputedStyle(node).transform).a,
    );
  const scale = width / region.image.width;
  const turned = rotatePoint(
    { x: (spot.x - region.image.width / 2) * scale, y: (spot.y - region.image.height / 2) * scale },
    degrees,
  );
  return { x: box.x + box.width / 2 + turned.x, y: box.y + box.height / 2 + turned.y };
}

/** Checks a marker's drawing: an upright badge is wider along its corners than along its sides. */
const expectUpright = (page: Page, degrees: number) =>
  expect(async () => {
    const { x, y } = await onTurnedScreen(page, sampleMarker('deer-clearing'), degrees);
    for (const [dx, dy] of [
      [-11, -11],
      [-11, 11],
    ] as const) {
      expect(await opacityAt(page, { x: x + dx, y: y + dy }, degrees)).toBeGreaterThan(0.9);
    }
    expect(await opacityAt(page, { x: x - 17, y }, degrees)).toBe(0);
  }).toPass();

test('turns the map with markers upright, and back to north', async ({ page }) => {
  const north = await mapImageBox(page);
  await turnRight(page, 45);

  const turned = await mapImageBox(page);
  expect(turned.width).toBeGreaterThan(north.width);
  await expectUpright(page, 45);
  // The controls do not turn.
  expect(await screenScale(button(page, text.editor.add))).toBeCloseTo(1, 1);

  await button(page, text.map.northUp).click();
  const back = await mapImageBox(page);
  expect(back.width).toBeCloseTo(north.width, 0);
  expect(back.height).toBeCloseTo(north.height, 0);
});

test('puts a new marker where the turned map is tapped', async ({ page }) => {
  await turnRight(page, 135);
  const image = await mapImageBox(page);
  const spot = { x: image.x + image.width / 2 + 30, y: image.y + image.height / 2 + 20 };

  await button(page, text.editor.add).click();
  await page.mouse.click(spot.x, spot.y);
  const form = page.getByRole('dialog', { name: text.editor.titles[EditorKind.NewMarker] });
  await form.getByLabel(text.editor.name, { exact: true }).fill('Turned');
  await form.getByRole('button', { name: text.editor.save }).click();

  // Measured from the image, because the new marker's popup may move the map into view.
  await expect(async () => {
    const moved = await mapImageBox(page);
    const placed = { x: moved.x + spot.x - image.x, y: moved.y + spot.y - image.y };
    await expectNameAt(page, placed, 'Turned');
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

test.describe('while the map turns', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('it covers its whole frame at every angle', async ({ page }) => {
    await expect(page.locator('img.leaflet-image-layer')).toBeVisible();
    /** Counts the frames of a turn in which a corner of the frame is not covered. */
    const bareFrames = (name: string) =>
      page.evaluate(async (label) => {
        const frame = document.querySelector('.map-frame');
        const map = document.querySelector('.map');
        const control = document.querySelector<HTMLElement>(`[aria-label="${label}"]`);
        if (!frame || !map || !control) throw new Error('The map is not ready');
        const { left, right, top, bottom } = frame.getBoundingClientRect();
        const inset = 3;
        const corners = [left + inset, right - inset].flatMap((x) =>
          [top + inset, bottom - inset].map((y) => [x, y] as const),
        );
        control.click();
        const start = performance.now();
        const angles = new Set<string>();
        let bare = 0;
        // On a busy computer a turn starts late and takes longer: until it is over, but not for ever.
        const isTurning = () => map.matches('.is-turning');
        while (performance.now() - start < 10_000 && (angles.size < 2 || isTurning())) {
          await new Promise(requestAnimationFrame);
          angles.add(getComputedStyle(map).rotate);
          // Where the map does not reach, the frame itself lies under the point.
          if (corners.some(([x, y]) => document.elementFromPoint(x, y) === frame)) bare++;
        }
        return { bare, isAnimated: angles.size > 2, isSettled: !isTurning() };
      }, name);

    const covered = { bare: 0, isAnimated: true, isSettled: true };
    expect(await bareFrames(text.map.turnRight)).toEqual(covered);
    expect(await bareFrames(text.map.northUp)).toEqual(covered);
  });
});

test('buttons and panels are not part of what turns', async ({ page }) => {
  await expect(button(page, text.map.turnRight)).toBeVisible();
  const turning = page.locator('.map');
  await expect(turning.getByRole('button', { name: text.map.turnRight })).toHaveCount(0);
  await expect(turning.getByRole('button', { name: text.editor.add })).toHaveCount(0);
  await expect(turning.locator('.leaflet-control-zoom, .mode-tabs')).toHaveCount(0);
});
