import region from './regions/sample-region.json' with { type: 'json' };
import mysteryLake from '../src/data/regions/mystery-lake.json' with { type: 'json' };
import { world } from '../src/data/world';
import { Expansion } from '../src/enums/Expansion';
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { REGION_COUNT } from './gameRegions';
import { inSidebar, openSidebar } from './sidebar';

test('the site opens on the world map, and a region on it opens its map', async ({ page }) => {
  await page.goto('./');
  const map = page.getByRole('group', { name: text.world.map });
  await expect(map.locator('.world-region')).toHaveCount(world.regions.length);
  const lake = map.getByRole('link', { name: mysteryLake.name, exact: true });
  // On phones the map is wider than the screen and starts in its middle.
  await expect(lake).toBeInViewport({ ratio: 0.9 });
  await lake.click();
  await expect(page).toHaveURL(new RegExp(`region=${mysteryLake.id}$`));
  await expect(page.locator('.map')).toBeVisible();

  await page.goBack();
  await expect(map).toBeVisible();
});

test('the image of the world map loads', async ({ page }) => {
  await page.goto('./');
  const src = await page.locator('.world-map > image').getAttribute('href');
  const response = await page.request.get(src ?? '');
  expect(response.headers()['content-type']).toBe('image/webp');
});

test('an exit on the world map opens its marker', async ({ page }) => {
  await page.goto('./');
  const exit = world.ways
    .flatMap(({ ends }) => ends)
    .find((end) => end.region === mysteryLake.id && end.marker.startsWith('region-transition'));
  if (!exit) throw new Error('Mystery Lake has no exit on the world map');
  const link = page.locator(`.world-way a[href="${selectionSearch(exit.region, exit.marker)}"]`);
  await link.first().click();
  await expect(page).toHaveURL(new RegExp(`marker=${exit.marker}$`));
  await expect(page.locator('.leaflet-popup-content')).toBeVisible();
});

test('the picture of the island on a region map leads back to the world map', async ({ page }) => {
  await page.goto(selectionSearch(mysteryLake.id));
  const button = page.locator('.map-frame').getByRole('button', { name: text.world.map });
  await expect(button).toBeInViewport({ ratio: 1 });
  // The open region is marked on it.
  await expect(button.locator('path')).toHaveCount(1);
  await button.click();
  await expect(page.locator('.world-map')).toBeVisible();
  await expect(page).not.toHaveURL(/region=/);
});

test('the way back is hidden while drawing, so a tap in its corner cannot lose the drawing', async ({
  page,
}) => {
  const button = page.locator('.map-frame').getByRole('button', { name: text.world.map });
  await expect(button).toBeVisible();
  await page.getByRole('button', { name: text.routes.draw, exact: true }).click();
  await expect(button).toHaveCount(0);
  await page.getByRole('button', { name: text.editor.cancel, exact: true }).click();
  await expect(button).toBeVisible();
});

test('the sidebar of a region leads back to the world map', async ({ page }) => {
  await openSidebar(page);
  await page.locator('.sidebar').getByRole('button', { name: text.world.map }).click();
  await expect(page.locator('.world-map')).toBeVisible();
  await expect(page).not.toHaveURL(/region=/);
});

test('the list below the map has every region and opens their exits', async ({ page }) => {
  await page.goto('./');
  const list = page.locator('.world-overview');
  await expect(list.getByRole('heading', { level: 3 })).toHaveCount(REGION_COUNT);
  await list
    .getByRole('region', { name: region.name })
    .getByRole('button', { name: 'East tunnel' })
    .click();
  await expect(page).toHaveURL(/marker=east-tunnel/);
  await expect(page.locator('.leaflet-popup-content')).toBeInViewport({ ratio: 1 });
});

test('regions of the expansion are pale when it is switched off', async ({ page }) => {
  const pale = page.locator('.world-region[data-pale="true"]');
  await page.goto('./');
  await expect(page.locator('.world-map')).toBeVisible();
  await expect(pale).toHaveCount(0);

  await page.goto(selectionSearch(region.id));
  await inSidebar(page, () =>
    page
      .getByRole('checkbox', {
        name: text.sidebar.showExpansion(text.expansions[Expansion.FarTerritory]),
      })
      .uncheck(),
  );
  await page.goto('./');
  await expect(pale).toHaveCount(
    world.regions.filter(({ expansion }) => expansion === Expansion.FarTerritory).length,
  );
});

test('the page is not wider than the screen', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('.world-map')).toBeVisible();
  const overflow = await page
    .locator('.world')
    .evaluate((element) => element.scrollWidth - element.clientWidth);
  expect(overflow).toBe(0);
});
