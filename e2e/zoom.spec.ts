import type { Page } from '@playwright/test';
import { MAX_ZOOM } from '../src/constants/map';
import { expect, test } from './fixtures';
import { mapImageBox } from './mapActions';
import { onScreen, sampleMarker } from './markers';
import region from './regions/sample-region.json' with { type: 'json' };

/** Which spot of the map image is at a place on the screen, as parts of its width and height. */
async function spotAt(page: Page, x: number, y: number) {
  const box = await mapImageBox(page);
  return { across: (x - box.x) / box.width, down: (y - box.y) / box.height, ...box };
}

async function middle(page: Page) {
  const box = await page.locator('.map-frame').boundingBox();
  if (!box) throw new Error('The map is not visible');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

const isStill = (page: Page) =>
  expect(page.locator('.map')).not.toHaveClass(/is-gliding|leaflet-pan-anim/);

/** Checks that the map did not slip away from under the pointer, by more than a few screen pixels. */
function expectSameSpot(
  after: Awaited<ReturnType<typeof spotAt>>,
  before: Awaited<ReturnType<typeof spotAt>>,
) {
  expect(Math.abs(after.across - before.across) * after.width).toBeLessThan(5);
  expect(Math.abs(after.down - before.down) * after.height).toBeLessThan(5);
}

test('the wheel zooms towards the pointer, and every turn of it counts', async ({ page }) => {
  const { x, y } = await middle(page);
  // Beside the middle and not above it: a tall phone shows the whole height, which stays centered.
  await page.mouse.move(x + 40, y);
  const before = await spotAt(page, x + 40, y);
  await page.mouse.wheel(0, -100);
  await expect.poll(async () => (await mapImageBox(page)).width).toBeGreaterThan(before.width);
  await isStill(page);
  const one = await spotAt(page, x + 40, y);
  // It does not go back to where it started.
  expect(one.width).toBeGreaterThan(before.width * 1.1);
  expectSameSpot(one, before);

  // Faster than one zoom ends.
  for (let turn = 0; turn < 3; turn++) await page.mouse.wheel(0, -100);
  await expect
    .poll(async () => (await mapImageBox(page)).width / one.width)
    .toBeGreaterThan((one.width / before.width) ** 2);
});

test('a small turn of the wheel is not undone', async ({ page }) => {
  const { x, y } = await middle(page);
  await page.mouse.move(x, y);
  for (const [turn, isWider] of [
    [-8, true],
    [8, false],
  ] as const) {
    const before = await mapImageBox(page);
    await page.mouse.wheel(0, turn);
    await page.waitForTimeout(100);
    await isStill(page);
    const after = await mapImageBox(page);
    expect(after.width > before.width).toBe(isWider);
    expect(after.width).not.toBeCloseTo(before.width, 0);
  }
});

test('the map stays under the pointer when it is dragged and zoomed at once', async ({ page }) => {
  const { x, y } = await middle(page);
  await page.mouse.move(x, y);
  await page.mouse.wheel(0, -200);
  await page.waitForTimeout(40);

  // Grabbed while it still zooms.
  await page.mouse.down();
  const held = await spotAt(page, x, y);
  // In and back out, but it ends closer than the first turn alone could bring it. Otherwise the map can have the
  // width that it was grabbed with again, which depends on how fast the machine is.
  for (let step = 1; step <= 20; step++) {
    await page.mouse.move(x - 6 * step, y + 2 * step);
    if (step === 5) await page.mouse.wheel(0, -300);
    if (step === 12) await page.mouse.wheel(0, 100);
    await page.waitForTimeout(12);
  }
  const during = await spotAt(page, x - 120, y + 40);
  expect(during.width).toBeGreaterThan(held.width);
  expectSameSpot(during, held);
  await page.mouse.up();
});

test('the map returns inside its limits only after it is let go', async ({ page }) => {
  const { x, y } = await middle(page);
  await page.mouse.move(x, y);
  for (let turn = 0; turn < 6; turn++) await page.mouse.wheel(0, 100);
  await page.waitForTimeout(400);
  const before = await mapImageBox(page);

  await page.mouse.down();
  await page.mouse.move(x + 150, y, { steps: 8 });
  await page.mouse.wheel(0, -100);
  const held = await spotAt(page, x + 150, y);
  await page.waitForTimeout(500);
  expectSameSpot(await spotAt(page, x + 150, y), held);

  await page.mouse.up();
  await expect(async () => {
    const after = await mapImageBox(page);
    const place = after.x + after.width / 2 - (before.x + before.width / 2);
    expect(Math.abs(place)).toBeLessThan(150);
  }).toPass();
});

test('zooming all the way in ends at the spot under the pointer', async ({ page }) => {
  // Well above the middle: a tall phone holds the zoomed out map centered, which pushes this spot away at first.
  const { x, y } = await onScreen(page, sampleMarker('lookout-rock'));
  const before = await spotAt(page, x, y);
  await page.mouse.move(x, y);
  for (let turn = 0; turn < 14; turn++) await page.mouse.wheel(0, -300);
  await expect
    .poll(async () => (await mapImageBox(page)).width)
    .toBeCloseTo(region.image.width * 2 ** MAX_ZOOM);
  // At eight times its size, a pixel of the zoomed out map is many on the screen.
  const after = await spotAt(page, x, y);
  expect(Math.abs(after.across - before.across) * before.width).toBeLessThan(2);
  expect(Math.abs(after.down - before.down) * before.height).toBeLessThan(2);
});

test('the markers stretch with the map while it zooms, and are drawn again when the zoom ends', async ({
  page,
}) => {
  const canvas = page.locator('.marker-canvas');
  const widthOf = async () => (await canvas.boundingBox())?.width ?? 0;
  const { x, y } = await middle(page);
  await page.mouse.move(x, y);
  await isStill(page);
  const before = await widthOf();
  // For each time the markers are drawn, whether the map was zooming.
  const draws = await page.evaluateHandle(() => {
    const duringZoom: boolean[] = [];
    const clear = CanvasRenderingContext2D.prototype.clearRect;
    CanvasRenderingContext2D.prototype.clearRect = function (...area) {
      if (this.canvas.className === 'marker-canvas') {
        duringZoom.push(document.querySelector('.map.is-gliding') !== null);
      }
      clear.apply(this, area);
    };
    return duringZoom;
  });

  for (let turn = 0; turn < 3; turn++) await page.mouse.wheel(0, -100);
  await expect.poll(widthOf, { intervals: [20] }).toBeGreaterThan(before * 1.2);
  await isStill(page);
  expect(await widthOf()).toBeCloseTo(before);
  const drawn = await draws.jsonValue();
  expect(drawn.length).toBeGreaterThan(0);
  expect(drawn).not.toContain(true);
});

test('a marker can be opened while the map still zooms', async ({ page, isMobile }) => {
  test.skip(
    isMobile,
    'A tall phone holds the map centered, which moves the marker away from the pointer',
  );
  const marker = sampleMarker('lookout-rock');
  const { x, y } = await onScreen(page, marker);
  await page.mouse.move(x, y);
  await page.mouse.wheel(0, -200);
  await expect(page.locator('.map')).toHaveClass(/is-gliding/);
  await page.mouse.click(x, y);
  await expect(page.locator('.leaflet-popup-content')).toContainText(marker.name);
});

test('the map and its markers move together when a click on a group zooms in', async ({ page }) => {
  const [left, right] = ['flat-stones', 'round-stones'].map(sampleMarker);
  if (!left || !right) throw new Error('The sample region has no group');
  const spot = await onScreen(page, { x: (left.x + right.x) / 2, y: left.y });
  // The widths of the map image on the way, and its last one.
  const widths = await page.evaluateHandle(() => {
    const seen: number[] = [];
    const look = () => {
      seen.push(document.querySelector('.leaflet-image-layer')?.getBoundingClientRect().width ?? 0);
      requestAnimationFrame(look);
    };
    look();
    return seen;
  });
  const before = (await mapImageBox(page)).width;
  await page.mouse.click(spot.x, spot.y);
  await expect.poll(async () => (await mapImageBox(page)).width).toBeGreaterThan(before * 1.5);
  await page.waitForTimeout(500);
  const after = (await mapImageBox(page)).width;
  const seen = await widths.jsonValue();
  // It grows from the one to the other, and never jumps past them.
  expect(Math.min(...seen)).toBeGreaterThan(before - 2);
  expect(Math.max(...seen)).toBeLessThan(after + 2);
});
