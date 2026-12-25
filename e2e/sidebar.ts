import type { Page } from '@playwright/test';
import type { TextResources } from '../src/text_resources';
import { en } from '../src/text_resources/en';

export const sidebarToggle = (page: Page, text: TextResources = en) =>
  page.getByRole('button', { name: text.sidebar.toggle });

/** Opens the sidebar on phones, where it starts closed. Elsewhere it is always open. */
export async function openSidebar(page: Page, text: TextResources = en) {
  const toggle = sidebarToggle(page, text);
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
