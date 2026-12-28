import type { Page } from '@playwright/test';
import region from './regions/sample-region.json' with { type: 'json' };
import { SurvivalMode } from '../src/enums/SurvivalMode';
import { en as text } from '../src/text_resources/en';
import { expect, test } from './fixtures';
import { modeTab } from './mapActions';
import { expectMarkers, onScreen, opacityAt, sampleMarker } from './markers';
import { inMapSettings } from './mapSettings';
import { inSidebar } from './sidebar';

const results = (page: Page) =>
  page.getByRole('listbox', { name: text.search.label }).getByRole('option');

async function search(page: Page, query: string) {
  await page.getByRole('combobox', { name: text.search.label }).fill(query);
}

test('lists the containers with the best chance for the chosen difficulty', async ({ page }) => {
  await modeTab(page, SurvivalMode.Stalker).check();
  await search(page, 'sample matches');
  await expect(results(page)).toHaveText([
    `Sample matches${text.search.itemDetail(2, region.name)}`,
    /^Dropped backpackSample matches 30%/,
    /^Pantry shelfSample matches 30%, inside Lakeside cabin/,
  ]);
  await results(page).nth(2).click();
  await expect(page).toHaveURL(/marker=lakeside-cabin&floor=ground&item=pantry/);
});

test('makes the containers that can hold an item stand out, until it is ended', async ({
  page,
}) => {
  const opacityOf = async (id: string) => opacityAt(page, await onScreen(page, sampleMarker(id)));
  await search(page, 'sample matches');
  await results(page).first().click();

  const message = page.getByText(text.highlight.containers('Sample matches', 2));
  await expect(message).toBeVisible();
  await expect.poll(() => opacityOf('dropped-backpack')).toBe(1);
  // The building with the shelf in it.
  await expect.poll(() => opacityOf('lakeside-cabin')).toBe(1);
  await expect.poll(() => opacityOf('deer-clearing')).toBeLessThan(0.5);

  await page.getByRole('button', { name: text.highlight.clear }).click();
  await expect(message).toHaveCount(0);
  await expect.poll(() => opacityOf('deer-clearing')).toBe(1);
});

test('shows the containers also when the legend hides them', async ({ page }) => {
  await inSidebar(page, async () => {
    await page.getByRole('button', { name: text.sidebar.hideAll }).click();
  });
  await expectMarkers(page, 0);
  await search(page, 'sample matches');
  await results(page).first().click();
  await expectMarkers(page, 2);
});

test('finds a place by name and moves the map there', async ({ page }) => {
  const [, ridge] = region.places;
  if (!ridge) throw new Error('The sample region has too few places');
  // Also when the names are switched off.
  await inMapSettings(page, async () => {
    await page.getByRole('checkbox', { name: text.settings.placeNames }).uncheck();
  });
  await search(page, ridge.name);
  await results(page).click();

  const name = page.locator('.place-name');
  await expect(name).toHaveText(ridge.name);
  await expect
    .poll(async () => {
      const map = await page.locator('.map').boundingBox();
      const { x, y } = await onScreen(page, ridge);
      return map && Math.hypot(x - (map.x + map.width / 2), y - (map.y + map.height / 2));
    })
    .toBeLessThan(5);
});
