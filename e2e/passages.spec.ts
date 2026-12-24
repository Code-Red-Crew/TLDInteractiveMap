import { expect, test } from './fixtures';
import { clickMarker } from './markers';

test('an open cave shows where its other entrances are', async ({ page }) => {
  const lines = page.locator('path.passage');
  await clickMarker(page, 'deer-clearing');
  await expect(page.locator('.leaflet-popup-content')).toBeVisible();
  await expect(lines).toHaveCount(0);
  await page.keyboard.press('Escape');

  // In the sample, the hillside cave and the east tunnel share a plan.
  await clickMarker(page, 'hillside-cave');
  await expect(lines).toHaveCount(1);
});
