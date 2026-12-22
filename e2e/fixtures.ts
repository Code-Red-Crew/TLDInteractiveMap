import { test as base, expect } from '@playwright/test';
import region from './regions/sample-region.json' with { type: 'json' };
import { selectionSearch } from '../src/utils/selection';
import { skipWelcome } from './welcome';

/**
 * Opens the site on the sample region before each test, and fails the test if the page reported any error.
 * It exists only for the tests, see `vite.config.ts` here; the site itself opens the first region by name.
 */
export const test = base.extend<{ isFirstVisit: boolean; openSite: void }>({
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
