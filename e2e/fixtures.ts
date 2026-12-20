import { test as base, expect } from '@playwright/test';

/** Opens the site before each test, and fails the test if the page reported any error. */
export const test = base.extend<{ openSite: void }>({
  openSite: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });

      await page.goto('./');
      await use();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
