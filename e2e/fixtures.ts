import { test as base, expect, type Page } from '@playwright/test';
import region from './regions/sample-region.json' with { type: 'json' };
import { selectionSearch } from '../src/utils/selection';
import { skipWelcome } from './welcome';

/** The site starts only once the player's language is there, which can be after the page counts as loaded. */
const siteStarted = (page: Page) =>
  // The development server takes a while the first time.
  expect(page.locator('.page-loading.is-first')).toBeHidden({ timeout: 30_000 });

/**
 * Opens the site on the sample region before each test, and fails the test if the page reported any error.
 * It exists only for the tests, see `vite.config.ts` here; the site itself opens the first region by name.
 */
export const test = base.extend<{ isFirstVisit: boolean; openSite: void }>({
  page: async ({ page }, provide) => {
    const goto = page.goto.bind(page);
    const reload = page.reload.bind(page);
    page.goto = async (url, options) => {
      const response = await goto(url, options);
      if (options?.waitUntil !== 'commit') await siteStarted(page);
      return response;
    };
    page.reload = async (...options) => {
      const response = await reload(...options);
      await siteStarted(page);
      return response;
    };
    await provide(page);
  },
  /** Set it to see the welcome message, which is skipped otherwise. */
  isFirstVisit: [false, { option: true }],
  openSite: [
    async ({ page, context, isFirstVisit }, use) => {
      if (!isFirstVisit) await skipWelcome(context);
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });

      await page.goto(selectionSearch(region.id));
      await use();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
