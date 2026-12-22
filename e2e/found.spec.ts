import type { Page } from '@playwright/test';
import { PROGRESS_KEY } from '../src/constants/storage';
import { FOUND_OPACITY } from '../src/constants/markers';
import region from './regions/sample-region.json' with { type: 'json' };
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { expectMarkers, onScreen, opacityAt, sampleMarker } from './markers';
import { inSidebar, openSidebar } from './sidebar';

const total = region.markers.length;

/** Checks how strongly the open marker is drawn, just inside its edge, away from its icon. */
const expectOpacity = (page: Page, opacity: number) =>
  expect(async () => {
    const { x, y } = await onScreen(page, sampleMarker('deer-clearing'));
    expect(await opacityAt(page, { x: x - 11, y })).toBeCloseTo(opacity, 1);
  }).toPass();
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
  await expectOpacity(page, FOUND_OPACITY);

  await page.reload();
  await expect(progress(page, 1)).toBeAttached();
  await page.getByRole('checkbox', { name: text.marker.found, exact: true }).uncheck();
  await expect(progress(page, 0)).toBeAttached();
  await expectOpacity(page, 1);
});

test('hides found markers, except the open one', async ({ page }) => {
  await markFound(page, 'deer-clearing');
  await inSidebar(page, () => page.getByRole('checkbox', { name: text.found.hide }).check());
  await expectMarkers(page, total);
  await button(page, text.marker.close).click();
  await expectMarkers(page, total - 1);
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
  await otherTab.goto(selectionSearch(region.id));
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
  await page.goto(selectionSearch(region.id, 'deer-clearing'));
  // Without storage every visit is a first one.
  await button(page, text.welcome.close).click();
  await page.getByRole('checkbox', { name: text.marker.found, exact: true }).check();
  await expect(progress(page, 1)).toBeAttached();
  await expect(page.getByText(text.found.notSaved)).toBeAttached();
});

for (const damaged of ['not json', '{"version":1,"runs":[]}']) {
  test(`starts empty when the saved data is damaged: ${damaged}`, async ({ page }) => {
    await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
      PROGRESS_KEY,
      damaged,
    ] as const);
    await page.reload();
    await expect(progress(page, 0)).toBeAttached();
    await markFound(page, 'deer-clearing');
    await expect(progress(page, 1)).toBeAttached();
  });
}
