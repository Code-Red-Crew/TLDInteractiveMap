import type { Page } from '@playwright/test';
import firstRegion from '../src/data/regions/mystery-lake.json' with { type: 'json' };
import region from './regions/sample-region.json' with { type: 'json' };
import { MarkerGroup } from '../src/enums/MarkerGroup';
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { clickMap, mapImageBox } from './mapActions';
import { clickMarker, countInGroup, expectMarkers } from './markers';
import { inSidebar } from './sidebar';

const popup = (page: Page) => page.locator('.leaflet-popup-content');
const nameOf = (id: string) => region.markers.find((marker) => marker.id === id)?.name ?? '';

// Markers in the middle, at the side and at the top: the popup must fit in each case.
for (const id of ['deer-clearing', 'east-tunnel', 'lookout-rock']) {
  test(`a link opens its marker with the whole popup in view: ${id}`, async ({ page }) => {
    await page.goto(selectionSearch(region.id, id));
    await expect(popup(page)).toContainText(nameOf(id));
    // Give the map time to settle, because it could still move back.
    await page.waitForTimeout(500);

    const box = await popup(page).boundingBox();
    const map = await page.locator('.map').boundingBox();
    if (!box || !map) throw new Error('The popup or map is not visible');
    expect(box.x).toBeGreaterThanOrEqual(map.x);
    expect(box.y).toBeGreaterThanOrEqual(map.y);
    expect(box.x + box.width).toBeLessThanOrEqual(map.x + map.width);
  });
}

test('a link with unknown ids shows the first region without a popup', async ({ page }) => {
  await page.goto(selectionSearch('nope', 'nope'));
  await expect(page.locator('img.leaflet-image-layer')).toHaveAttribute(
    'src',
    new RegExp(`${firstRegion.image.src}\\?v=`),
  );
  await expect(popup(page)).toHaveCount(0);
});

test('back and forward move between opened markers', async ({ page }) => {
  await clickMarker(page, 'deer-clearing');
  await expect(popup(page)).toContainText('Deer hollow');
  await clickMarker(page, 'fallen-timber');
  await expect(popup(page)).toContainText('Fallen timber');
  await expect(popup(page)).toHaveCount(1);

  await page.goBack();
  await expect(popup(page)).toContainText('Deer hollow');
  await page.goBack();
  await expect(popup(page)).toHaveCount(0);
  await page.goForward();
  await expect(popup(page)).toContainText('Deer hollow');
});

test('the popup closes with its button, Escape and a click on the map', async ({ page }) => {
  const close = [
    () => popup(page).getByRole('button', { name: text.marker.close }).click(),
    () => page.locator('.map').press('Escape'),
    () => clickMap(page, 0.6, 0.95),
  ];

  for (const closePopup of close) {
    await clickMarker(page, 'deer-clearing');
    await expect(popup(page)).toHaveCount(1);
    await closePopup();
    await expect(popup(page)).toHaveCount(0);
    await expect(page).not.toHaveURL(/marker=/);
  }
});

test('copies a link that opens the same marker', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await clickMarker(page, 'deer-clearing');
  await popup(page).getByRole('button', { name: text.marker.copyLink }).click();
  await expect(popup(page).getByRole('status')).toHaveText(text.marker.linkCopied);

  const link = await page.evaluate(() => navigator.clipboard.readText());
  const newTab = await context.newPage();
  await newTab.goto(link);
  await expect(popup(newTab)).toContainText('Deer hollow');
});

test('an open marker stays visible when its group is switched off', async ({ page }) => {
  await page.goto(selectionSearch(region.id, 'deer-clearing'));
  const group = new RegExp(`^${text.groups[MarkerGroup.Wildlife]}`);
  await inSidebar(page, () => page.getByRole('checkbox', { name: group }).uncheck());

  const others = region.markers.length - countInGroup(MarkerGroup.Wildlife);
  await expectMarkers(page, others + 1);
  await popup(page).getByRole('button', { name: text.marker.close }).click();
  await expectMarkers(page, others);
});

test('changing a filter does not move the map back to the open popup', async ({ page }) => {
  await page.goto(selectionSearch(region.id, 'east-tunnel'));
  await expect(popup(page)).toContainText('East tunnel');
  const zoomIn = page.getByRole('button', { name: 'Zoom in' });
  await zoomIn.click();
  await page.waitForTimeout(500);
  await zoomIn.click();
  // The map glides back inside its limits, further when the card is tall.
  let before = await mapImageBox(page);
  await expect(async () => {
    const last = before;
    await page.waitForTimeout(200);
    before = await mapImageBox(page);
    expect(before).toEqual(last);
  }).toPass();

  const group = new RegExp(`^${text.groups[MarkerGroup.Wildlife]}`);
  await inSidebar(page, () => page.getByRole('checkbox', { name: group }).uncheck());
  await page.waitForTimeout(500);
  expect(await mapImageBox(page)).toEqual(before);
});

test('markers can be opened and closed with the keyboard', async ({ page }) => {
  const markers = page.locator('.marker-focus');
  await markers.focus();
  // The markers can come after the focus.
  await expect(markers).not.toHaveAccessibleName(text.map.markerKeys);
  const name = (await markers.getAttribute('aria-label')) ?? '';
  expect(region.markers.map((marker) => marker.name)).toContain(name);
  for (const key of ['Enter', 'Space']) {
    await markers.focus();
    await page.keyboard.press(key);
    await expect(popup(page)).toContainText(name);
    await page.keyboard.press('Escape');
    await expect(popup(page)).toHaveCount(0);
  }
});
