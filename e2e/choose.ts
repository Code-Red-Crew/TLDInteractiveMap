import type { Locator, Page } from '@playwright/test';

/** The dropdown with the player's runs, in the sidebar. Also found while that is closed on a phone. */
export const runSelect = (page: Page) => page.locator('.run-select .select-menu');

/** Opens a dropdown and picks the option with this name. */
export async function choose(dropdown: Locator, name: string) {
  await dropdown.click();
  await dropdown.page().getByRole('option', { name, exact: true }).click();
}
