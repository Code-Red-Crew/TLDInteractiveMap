import type { Page } from '@playwright/test';
import { UNGROUPED_ZOOM } from '../src/constants/markerGroups';
import { ICON_PIXELS } from '../src/constants/markers';
import region from './regions/sample-region.json' with { type: 'json' };
import { IconSize } from '../src/enums/IconSize';
import { MarkerType } from '../src/enums/MarkerType';
import { en as text } from '../src/text_resources/en';
import { expect, test } from './fixtures';
import { clickMarker, clickMarkerAt, expectNameAt, onScreen, sampleMarker } from './markers';
import { mapImageBox } from './mapActions';
import { inMapSettings } from './mapSettings';

const [left, right] = ['flat-stones', 'round-stones'].map(sampleMarker);
if (!left || !right) throw new Error('The sample region has no markers that lie close together');
const middle = { x: (left.x + right.x) / 2, y: left.y };
const group = text.map.markerGroup(text.types[MarkerType.Stone], 2);

const popup = (page: Page) => page.locator('.leaflet-popup-content');

test('close markers of one type are one, and a click zooms in until they are apart', async ({
  page,
}) => {
  await clickMarkerAt(page, middle);
  await expect(popup(page)).toHaveCount(0);
  await clickMarker(page, right.id);
  await expect(popup(page)).toContainText(right.name);
  await popup(page).getByRole('button', { name: text.marker.close }).click();
  await clickMarker(page, left.id);
  await expect(popup(page)).toContainText(left.name);
});

test('the pointer says what a group is, and the legend can take groups apart', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Phones have no pointer that rests on a marker');
  await expectNameAt(page, await onScreen(page, middle), group);
  await inMapSettings(page, () =>
    page.getByRole('checkbox', { name: text.settings.groupMarkers }).uncheck(),
  );
  await expectNameAt(page, await onScreen(page, right), right.name);
  await page.reload();
  await expectNameAt(page, await onScreen(page, right), right.name);
});

test('the keyboard opens a group as well', async ({ page }) => {
  const markers = page.locator('.marker-focus');
  await markers.focus();
  // From wherever it starts, down to the marker beside the group.
  await expect(async () => {
    await page.keyboard.press('ArrowDown');
    await expect(markers).toHaveAccessibleName(sampleMarker('dropped-backpack').name, {
      timeout: 200,
    });
  }).toPass();
  await page.keyboard.press('ArrowRight');
  await expect(markers).toHaveAccessibleName(group);
  await page.keyboard.press('Enter');
  await expect(markers).toHaveAccessibleName(new RegExp(`${left.name}|${right.name}`));
});

test('markers on one spot are moved apart when the map is zoomed in, and each can be opened', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Phones have no pointer that rests on a marker');
  const [lamp, mitten] = ['lost-lamp', 'lost-mitten'].map(sampleMarker);
  if (!lamp || !mitten) throw new Error('The sample region has no two markers on one spot');
  const spot = await onScreen(page, lamp);
  await page.mouse.move(spot.x, spot.y);
  await expect(async () => {
    await page.mouse.wheel(0, -300);
    await page.waitForTimeout(200);
    const { width } = await mapImageBox(page);
    expect(width / region.image.width).toBeGreaterThanOrEqual(2 ** UNGROUPED_ZOOM);
  }).toPass();

  const { x, y } = await onScreen(page, lamp);
  const near = ICON_PIXELS[IconSize.Medium];
  const found = new Map<string, { x: number; y: number }>();
  for (const across of [-1, -0.5, 0, 0.5, 1]) {
    for (const down of [-1, -0.5, 0, 0.5, 1]) {
      const at = { x: x + across * near, y: y + down * near };
      await page.mouse.move(at.x, at.y);
      const name = await page.locator('.map').getAttribute('title');
      if (name) found.set(name, at);
    }
  }
  expect([...found.keys()].sort()).toEqual([lamp.name, mitten.name]);
  for (const [name, at] of found) {
    await page.mouse.click(at.x, at.y);
    await expect(popup(page)).toContainText(name);
    await popup(page).getByRole('button', { name: text.marker.close }).click();
    await expect(popup(page)).toHaveCount(0);
  }
});
