import { ANALYTICS_SCRIPT_URL } from '../src/constants/analytics';
import { LEGAL_PATH } from '../src/constants/url';
import { en as text } from '../src/text_resources/en';
import { legalText } from '../src/text_resources/legal';
import { expect, test } from './fixtures';
import { openSidebar } from './sidebar';

test('the sidebar leads to the legal notice, which leads back to the map', async ({
  page,
  context,
}) => {
  await openSidebar(page);
  const opened = context.waitForEvent('page');
  await page.getByRole('link', { name: text.app.legalNotice }).click();
  const notice = await opened;
  await expect(notice.getByRole('heading', { level: 1 })).toHaveText(legalText.title);
  await notice.getByRole('link', { name: legalText.back }).click();
  await expect(notice.locator('.world-map')).toBeVisible();
});

test('the legal notice counts no visits and fits the screen', async ({ page }) => {
  await page.goto(LEGAL_PATH);
  await expect(page.getByText(legalText.updated)).toBeVisible();
  await expect(page.locator(`script[src="${ANALYTICS_SCRIPT_URL}"]`)).toHaveCount(0);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the legal notice can be read', async ({ page }) => {
    await page.goto(LEGAL_PATH);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(legalText.title);
  });
});
