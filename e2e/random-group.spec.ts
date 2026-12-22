import region from './regions/sample-region.json' with { type: 'json' };
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { onScreen, opacityAt, sampleMarker } from './markers';

test('shows the other spots of a random group, on the map and in buildings', async ({ page }) => {
  const opacityOf = async (id: string) => opacityAt(page, await onScreen(page, sampleMarker(id)));
  const message = page.getByText(text.highlight.group('Dropped backpack', 3, 3));

  await page.goto(selectionSearch(region.id, 'dropped-backpack'));
  await page.getByRole('button', { name: text.marker.showGroup }).click();
  await expect(page.locator('.leaflet-popup-content')).toHaveCount(0);
  await expect(message).toBeVisible();
  await expect.poll(() => opacityOf('dropped-backpack')).toBe(1);
  await expect.poll(() => opacityOf('fallen-timber')).toBe(1);
  // One of the three is in there.
  await expect.poll(() => opacityOf('lakeside-cabin')).toBe(1);
  await expect.poll(() => opacityOf('deer-clearing')).toBeLessThan(0.5);

  await page.getByRole('button', { name: text.highlight.clear }).click();
  await expect.poll(() => opacityOf('deer-clearing')).toBe(1);
});

test('starts from a marker inside a building as well', async ({ page }) => {
  await page.goto(
    selectionSearch(region.id, 'lakeside-cabin', { floorId: 'loft', itemId: 'loft-bed' }),
  );
  await page.getByRole('button', { name: text.marker.showGroup }).click();
  await expect(page.getByText(text.highlight.group('Loft bed', 3, 3))).toBeVisible();
  await expect(page).toHaveURL(/floor=loft$/);
});

test('other markers have no group to show', async ({ page }) => {
  await page.goto(selectionSearch(region.id, 'deer-clearing'));
  await expect(page.locator('.marker-details')).toBeVisible();
  await expect(page.getByRole('button', { name: text.marker.showGroup })).toHaveCount(0);
});
