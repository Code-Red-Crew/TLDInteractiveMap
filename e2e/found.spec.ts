import type { Page } from '@playwright/test';
import { FOUND_MARKERS_KEY } from '../src/constants/storage';
import { FOUND_STYLE } from '../src/constants/markers';
import region from '../src/data/regions/sample-region.json' with { type: 'json' };
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { inSidebar, openSidebar } from './sidebar';

const total = region.markers.length;
const markersOnMap = (page: Page) => page.locator('path.leaflet-interactive');
const fadedMarkers = (page: Page) =>
  page.locator(`path.leaflet-interactive[fill-opacity="${FOUND_STYLE.fillOpacity}"]`);
const progress = (page: Page, found: number) => page.getByText(text.found.progress(found, total));
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

async function markFound(page: Page, id: string) {
  await page.goto(selectionSearch(region.id, id));
  await page.getByRole('checkbox', { name: text.marker.found, exact: true }).check();
}

test('marks a marker as found and remembers it', async ({ page }) => {
  await expect(progress(page, 0)).toBeAttached();
  await markFound(page, 'deer-clearing');
  await expect(progress(page, 1)).toBeAttached();
  await expect(fadedMarkers(page)).toHaveCount(1);

  await page.reload();
  await expect(progress(page, 1)).toBeAttached();
  await page.getByRole('checkbox', { name: text.marker.found, exact: true }).uncheck();
  await expect(progress(page, 0)).toBeAttached();
  await expect(fadedMarkers(page)).toHaveCount(0);
});

test('hides found markers, except the open one', async ({ page }) => {
  await markFound(page, 'deer-clearing');
  await inSidebar(page, () => page.getByRole('checkbox', { name: text.found.hide }).check());
  await expect(markersOnMap(page)).toHaveCount(total);
  await button(page, text.marker.close).click();
  await expect(markersOnMap(page)).toHaveCount(total - 1);
});

test('resets only after confirmation', async ({ page }) => {
  await openSidebar(page);
  await expect(button(page, text.found.reset)).toBeDisabled();
  await markFound(page, 'deer-clearing');
  await openSidebar(page);

  page.once('dialog', (dialog) => dialog.dismiss());
  await button(page, text.found.reset).click();
  await expect(progress(page, 1)).toBeAttached();

  page.once('dialog', (dialog) => dialog.accept());
  await button(page, text.found.reset).click();
  await expect(progress(page, 0)).toBeAttached();
});

test('updates other open tabs', async ({ page, context }) => {
  const otherTab = await context.newPage();
  await otherTab.goto('./');
  await expect(progress(otherTab, 0)).toBeAttached();
  await markFound(page, 'deer-clearing');
  await expect(progress(otherTab, 1)).toBeAttached();
});

test('still works, and says so, when the browser blocks saving', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Blocked', 'SecurityError');
      },
    });
  });
  await markFound(page, 'deer-clearing');
  await expect(progress(page, 1)).toBeAttached();
  await expect(page.getByText(text.found.notSaved)).toBeAttached();
});

for (const damaged of ['not json', '["deer-clearing"]']) {
  test(`starts empty when the saved data is damaged: ${damaged}`, async ({ page }) => {
    await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
      FOUND_MARKERS_KEY,
      damaged,
    ] as const);
    await page.reload();
    await expect(progress(page, 0)).toBeAttached();
    await markFound(page, 'deer-clearing');
    await expect(progress(page, 1)).toBeAttached();
  });
}
