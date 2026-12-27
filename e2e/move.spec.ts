import { deflateRawSync } from 'node:zlib';
import type { Page } from '@playwright/test';
import { ALL_MODES } from '../src/constants/modes';
import { MOVED_PREFIX, MOVED_VERSION } from '../src/constants/move';
import { OLD_SITE_URL } from '../src/constants/url';
import { createRun, firstProgress } from '../src/data/progress';
import { Locale } from '../src/enums/Locale';
import { en as text } from '../src/text_resources/en';
import ukrainian from '../src/text_resources/words/uk.json' with { type: 'json' };
import { selectionSearch } from '../src/utils/selection';
import { runSelect } from './choose';
import { expect, test } from './fixtures';
import region from './regions/sample-region.json' with { type: 'json' };
import { openSidebar } from './sidebar';

// The page at the old address, which sends these links, is in the repository code-red-crew.github.io.

const message = (page: Page, title: string = text.move.title) =>
  page.getByRole('dialog', { name: title });
const runs = (page: Page) => page.getByRole('option').filter({ hasNotText: text.explore.name });
const progressWith = (name: string) =>
  firstProgress(createRun(name, ALL_MODES, { [region.id]: ['deer-clearing'] }));

/** Arrives from the old address, which is another site: changing only the hash would not load the page. */
async function arrive(page: Page, data: object | string, path = selectionSearch(region.id)) {
  const code =
    typeof data === 'string'
      ? data
      : deflateRawSync(JSON.stringify({ version: MOVED_VERSION, ...data })).toString('base64url');
  await page.goto('about:blank');
  await page.goto(`./${path}${MOVED_PREFIX}${code}`);
}

async function expectRuns(page: Page, names: string[]) {
  await openSidebar(page);
  await runSelect(page).click();
  await expect(runs(page)).toHaveCount(names.length);
  for (const name of names) await expect(runs(page).filter({ hasText: name })).not.toHaveCount(0);
}

test('runs from the old address are there as they were, on the map that was open', async ({
  page,
}) => {
  await arrive(page, { progress: progressWith('Interloper'), hasSave: true });
  await expect(message(page)).toContainText(text.move.taken);
  await expect(message(page)).toContainText(text.move.saveMissing);
  await expect(page).toHaveURL(new RegExp(`/\\${selectionSearch(region.id)}$`));
  await message(page).getByRole('button', { name: text.editor.close }).click();
  await expect(page.getByText(text.found.progress(1, region.markers.length))).toBeAttached();

  await page.reload();
  await expect(message(page)).toBeHidden();
  await expectRuns(page, ['Interloper']);
});

test('works on the page of a region', async ({ page }) => {
  await arrive(page, { progress: progressWith('Interloper') }, `${region.id}/`);
  await expect(message(page)).toContainText(text.move.taken);
  await expect(message(page)).not.toContainText(text.move.saveMissing);
  await expect(page).toHaveURL(new RegExp(`/\\${selectionSearch(region.id)}$`));
});

test('the settings come along, with the language', async ({ page }) => {
  await arrive(page, {
    progress: progressWith('Interloper'),
    settings: { locale: Locale.Ukrainian },
  });
  await expect(message(page, ukrainian.move.title)).toContainText(ukrainian.move.taken);
});

test('runs that are here already stay, and the player decides about the others', async ({
  page,
}) => {
  await arrive(page, { progress: progressWith('First') });
  await arrive(page, { progress: progressWith('Second') });
  await expect(message(page)).toContainText(text.move.question);
  await message(page).getByRole('button', { name: text.share.decline }).click();
  await expectRuns(page, ['First']);

  await arrive(page, { progress: progressWith('Second') });
  await message(page).getByRole('button', { name: text.move.add }).click();
  await expect(message(page)).toBeHidden();
  await expectRuns(page, ['First', 'Second']);
});

for (const [name, data] of [
  ['cut off', 'abc'],
  ['from another version', { version: 99, progress: progressWith('Lost') }],
  ['with unreadable runs', { progress: { version: 1, runs: [] } }],
] as const) {
  test(`leads back to the old address when the data is ${name}`, async ({ page }) => {
    await arrive(page, data);
    await expect(message(page)).toContainText(text.move.failed);
    await expect(message(page).getByRole('link', { name: text.move.openOld })).toHaveAttribute(
      'href',
      OLD_SITE_URL,
    );
    await expect(page).not.toHaveURL(/#/);
  });
}

test.describe('on the first visit', () => {
  test.use({ isFirstVisit: true });

  test('the welcome message does not come again', async ({ page }) => {
    await arrive(page, { isWelcomeSeen: true });
    await expect(page.locator('img.leaflet-image-layer').first()).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});
