import { test as base, expect } from '@playwright/test';
import region from '../src/data/regions/sample-region.json' with { type: 'json' };
import { selectionSearch } from '../src/utils/selection';

/**
 * Opens the site on the sample region before each test, and fails the test if the page reported any error.
 * Tests use the sample region's placeholder markers; the site itself opens the first region by name.
 */
export const test = base.extend<{ openSite: void }>({
  openSite: [
    async ({ page }, use) => {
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
