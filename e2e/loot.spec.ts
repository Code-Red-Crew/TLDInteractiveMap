import type { Page } from '@playwright/test';
import region from './regions/sample-region.json' with { type: 'json' };
import { POPUP_PAN_PADDING_TOP_LEFT } from '../src/constants/map';
import { Expansion } from '../src/enums/Expansion';
import { SurvivalMode } from '../src/enums/SurvivalMode';
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { modeTab } from './mapActions';

const loot = (page: Page) => page.getByRole('region', { name: text.loot.title });

test('a container shows what it can hold, for the chosen difficulty', async ({ page }) => {
  await modeTab(page, SurvivalMode.Stalker).check();
  await page.goto(selectionSearch(region.id, 'dropped-backpack'));
  await expect(loot(page).getByRole('listitem')).toHaveText([
    /^Sample matches30%$/,
    /^Sample cloth12%$/,
    /^Sample tea<1%$/,
  ]);
  await expect(loot(page)).toContainText(text.loot.empty('25%'));
});

test('items that a difficulty does not have are left out', async ({ page }) => {
  await modeTab(page, SurvivalMode.Interloper).check();
  await page.goto(selectionSearch(region.id, 'dropped-backpack'));
  await expect(loot(page)).toContainText('Sample cloth');
  await expect(loot(page)).not.toContainText('Sample matches');
});

test('without a difficulty the chances are ranges', async ({ page }) => {
  await page.goto(selectionSearch(region.id, 'dropped-backpack'));
  await expect(loot(page)).toContainText(text.loot.percent(0, 40));
  await expect(loot(page)).toContainText(text.loot.chooseMode);
  await expect(loot(page)).toContainText(text.loot.hint(undefined));
});

test('says when the chances count the items of the expansion', async ({ page }) => {
  await page.goto(selectionSearch(region.id, 'supply-crate'));
  await expect(loot(page)).toContainText(text.loot.hint(text.expansions[Expansion.FarTerritory]));
});

test('a container inside a building shows it too', async ({ page }) => {
  await page.goto(
    selectionSearch(region.id, 'lakeside-cabin', { floorId: 'ground', itemId: 'pantry' }),
  );
  await expect(loot(page)).toContainText('Sample cloth');
});

test('the whole card of a container fits below the search and the difficulties', async ({
  page,
}) => {
  await page.goto(selectionSearch(region.id, 'supply-crate'));
  await expect(loot(page)).toBeVisible();
  const card = page.locator('.leaflet-popup-content-wrapper');
  await expect
    .poll(async () => (await card.boundingBox())?.y)
    .toBeGreaterThanOrEqual(POPUP_PAN_PADDING_TOP_LEFT.y - 5);
  await expect(card).toBeInViewport({ ratio: 1 });
});

test('other markers have no loot', async ({ page }) => {
  await page.goto(selectionSearch(region.id, 'deer-clearing'));
  await expect(page.locator('.marker-details')).toBeVisible();
  await expect(loot(page)).toHaveCount(0);
});
