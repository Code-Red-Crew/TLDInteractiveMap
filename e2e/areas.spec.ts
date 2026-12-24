import type { Page } from '@playwright/test';
import { DRAWING_COLOR_VALUES } from '../src/constants/drawings';
import { DrawingColor } from '../src/enums/DrawingColor';
import { EditorKind } from '../src/enums/EditorKind';
import { en as text } from '../src/text_resources/en';
import { choose } from './choose';
import { expect, test } from './fixtures';
import { clickMap } from './mapActions';
import { clickMarker } from './markers';
import { openSidebar } from './sidebar';

const areas = (page: Page) => page.locator('path.area');
const dialog = (page: Page, kind: EditorKind) =>
  page.getByRole('dialog', { name: text.editor.titles[kind] });
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

/** Marks an area at the bottom left, where the map has no markers. */
async function markArea(page: Page, name: string) {
  await button(page, text.areas.draw).click();
  await expect(page.getByText(text.areas.centerHint)).toBeVisible();
  await clickMap(page, 0.3, 0.88);
  await expect(page.getByText(text.areas.edgeHint)).toBeVisible();
  await clickMap(page, 0.45, 0.88);

  const form = dialog(page, EditorKind.NewArea);
  await form.getByLabel(text.editor.name, { exact: true }).fill(name);
  await form.getByRole('button', { name: text.editor.save }).click();
  await expect(form).toBeHidden();
}

test('marks an area that is still there after a reload', async ({ page }) => {
  await markArea(page, 'Bears');
  await page.reload();
  await expect(areas(page)).toHaveCount(1);

  const area = await areas(page).boundingBox();
  const image = await page.locator('img.leaflet-image-layer').boundingBox();
  if (!area || !image) throw new Error('The area or map is not visible');
  // The edge was set at 15 % of the width from the middle.
  expect(Math.abs(area.width / image.width - 0.3)).toBeLessThan(0.03);
});

test('a second tap on the same spot does not finish the area', async ({ page }) => {
  await button(page, text.areas.draw).click();
  await clickMap(page, 0.3, 0.88);
  // Long enough apart not to count as a double click.
  await page.waitForTimeout(600);
  await clickMap(page, 0.3, 0.88);
  await expect(page.getByText(text.areas.edgeHint)).toBeVisible();
  await button(page, text.editor.cancel).click();
  await expect(areas(page)).toHaveCount(0);
});

test('a tap inside an area opens it', async ({ page }) => {
  await markArea(page, 'Bears');
  await clickMap(page, 0.33, 0.86);
  const form = dialog(page, EditorKind.Area);
  await expect(form.getByLabel(text.editor.name, { exact: true })).toHaveValue('Bears');
  await choose(form.getByRole('combobox'), text.drawings.colors[DrawingColor.Purple]);
  await form.getByRole('button', { name: text.editor.save }).click();
  await expect(areas(page)).toHaveAttribute('stroke', DRAWING_COLOR_VALUES[DrawingColor.Purple]);
});

test('areas can be hidden and deleted from the sidebar', async ({ page }) => {
  await markArea(page, 'Bears');
  await openSidebar(page);
  const show = page.getByRole('checkbox', { name: text.areas.show });
  await show.uncheck();
  await expect(areas(page)).toHaveCount(0);
  await show.check();

  await button(page, text.drawings.editNamed('Bears')).click();
  page.once('dialog', (question) => question.accept());
  await dialog(page, EditorKind.Area).getByRole('button', { name: text.editor.delete }).click();
  await expect(areas(page)).toHaveCount(0);
});

test('a tap on the edge also opens the area', async ({ page }) => {
  await markArea(page, 'Bears');
  // Its right edge: the button to the world map can be over the left one.
  await clickMap(page, 0.45, 0.88);
  await expect(dialog(page, EditorKind.Area)).toBeVisible();
});

test('a marker inside an area still opens its own popup', async ({ page }) => {
  await button(page, text.areas.draw).click();
  // Around the hillside cave, which no other marker overlaps.
  await clickMap(page, 0.18, 0.31);
  await clickMap(page, 0.3, 0.31);
  const form = dialog(page, EditorKind.NewArea);
  await form.getByLabel(text.editor.name, { exact: true }).fill('Lake');
  await form.getByRole('button', { name: text.editor.save }).click();

  await clickMarker(page, 'hillside-cave');
  await expect(page.locator('.leaflet-popup-content')).toContainText('Hillside cave');
  await expect(dialog(page, EditorKind.Area)).toBeHidden();
});
