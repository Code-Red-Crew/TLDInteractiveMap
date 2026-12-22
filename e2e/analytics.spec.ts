import { ANALYTICS_SCRIPT_URL } from '../src/constants/analytics';
import { en as text } from '../src/text_resources/en';
import { expect, test } from './fixtures';
import { openSidebar } from './sidebar';

test('says that visits are counted', async ({ page }) => {
  await openSidebar(page);
  await page.getByText(text.app.analytics).scrollIntoViewIfNeeded();
  await expect(page.getByText(text.app.analytics)).toBeInViewport();
});

test('counts nothing outside the live site', async ({ page }) => {
  await expect(page.locator(`script[src="${ANALYTICS_SCRIPT_URL}"]`)).toHaveCount(0);
});
