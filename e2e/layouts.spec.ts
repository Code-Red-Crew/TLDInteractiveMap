import type { Page } from '@playwright/test';
import region from './regions/sample-region.json' with { type: 'json' };
import { FloorKind } from '../src/enums/FloorKind';
import { SurvivalMode } from '../src/enums/SurvivalMode';
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { modeTab } from './mapActions';
import { sampleMarker } from './markers';

const hatch = sampleMarker('storm-hatch');
const layouts = (page: Page) =>
  page.getByRole('list', { name: text.interior.layouts }).getByRole('button');
const inside = (page: Page) => page.getByRole('region', { name: text.interior.label(hatch.name) });

test('the card lists the possible insides, and each opens its own plan', async ({ page }) => {
  await page.goto(selectionSearch(region.id, hatch.id));
  await expect(page.getByText(text.interior.layoutsHint)).toBeVisible();
  await expect(layouts(page)).toHaveText([/^Stocked shelter40%, only in /, /^Bare shelter60% in /]);

  for (const [name, plan] of [
    ['Stocked shelter', /basement\.svg/],
    ['Bare shelter', /ground\.svg/],
  ] as const) {
    await layouts(page).filter({ hasText: name }).click();
    await expect(inside(page).getByText(text.interior.isLayout(name))).toBeVisible();
    await expect(inside(page).locator('img.leaflet-image-layer')).toHaveAttribute('src', plan);
    await inside(page).getByRole('button', { name: text.interior.close }).click();
    await expect(inside(page)).toHaveCount(0);
  }
});

test('a difficulty leaves only the insides that it has', async ({ page }) => {
  await page.goto(selectionSearch(region.id, hatch.id));
  await expect(layouts(page)).toHaveCount(2);
  await modeTab(page, SurvivalMode.Stalker).click();
  await expect(layouts(page)).toHaveText(['Bare shelter100%']);
});

test('another floor and a reload keep the same inside', async ({ page }) => {
  await page.goto(
    selectionSearch(region.id, hatch.id, { layoutId: 'sample-cabin', floorId: 'ground' }),
  );
  const loft = inside(page).getByRole('radio', {
    name: new RegExp(`^${text.interior.kinds[FloorKind.Loft]}`),
  });
  // The box itself is invisible: its label is what players press.
  await loft.check({ force: true });
  await page.reload();
  await expect(loft).toBeChecked();
  await expect(inside(page).getByText(text.interior.isLayout('Bare shelter'))).toBeVisible();
});
