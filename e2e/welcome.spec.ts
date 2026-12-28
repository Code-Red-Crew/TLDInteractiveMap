import type { Page } from '@playwright/test';
import { en as text } from '../src/text_resources/en';
import { expect, test } from './fixtures';
import { clickMarker, sampleMarker } from './markers';

test.use({ isFirstVisit: true });

const welcome = (page: Page) => page.getByRole('dialog', { name: text.welcome.title });

test('says on the first visit that the site is in progress, and only then', async ({ page }) => {
  await expect(welcome(page)).toContainText(text.welcome.message);
  await expect(welcome(page)).toContainText(text.welcome.broken);
  await expect(welcome(page)).toContainText(text.app.ownership);
  await expect(welcome(page)).toContainText(text.app.dataUse);
  await expect(welcome(page)).toBeInViewport({ ratio: 1 });
  await welcome(page).getByRole('button', { name: text.welcome.close }).click();
  await expect(welcome(page)).toBeHidden();
  await clickMarker(page, 'deer-clearing');
  await expect(page.locator('.leaflet-popup-content')).toContainText(
    sampleMarker('deer-clearing').name,
  );

  await page.reload();
  await expect(page.locator('.map')).toBeVisible();
  await expect(welcome(page)).toBeHidden();
});

test('is shown once more to players who closed it before its text changed', async ({
  page,
  context,
}) => {
  await context.addInitScript(() =>
    localStorage.setItem('tld-interactive-map.welcome-seen', 'true'),
  );
  await page.reload();
  await expect(welcome(page)).toBeVisible();
});

test('Escape closes the message for good as well', async ({ page }) => {
  await expect(welcome(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(welcome(page)).toBeHidden();
  // The content is removed once the closing is saved, a moment after the dialog hides.
  await expect(page.getByText(text.welcome.message)).toHaveCount(0);

  await page.reload();
  await expect(page.locator('.map')).toBeVisible();
  await expect(welcome(page)).toBeHidden();
});
