import type { Page } from '@playwright/test';
import cabin from './interiors/sample-cabin.json' with { type: 'json' };
import region from './regions/sample-region.json' with { type: 'json' };
import { FEEDBACK_FORM_URL, FEEDBACK_PLACE_FIELD } from '../src/constants/feedback';
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { sampleMarker } from './markers';
import { openSidebar } from './sidebar';

const { feedback } = text;
const dialog = (page: Page) => page.getByRole('dialog', { name: feedback.title });
const formLink = (page: Page) => dialog(page).getByRole('link', { name: feedback.openForm });
const report = (page: Page) => page.getByRole('button', { name: feedback.report });

async function openFromSidebar(page: Page) {
  await openSidebar(page);
  await page.getByRole('button', { name: feedback.open }).click();
}

/** Checks the place that the form gets, without opening the form itself. */
async function expectPlace(page: Page, names: string[], search: string) {
  await expect(dialog(page).getByText(feedback.place(names))).toBeVisible();
  const link = new URL((await formLink(page).getAttribute('href')) ?? '');
  expect(link.origin + link.pathname).toBe(FEEDBACK_FORM_URL);
  const site = new URL(page.url());
  expect(link.searchParams.get(FEEDBACK_PLACE_FIELD)).toBe(
    `${names.join(', ')}: ${site.origin}${site.pathname}${search}`,
  );
}

test('the sidebar leads to the form, which opens in a new tab', async ({ page }) => {
  await openFromSidebar(page);
  await expectPlace(page, [region.name], selectionSearch(region.id));
  await expect(formLink(page)).toBeInViewport({ ratio: 1 });
  await expect(formLink(page)).toHaveAttribute('target', '_blank');
  await dialog(page).getByRole('button', { name: text.editor.close }).click();
  await expect(dialog(page)).toBeHidden();
});

test('a marker can be reported from its card', async ({ page }) => {
  const marker = sampleMarker('deer-clearing');
  const search = selectionSearch(region.id, marker.id);
  await page.goto(search);
  await report(page).click();
  await expectPlace(page, [marker.name, region.name], search);
});

test('a marker inside a building can be reported from its card', async ({ page }) => {
  const building = sampleMarker('lakeside-cabin');
  const floor = cabin.floors.find(({ id }) => id === 'loft');
  const item = floor?.markers[0];
  if (!floor || !item) throw new Error('The sample cabin has no marker in the loft');
  const search = selectionSearch(region.id, building.id, { floorId: floor.id, itemId: item.id });
  await page.goto(search);
  await report(page).click();
  await expectPlace(page, [item.name, building.name, region.name], search);
});

test('offline, it says that sending needs internet, until the connection is back', async ({
  page,
  context,
}) => {
  await openFromSidebar(page);
  await context.setOffline(true);
  await expect(dialog(page).getByText(feedback.offline)).toBeVisible();
  await expect(formLink(page)).toHaveCount(0);
  await context.setOffline(false);
  await expect(formLink(page)).toBeVisible();
});
