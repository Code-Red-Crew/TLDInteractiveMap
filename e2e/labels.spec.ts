import region from './regions/sample-region.json' with { type: 'json' };
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { inMapSettings } from './mapSettings';
import { clickMarker } from './markers';

test('writes the names of places on the map', async ({ page }) => {
  await expect(page.locator('.place-name')).toHaveText(region.places.map(({ name }) => name));
});

test('remembers that place names are hidden', async ({ page }) => {
  const names = page.locator('.place-name');
  await expect(names).toHaveCount(region.places.length);
  await inMapSettings(page, async () => {
    await page.getByRole('checkbox', { name: text.settings.placeNames }).uncheck();
  });
  await expect(names).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.grid-label').first()).toBeAttached();
  await expect(names).toHaveCount(0);
});

test('remembers that the paper texture is hidden, also inside buildings', async ({ page }) => {
  const grain = page.locator('.paper-grain');
  await expect(grain).toHaveCount(1);
  await inMapSettings(page, async () => {
    await page.getByRole('checkbox', { name: text.settings.paperGrain }).uncheck();
  });
  await expect(grain).toHaveCount(0);
  await page.goto(selectionSearch(region.id, 'lakeside-cabin', { floorId: 'ground' }));
  await expect(page.locator('.interior img.leaflet-image-layer')).toBeVisible();
  await expect(grain).toHaveCount(0);
});

test('letters and numbers stand on all sides of the map', async ({ page }) => {
  await expect(page.locator('.grid-label.is-top')).toHaveCount(10);
  await expect(page.locator('.grid-label.is-left')).toHaveCount(8);
  await expect(page.locator('.grid-label.is-top').first()).toHaveText('A');
});

test('a name stays on its spot of the map when it zooms', async ({ page }) => {
  const [place] = region.places;
  if (!place) throw new Error('The sample region has no places');
  await expect(page.locator('.place-name').first()).toHaveText(place.name);
  const distance = () =>
    page.evaluate(
      ({ across, down }) => {
        const image = document.querySelector('.leaflet-image-layer')?.getBoundingClientRect();
        const name = document.querySelector('.place-name > span')?.getBoundingClientRect();
        if (!image || !name) throw new Error('The map is not ready');
        return Math.hypot(
          name.x + name.width / 2 - (image.x + across * image.width),
          name.y + name.height / 2 - (image.y + down * image.height),
        );
      },
      { across: place.x / region.image.width, down: place.y / region.image.height },
    );
  await expect.poll(distance).toBeLessThan(2);
  await page.locator('.leaflet-control-zoom-in').click();
  await page.waitForTimeout(500);
  await expect.poll(distance).toBeLessThan(2);
});

test('the grain and the names do not catch clicks', async ({ page }) => {
  await expect(page.locator('.paper-grain')).toHaveCount(1);
  await clickMarker(page, 'deer-clearing');
  await expect(page.locator('.leaflet-popup-content')).toContainText('Deer hollow');
});
