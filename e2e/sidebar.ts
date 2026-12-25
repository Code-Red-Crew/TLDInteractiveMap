import type { Page } from '@playwright/test';
import { en as text } from '../src/text_resources/en';

export const sidebarToggle = (page: Page) =>
  page.getByRole('button', { name: text.sidebar.toggle });

/** Opens the sidebar on phones, where it starts closed. Elsewhere it is always open. */
export async function openSidebar(page: Page) {
  const toggle = sidebarToggle(page);
  if ((await toggle.isVisible()) && (await toggle.getAttribute('aria-expanded')) === 'false') {
    await toggle.click();
    // It slides in from below, and a click on something that still moves can miss it.
    await page
      .locator('.sidebar')
      .evaluate((panel) => Promise.all(panel.getAnimations().map(({ finished }) => finished)));
  }
}

/** Does something in the sidebar and closes it again, so that it does not cover the map. */
export async function inSidebar(page: Page, action: () => Promise<void>) {
  await openSidebar(page);
  await action();
  const toggle = sidebarToggle(page);
  if ((await toggle.isVisible()) && (await toggle.getAttribute('aria-expanded')) === 'true') {
    await toggle.click();
  }
}
