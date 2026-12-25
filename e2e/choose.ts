import type { Locator, Page } from '@playwright/test';
import { en as text } from '../src/text_resources/en';

/** The dropdown with the player's runs, in the sidebar. Also found while that is closed on a phone. */
export const runSelect = (page: Page) => page.locator('.run-select .select-menu');

/** Opens the form for a new run, in the dialog of the runs. */
export async function openNewRun(page: Page): Promise<Locator> {
  const { runs } = text;
  const dialog = page.getByRole('dialog', { name: runs.dialogTitle });
  await dialog.getByRole('button', { name: runs.newRun, exact: true }).click();
  return dialog.getByRole('group', { name: runs.newRun });
}

/** Opens a dropdown and picks the option with this name. */
export async function choose(dropdown: Locator, name: string) {
  await dropdown.click();
  await dropdown.page().getByRole('option', { name, exact: true }).click();
}
