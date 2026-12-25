import type { Page } from '@playwright/test';
import cabin from './interiors/sample-cabin.json' with { type: 'json' };
import region from './regions/sample-region.json' with { type: 'json' };
import { Expansion } from '../src/enums/Expansion';
import { FloorKind } from '../src/enums/FloorKind';
import { MarkerGroup } from '../src/enums/MarkerGroup';
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { clickMarker, countInGroup, expectMarkers } from './markers';
import { openSidebar } from './sidebar';

const total = region.markers.length;
const farTerritory = text.expansions[Expansion.FarTerritory];
const expansionSwitch = (page: Page) =>
  page.getByRole('checkbox', { name: new RegExp(`^${text.sidebar.showExpansion(farTerritory)}`) });

test('says that a marker is only there with the expansion', async ({ page }) => {
  await clickMarker(page, 'north-prowler');
  await expect(page.locator('.leaflet-popup-content')).toContainText(
    text.marker.onlyWithExpansion(farTerritory),
  );
});

test('hides what only the expansion has, also from the count, the legend and the search', async ({
  page,
}) => {
  await expectMarkers(page, total);
  await openSidebar(page);
  await expansionSwitch(page).uncheck();
  await expectMarkers(page, total - 1);

  await page.reload();
  await expectMarkers(page, total - 1);
  await openSidebar(page);
  await expect(expansionSwitch(page)).not.toBeChecked();
  const animals = text.sidebar.count(0, countInGroup(MarkerGroup.Wildlife) - 1);
  await expect(
    page.getByRole('checkbox', { name: `${text.groups[MarkerGroup.Wildlife]} ${animals}` }),
  ).toBeVisible();
  const search = page.getByRole('combobox', { name: text.search.label });
  await search.fill('prowler');
  await expect(page.getByRole('option')).toHaveCount(0);

  await search.fill('');
  await expansionSwitch(page).check();
  await expectMarkers(page, total);
  await search.fill('prowler');
  await expect(page.getByRole('option')).toHaveCount(1);
});

test('each expansion has a switch of its own', async ({ page }) => {
  const ironRoad = text.expansions[Expansion.IronRoad];
  await clickMarker(page, 'old-ferry');
  await expect(page.locator('.leaflet-popup-content')).toContainText(
    text.marker.onlyWithExpansion(ironRoad),
  );
  await page.goto(selectionSearch(region.id));
  await openSidebar(page);
  await page
    .getByRole('checkbox', { name: new RegExp(`^${text.sidebar.showExpansion(ironRoad)}`) })
    .uncheck();
  await expectMarkers(page, total - 1);
  await expect(expansionSwitch(page)).toBeChecked();
});

test('hides them inside buildings too', async ({ page }) => {
  await page.goto(selectionSearch(region.id, 'lakeside-cabin', { floorId: 'ground' }));
  const floorCount = page
    .getByRole('radio', { name: new RegExp(`^${text.interior.kinds[FloorKind.Ground]}`) })
    .locator('xpath=..');
  const onFloor = cabin.floors.find(({ id }) => id === 'ground')?.markers.length ?? 0;
  await expect(floorCount).toContainText(String(onFloor));
  await openSidebar(page);
  await expansionSwitch(page).uncheck();
  await expect(floorCount).toContainText(String(onFloor - 1));
});

test('a spot with a special item of the expansion has the plain one without it', async ({
  page,
}) => {
  const card = page.locator('.leaflet-popup-content');
  await page.goto(selectionSearch(region.id, 'old-rifle'));
  await expect(card).toContainText("Guard's rifle");
  await openSidebar(page);
  await expansionSwitch(page).uncheck();
  await expect(card).toContainText('Old rifle');
  await expect(card).not.toContainText("Guard's rifle");
  const search = page.getByRole('combobox', { name: text.search.label });
  await search.fill('guard');
  await expect(page.getByRole('option')).toHaveCount(0);
});
