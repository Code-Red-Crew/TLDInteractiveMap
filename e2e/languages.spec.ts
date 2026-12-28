import type { Page } from '@playwright/test';
import region from './regions/sample-region.json' with { type: 'json' };
import ukrainianWords from '../src/text_resources/words/uk.json' with { type: 'json' };
import ukrainianNames from '../src/data/names/uk.json' with { type: 'json' };
import { Locale } from '../src/enums/Locale';
import { en } from '../src/text_resources/en';
import { createTexts } from '../src/text_resources/createTexts';
import { languageNames } from '../src/text_resources/languageNames';
import { selectionSearch } from '../src/utils/selection';
import { choose } from './choose';
import { expect, test } from './fixtures';
import { openMapSettings } from './mapSettings';
import { openSidebar } from './sidebar';

const uk = createTexts(Locale.Ukrainian, ukrainianWords);
const lake = 'Mystery Lake';
const html = (page: Page) => page.locator('html');
const select = (page: Page, label: string) =>
  page.getByRole('combobox', { name: label, exact: true });

test.describe('for a player whose browser is in Ukrainian', () => {
  test.use({ locale: 'uk-UA' });

  test('is in Ukrainian from the start', async ({ page }) => {
    await expect(html(page)).toHaveAttribute('lang', Locale.Ukrainian);
    await openSidebar(page, uk);
    await expect(page.getByRole('heading', { name: uk.save.title })).toBeVisible();
    await expect(page).toHaveTitle(uk.pages.region(region.name, region.markers.length).title);
  });

  test('names the regions and finds places as the game does', async ({ page }) => {
    await openSidebar(page, uk);
    const field = page.getByRole('combobox', { name: uk.search.label });
    await field.fill(ukrainianNames[lake]);
    const results = page.getByRole('listbox', { name: uk.search.label }).getByRole('option');
    await expect(results.first()).toContainText(ukrainianNames[lake]);
  });

  test('keeps the language that the player chooses', async ({ page }) => {
    await openMapSettings(page, uk);
    await choose(select(page, uk.settings.language), languageNames[Locale.English]);
    await expect(html(page)).toHaveAttribute('lang', Locale.English);
    await page.reload();
    await expect(html(page)).toHaveAttribute('lang', Locale.English);
  });
});

test('changes to another language and stays on the same map', async ({ page }) => {
  await openMapSettings(page);
  await choose(select(page, en.settings.language), languageNames[Locale.Ukrainian]);
  await expect(html(page)).toHaveAttribute('lang', Locale.Ukrainian);
  expect(new URL(page.url()).search).toBe(selectionSearch(region.id));
});

test('can be changed on the world map', async ({ page }) => {
  await page.goto('./');
  await choose(select(page, en.settings.language), languageNames[Locale.Ukrainian]);
  await expect(page.getByRole('heading', { name: uk.world.title })).toBeVisible();
});

for (const locale of Object.values(Locale)) {
  test.describe(`for a browser in ${languageNames[locale]}`, () => {
    test.use({ locale });

    test('opens the world map without errors', async ({ page }) => {
      await page.goto('./');
      await expect(html(page)).toHaveAttribute('lang', locale);
      await expect(page.getByRole('combobox')).toHaveText(languageNames[locale]);
    });
  });
}
