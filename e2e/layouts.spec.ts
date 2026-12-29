import type { Page } from '@playwright/test';
import region from './regions/sample-region.json' with { type: 'json' };
import { FloorKind } from '../src/enums/FloorKind';
import { SurvivalMode } from '../src/enums/SurvivalMode';
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { mapStandsStill, modeTab } from './mapActions';
import { sampleSave } from './gameSave';
import { sampleMarker } from './markers';
import links from './saveLinks/sample-region.json' with { type: 'json' };
import { inSidebar, unfoldSave } from './sidebar';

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
    const layout = layouts(page).filter({ hasText: name });
    await expect(layout).toBeVisible();
    await mapStandsStill(page);
    await layout.click();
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

test.describe('with a save', () => {
  test.beforeEach(({ page }) => unfoldSave(page));

  const card = (page: Page) => page.locator('.leaflet-popup-content');
  const openSave = async (page: Page, content: Parameters<typeof sampleSave>[0]) => {
    await inSidebar(page, async () => {
      const panel = page.getByRole('group', { name: text.save.title });
      const asked = page.waitForEvent('filechooser');
      await panel.getByRole('button', { name: text.save.open }).click();
      const buffer = sampleSave({ name: 'Long winter', ...content });
      await (await asked).setFiles({ name: 'sandbox1', mimeType: '', buffer });
      await expect(panel).toContainText('Long winter');
    });
    // By link: a save is remembered.
    await page.goto(selectionSearch(region.id, hatch.id));
  };

  test('the card has only the inside of this run, before the player was in the region', async ({
    page,
  }) => {
    await openSave(page, { insides: { 'hatch-1': 'SampleHollow' } });
    await expect(card(page)).toContainText(text.save.layout('Stocked shelter', false));
    await expect(layouts(page)).toHaveCount(0);
    await expect(card(page)).toContainText(text.interior.contents(3, 1));
    await card(page).getByRole('button', { name: text.interior.lookInside }).click();
    await expect(inside(page).locator('img.leaflet-image-layer')).toHaveAttribute(
      'src',
      /basement\.svg/,
    );
    await expect(page.getByText(text.interior.isLayout('Stocked shelter'))).toHaveCount(0);
  });

  test('shows what is left once the player was inside', async ({ page }) => {
    await openSave(page, {
      insides: { 'hatch-1': 'SampleHollow' },
      scene: links.scene,
      doors: { 'hatch-door': 'run-1' },
      // The player took the bedroll.
      buildings: { 'SampleHollow_run-1': {} },
    });
    await expect(card(page)).toContainText(text.save.layout('Stocked shelter', true));
    await expect(card(page)).toContainText(text.interior.contents(2, 1));
  });

  test('an older save, which does not say it, keeps the list', async ({ page }) => {
    await openSave(page, { scene: links.scene });
    await expect(layouts(page)).toHaveCount(2);
  });
});
