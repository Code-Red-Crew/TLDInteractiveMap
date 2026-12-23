import type { Page } from '@playwright/test';
import region from './regions/sample-region.json' with { type: 'json' };
import { PRESET_TYPES } from '../src/constants/filterPresets';
import { FilterPreset } from '../src/enums/FilterPreset';
import { MarkerGroup } from '../src/enums/MarkerGroup';
import { MarkerType } from '../src/enums/MarkerType';
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { countInGroup, expectMarkers } from './markers';
import { openSidebar } from './sidebar';

const preset = (page: Page, name: FilterPreset) =>
  page
    .getByRole('group', { name: text.sidebar.presets })
    .getByRole('button', { name: text.sidebar.presetNames[name] });
const group = (page: Page, name: MarkerGroup) =>
  page.getByRole('checkbox', { name: new RegExp(`^${text.groups[name]}`) });

test('remembers what the legend hides', async ({ page }) => {
  const certain = region.markers.filter((marker) => !('random' in marker));
  const left = certain.length - countInGroup(MarkerGroup.Wildlife);
  await openSidebar(page);
  await group(page, MarkerGroup.Wildlife).uncheck();
  await page.getByRole('checkbox', { name: new RegExp(`^${text.sidebar.showRandom}`) }).uncheck();
  await page.getByRole('checkbox', { name: text.found.hide }).check();
  await expectMarkers(page, left);

  await page.reload();
  await expectMarkers(page, left);
  await openSidebar(page);
  await expect(group(page, MarkerGroup.Wildlife)).not.toBeChecked();
  await expect(page.getByRole('checkbox', { name: text.found.hide })).toBeChecked();
});

test('a preset shows only its types, and all again when pressed twice', async ({ page }) => {
  const types: readonly string[] = PRESET_TYPES[FilterPreset.Loot];
  const count = region.markers.filter(({ type }) => types.includes(type)).length;
  await openSidebar(page);
  await preset(page, FilterPreset.Loot).click();
  await expectMarkers(page, count);
  await expect(preset(page, FilterPreset.Loot)).toHaveAttribute('aria-pressed', 'true');

  await page.reload();
  await expectMarkers(page, count);
  await openSidebar(page);
  await preset(page, FilterPreset.Loot).click();
  await expectMarkers(page, region.markers.length);
  await expect(preset(page, FilterPreset.Loot)).toHaveAttribute('aria-pressed', 'false');
});

test('what is hidden on the map still shows inside buildings', async ({ page }) => {
  await openSidebar(page);
  await page.getByRole('button', { name: text.sidebar.hideAll }).click();
  await page.goto(selectionSearch(region.id, 'lakeside-cabin', { floorId: 'loft' }));
  await openSidebar(page);
  await expect(group(page, MarkerGroup.Shelter)).toBeChecked();
});

test('a saved type that the site does not know is ignored', async ({ page }) => {
  await page.evaluate((type) => {
    window.localStorage.setItem(
      'tld-interactive-map.settings',
      JSON.stringify({ hiddenTypes: { outdoor: ['not-a-type', type] } }),
    );
  }, MarkerType.Deer);
  await page.reload();
  await expectMarkers(page, region.markers.length - 1);
});
