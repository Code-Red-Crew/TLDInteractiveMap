import type { Page } from '@playwright/test';
import region from '../src/data/regions/sample-region.json' with { type: 'json' };
import { MarkerGroup } from '../src/enums/MarkerGroup';
import { MarkerType } from '../src/enums/MarkerType';
import { SurvivalMode } from '../src/enums/SurvivalMode';
import { en as text } from '../src/text_resources/en';
import { placementText } from '../src/text_resources/placement';
import { expect, test } from './fixtures';
import { openSidebar } from './sidebar';

const total = region.markers.length;
const markersOnMap = (page: Page) => page.locator('path.leaflet-interactive');
const checkbox = (page: Page, label: string) =>
  page.getByRole('checkbox', { name: new RegExp(`^${label}`) });

test('shows the map image and every marker', async ({ page }) => {
  const image = page.locator('img.leaflet-image-layer');
  await expect(image).toBeVisible();
  await expect(image).toHaveJSProperty('naturalWidth', region.image.width);
  await expect(markersOnMap(page)).toHaveCount(total);
});

test('switches a whole group and a single type off and on', async ({ page }) => {
  await openSidebar(page);
  const group = checkbox(page, text.groups[MarkerGroup.Shelter]);

  await group.uncheck();
  await expect(markersOnMap(page)).toHaveCount(total - 2);
  await group.check();
  await expect(markersOnMap(page)).toHaveCount(total);

  const showTypes = text.sidebar.showTypes(text.groups[MarkerGroup.Shelter]);
  await page.getByRole('button', { name: showTypes }).click();
  await checkbox(page, text.types[MarkerType.Cave]).uncheck();
  await expect(markersOnMap(page)).toHaveCount(total - 1);
  await expect(group).toHaveJSProperty('indeterminate', true);
});

test('filters markers by difficulty', async ({ page }) => {
  await openSidebar(page);
  const mode = page.getByLabel(text.sidebar.mode);

  await mode.selectOption(SurvivalMode.Interloper);
  await expect(markersOnMap(page)).toHaveCount(total - 1);
  await mode.selectOption(SurvivalMode.Pilgrim);
  await expect(markersOnMap(page)).toHaveCount(total);
});

test('opens a popup with the marker details', async ({ page }) => {
  const index = region.markers.findIndex((marker) => marker.id === 'deer-clearing');

  await markersOnMap(page).nth(index).click();
  const popup = page.locator('.leaflet-popup-content');
  await expect(popup).toContainText('Deer clearing');
  await expect(popup).toContainText(text.types[MarkerType.Deer]);
});

test('shows the fan project notices', async ({ page }) => {
  await openSidebar(page);
  for (const notice of [text.app.disclaimer, text.app.trademark]) {
    await page.getByText(notice).scrollIntoViewIfNeeded();
    await expect(page.getByText(notice)).toBeInViewport();
  }
});

test('is built without the developer tools', async ({ page }) => {
  await expect(page.locator('.map-panel')).toHaveCount(0);

  const scripts = await page
    .locator('script[src]')
    .evaluateAll((elements) => elements.map((element) => element.getAttribute('src')));
  expect(scripts.length).toBeGreaterThan(0);
  for (const src of scripts) {
    const code = await (await page.request.get(src ?? '')).text();
    expect(code).not.toContain(placementText.open);
  }
});
