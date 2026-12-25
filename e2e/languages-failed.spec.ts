import { expect, test } from '@playwright/test';
import { Locale } from '../src/enums/Locale';
import { en } from '../src/text_resources/en';
import { skipWelcome } from './welcome';

// Without the usual fixture: it fails a test for every error that the page reports.
test.use({ locale: 'uk-UA' });

test('is in English when the language cannot be loaded', async ({ page, context }) => {
  await skipWelcome(context);
  await page.route(/\/assets\/uk-.*\.js/, (route) => route.abort());
  await page.goto('./');
  await expect(page.getByRole('heading', { name: en.world.title })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', Locale.English);
});
