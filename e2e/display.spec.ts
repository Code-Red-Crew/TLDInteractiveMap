import type { Page } from '@playwright/test';
import { ICON_PIXELS } from '../src/constants/markers';
import region from '../src/data/regions/sample-region.json' with { type: 'json' };
import { IconSize } from '../src/enums/IconSize';
import { MapBrightness } from '../src/enums/MapBrightness';
import { MarkerGroup } from '../src/enums/MarkerGroup';
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { inSidebar, openSidebar, sidebarToggle } from './sidebar';

const total = region.markers.length;
const markers = (page: Page) => page.locator('.map-marker');
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

test('hides and shows all markers at once', async ({ page }) => {
  await openSidebar(page);
  await button(page, text.sidebar.hideAll).click();
  await expect(markers(page)).toHaveCount(0);
  await button(page, text.sidebar.showAll).click();
  await expect(markers(page)).toHaveCount(total);
});

test('hides the type of the open marker', async ({ page }) => {
  await page.goto(selectionSearch(region.id, 'deer-clearing'));
  await button(page, text.marker.hideType).click();
  await expect(page.locator('.leaflet-popup-content')).toHaveCount(0);
  await expect(markers(page)).toHaveCount(total - 1);
  await expect(page.getByRole('button', { name: 'Deer clearing' })).toHaveCount(0);
});

test('counts found markers for each group', async ({ page }) => {
  await page.goto(selectionSearch(region.id, 'lakeside-cabin'));
  await page.getByRole('checkbox', { name: text.marker.found, exact: true }).check();
  await openSidebar(page);
  const shelter = page.getByRole('checkbox', {
    name: `${text.groups[MarkerGroup.Shelter]} ${text.sidebar.count(1, 2)}`,
  });
  await expect(shelter).toBeVisible();
});

test('remembers the icon size', async ({ page }) => {
  const width = async () => (await markers(page).first().boundingBox())?.width;
  expect(await width()).toBe(ICON_PIXELS[IconSize.Medium]);
  await openSidebar(page);
  await page
    .getByRole('group', { name: text.settings.iconSize })
    .getByRole('radio', { name: text.settings.iconSizes[IconSize.Large] })
    .check();
  expect(await width()).toBe(ICON_PIXELS[IconSize.Large]);
  await page.reload();
  expect(await width()).toBe(ICON_PIXELS[IconSize.Large]);
});

test('remembers the map brightness', async ({ page }) => {
  const image = page.locator('.leaflet-image-layer');
  await expect(image).toHaveCSS('filter', 'none');
  await inSidebar(page, async () => {
    await page
      .getByRole('group', { name: text.settings.mapBrightness })
      .getByRole('radio', { name: text.settings.mapBrightnesses[MapBrightness.Dark] })
      .check();
  });
  await expect(image).not.toHaveCSS('filter', 'none');
  await page.reload();
  await expect(image).not.toHaveCSS('filter', 'none');
});

test('the sidebar can be hidden on larger screens, and the map uses the room', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Small screens have a panel instead');
  const search = page.getByRole('combobox', { name: text.search.label });
  await button(page, text.sidebar.hide).click();
  await expect(search).toBeHidden();

  const map = await page.locator('.map').boundingBox();
  expect(map?.width).toBe(page.viewportSize()?.width);
  // Leaflet must know the new size, or clicks would land in the wrong place.
  await page.reload();
  await expect(search).toBeHidden();
  // It comes back from the same corner it was hidden from: the top left.
  const show = await button(page, text.sidebar.show).boundingBox();
  expect(show?.x).toBeLessThan(100);
  expect(show?.y).toBeLessThan(100);
  await button(page, text.sidebar.show).click();
  await expect(search).toBeVisible();
  await page.getByRole('button', { name: 'Deer clearing' }).click();
  await expect(page.locator('.leaflet-popup-content')).toBeInViewport({ ratio: 1 });
});

test('the panel button of small screens is not shown beside the map', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Small screens use it to open the panel');
  await expect(sidebarToggle(page)).toBeHidden();
});
