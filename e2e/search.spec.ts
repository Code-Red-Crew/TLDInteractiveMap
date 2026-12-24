import type { Page } from '@playwright/test';
import region from './regions/sample-region.json' with { type: 'json' };
import { LoadState } from '../src/enums/LoadState';
import { MarkerGroup } from '../src/enums/MarkerGroup';
import { MarkerType } from '../src/enums/MarkerType';
import { en as text } from '../src/text_resources/en';
import { expect, test } from './fixtures';
import { countInGroup, expectMarkers } from './markers';
import { openSidebar } from './sidebar';

const field = (page: Page) => page.getByRole('combobox', { name: text.search.label });
const popup = (page: Page) => page.locator('.leaflet-popup-content');

// The options of the region and difficulty lists have the same role, so look inside the results.
const listed = (page: Page) =>
  page.getByRole('listbox', { name: text.search.label }).getByRole('option');

test.beforeEach(async ({ page }) => {
  await openSidebar(page);
});

test('finds a marker by name and opens it', async ({ page }) => {
  await field(page).fill('DEER HOLLOW');
  await expect(listed(page)).toHaveCount(1);
  await expect(listed(page)).toContainText(region.name);
  await listed(page).click();

  await expect(popup(page)).toContainText('Deer hollow');
  await expect(page).toHaveURL(/marker=deer-clearing/);
  await openSidebar(page);
  await expect(field(page)).toHaveValue('');
  await expect(listed(page)).toHaveCount(0);
});

test('finds text inside a word', async ({ page }) => {
  await field(page).fill('eer holl');
  await expect(listed(page).first()).toContainText('Deer hollow');
});

test('works with the keyboard only', async ({ page }) => {
  await field(page).fill('cabin');
  await expect(listed(page).nth(1)).toBeVisible();
  await expect(listed(page).nth(0)).toHaveAttribute('aria-selected', 'true');
  const second = await listed(page).nth(1).innerText();

  await field(page).press('ArrowDown');
  await expect(listed(page).nth(1)).toHaveAttribute('aria-selected', 'true');
  await field(page).press('Enter');
  await expect(popup(page)).toContainText(second.split('\n')[0] ?? '');
});

test('opens a marker that the filters hide', async ({ page }) => {
  const group = new RegExp(`^${text.groups[MarkerGroup.Wildlife]}`);
  await page.getByRole('checkbox', { name: group }).uncheck();

  await field(page).fill(`${text.types[MarkerType.Deer]} hollow`);
  await expect(listed(page)).toHaveCount(1);
  await field(page).press('Enter');
  await expect(popup(page)).toContainText('Deer hollow');
  await expectMarkers(page, region.markers.length - countInGroup(MarkerGroup.Wildlife) + 1);
});

test('says when nothing is found, and Escape clears the search', async ({ page }) => {
  await field(page).fill('zzz');
  await expect(page.getByText(text.search.empty[LoadState.Ready])).toBeVisible();
  await field(page).press('Escape');
  await expect(field(page)).toHaveValue('');
  await expect(page.getByText(text.search.empty[LoadState.Ready])).toHaveCount(0);
});
