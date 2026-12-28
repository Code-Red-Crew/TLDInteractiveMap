import type { Page } from '@playwright/test';
import region from './regions/sample-region.json' with { type: 'json' };
import { MarkerGroup } from '../src/enums/MarkerGroup';
import { MarkerType } from '../src/enums/MarkerType';
import { SurvivalMode } from '../src/enums/SurvivalMode';
import { en as text } from '../src/text_resources/en';
import { workshopText } from '../src/text_resources/workshop';
import { expect, test } from './fixtures';
import { modeTab } from './mapActions';
import { clickMarker, expectMarkers, expectNameAt, onScreen, sampleMarker } from './markers';
import { openSidebar } from './sidebar';

const total = region.markers.length;
const checkbox = (page: Page, label: string) =>
  page.getByRole('checkbox', { name: new RegExp(`^${label}`) });

test('shows the map image and every marker', async ({ page }) => {
  const image = page.locator('img.leaflet-image-layer');
  await expect(image).toBeVisible();
  await expect(image).toHaveJSProperty('naturalWidth', region.image.width);
  await expectMarkers(page, total);
});

test('switches a whole group and a single type off and on', async ({ page }) => {
  await openSidebar(page);
  const group = checkbox(page, text.groups[MarkerGroup.Shelter]);

  await group.uncheck();
  await expectMarkers(page, total - 2);
  await group.check();
  await expectMarkers(page, total);

  const showTypes = text.sidebar.showTypes(text.groups[MarkerGroup.Shelter]);
  await page.getByRole('button', { name: showTypes }).click();
  await checkbox(page, text.types[MarkerType.Cave]).uncheck();
  await expectMarkers(page, total - 1);
  await expect(group).toHaveJSProperty('indeterminate', true);
});

test('filters markers by difficulty', async ({ page }) => {
  await modeTab(page, SurvivalMode.Interloper).check();
  await expectMarkers(page, total - 1);
  await modeTab(page, SurvivalMode.Pilgrim).check();
  await expectMarkers(page, total);
});

test('opens a popup with the marker details', async ({ page }) => {
  await clickMarker(page, 'deer-clearing');
  const popup = page.locator('.leaflet-popup-content');
  await expect(popup).toContainText('Deer hollow');
  await expect(popup).toContainText(text.types[MarkerType.Deer]);
});

test('shows the fan project notices', async ({ page }) => {
  await openSidebar(page);
  for (const notice of [text.app.disclaimer, text.app.trademark]) {
    await page.getByText(notice).scrollIntoViewIfNeeded();
    await expect(page.getByText(notice)).toBeInViewport();
  }
});

test('is built without the developer tools', async ({ page }) => {
  await expect(page.getByRole('button', { name: workshopText.open })).toHaveCount(0);

  const scripts = await page
    .locator('script[src]')
    .evaluateAll((elements) => elements.map((element) => element.getAttribute('src')));
  expect(scripts.length).toBeGreaterThan(0);
  for (const src of scripts) {
    const code = await (await page.request.get(src ?? '')).text();
    expect(code).not.toContain(workshopText.open);
  }
});

test('markers stay on their spots of the map while it zooms', async ({ page }) => {
  await expectMarkers(page, total);
  await onScreen(page, sampleMarker('deer-clearing'));
  const { x, y } = sampleMarker('deer-clearing');
  const spot = { across: x / region.image.width, down: y / region.image.height };
  const frames = await page.evaluate(async ({ across, down }) => {
    const image = document.querySelector('img.leaflet-image-layer');
    const canvas = document.querySelector<HTMLCanvasElement>('.marker-canvas');
    const button = document.querySelector<HTMLElement>('.leaflet-control-zoom-in');
    const context = canvas?.getContext('2d');
    if (!image || !canvas || !button || !context) throw new Error('The map is not ready');
    const read = () => {
      const map = image.getBoundingClientRect();
      const drawn = canvas.getBoundingClientRect();
      const perPixel = canvas.width / drawn.width;
      const ratio = canvas.width / canvas.offsetWidth;
      const center = {
        x: (map.x + across * map.width - drawn.x) * perPixel,
        y: (map.y + down * map.height - drawn.y) * perPixel,
      };
      // Just inside and just outside the left and the top edge of a 28 pixel badge.
      const isDrawn = (dx: number, dy: number) =>
        context.getImageData(center.x + dx * ratio, center.y + dy * ratio, 1, 1).data[3] === 255;
      return {
        width: map.width,
        isInPlace: isDrawn(-11, 0) && isDrawn(0, -11) && !isDrawn(-17, 0) && !isDrawn(0, -17),
      };
    };
    const seen = [read()];
    button.click();
    const start = performance.now();
    while (performance.now() - start < 600) {
      await new Promise(requestAnimationFrame);
      seen.push(read());
    }
    return seen;
  }, spot);
  const widths = frames.map(({ width }) => width);
  const first = Math.min(...widths);
  const last = Math.max(...widths);
  // Some frames were caught partway, or this would only compare the start and the end.
  expect(widths.some((width) => width > first + 1 && width < last - 1)).toBe(true);
  expect(frames.filter(({ isInPlace }) => !isInPlace)).toEqual([]);
});

test('names the marker under the pointer', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones have no pointer that rests on a marker');
  const { x, y } = await onScreen(page, sampleMarker('deer-clearing'));
  await expectNameAt(page, { x, y }, 'Deer hollow');
  await expectNameAt(page, { x: x + 40, y }, undefined);
});

test('the keyboard moves between markers and opens one', async ({ page }) => {
  const markers = page.locator('.marker-focus');
  await expect(markers).toHaveAccessibleName(text.map.markerKeys);
  await page.locator('.map').focus();
  await page.keyboard.press('Tab');
  await expect(markers).toBeFocused();

  // From wherever it starts, going right ends at the easternmost marker of its row.
  const names: (string | null)[] = [];
  for (let step = 0; step < total; step++) {
    names.push(await markers.getAttribute('aria-label'));
    await page.keyboard.press('ArrowRight');
  }
  expect(new Set(names).size).toBeGreaterThan(1);
  const last = await markers.getAttribute('aria-label');
  await page.keyboard.press('Enter');
  await expect(page.locator('.leaflet-popup-content')).toContainText(last ?? '');
});

test('a drag that starts on a marker does not open it', async ({ page }) => {
  const { x, y } = await onScreen(page, sampleMarker('deer-clearing'));
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 60, y, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(300);
  await expect(page.locator('.leaflet-popup-content')).toHaveCount(0);
});
