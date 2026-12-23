import type { Page } from '@playwright/test';
import { MarkerType } from '../src/enums/MarkerType';
import { en as text } from '../src/text_resources/en';
import { expect, test } from './fixtures';
import { clickMarker, clickMarkerAt, expectNameAt, onScreen, sampleMarker } from './markers';
import { inSidebar } from './sidebar';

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
  await inSidebar(page, () =>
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
