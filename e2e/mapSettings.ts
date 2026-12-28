import type { Page } from '@playwright/test';
import type { TextResources } from '../src/text_resources';
import { en } from '../src/text_resources/en';

export const mapSettings = (page: Page, text: TextResources = en) =>
  page.getByRole('region', { name: text.settings.title });

const gear = (page: Page, text: TextResources) =>
  // The map behind a 3D map or a building has one too, which cannot be used then.
  page.getByRole('button', { name: text.settings.title, exact: true }).last();

export async function openMapSettings(page: Page, text: TextResources = en) {
  if (!(await mapSettings(page, text).isVisible())) await gear(page, text).click();
}

/** Does something in the settings of the map and closes them again, so that they do not cover the map. */
export async function inMapSettings(page: Page, action: () => Promise<void>) {
  await openMapSettings(page);
  await action();
  await page.keyboard.press('Escape');
}
