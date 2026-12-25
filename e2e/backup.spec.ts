import { readFile } from 'node:fs/promises';
import type { Page } from '@playwright/test';
import { MAX_IMPORT_BYTES } from '../src/constants/runs';
import region from './regions/sample-region.json' with { type: 'json' };
import { ImportProblem } from '../src/enums/ImportProblem';
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { runSelect } from './choose';
import { expect, test } from './fixtures';
import { openSidebar } from './sidebar';

const dialog = (page: Page) => page.getByRole('dialog', { name: text.backup.title });
/** The player's own ones, without the one for exploring. */
const runs = (page: Page) => page.getByRole('option').filter({ hasNotText: text.explore.name });

async function openBackup(page: Page) {
  await openSidebar(page);
  await page.getByRole('button', { name: text.nav.backup, exact: true }).click();
}

async function importFile(page: Page, content: string | Buffer) {
  const asked = page.waitForEvent('filechooser');
  await dialog(page).getByRole('button', { name: text.backup.import }).click();
  const buffer = Buffer.from(content);
  await (await asked).setFiles({ name: 'runs.json', mimeType: 'application/json', buffer });
}

test('exported runs can be imported after the browser data is gone', async ({ page }) => {
  await page.goto(selectionSearch(region.id, 'deer-clearing'));
  await page.getByRole('checkbox', { name: text.marker.found, exact: true }).check();
  await openBackup(page);

  const started = page.waitForEvent('download');
  await dialog(page).getByRole('button', { name: text.backup.export }).click();
  const download = await started;
  expect(download.suggestedFilename()).toMatch(/^tld-map-runs-\d{4}-\d\d-\d\d\.json$/);
  const file = await readFile(await download.path());

  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await openSidebar(page);
  await runSelect(page).click();
  await expect(runs(page)).toHaveCount(1);
  await page.keyboard.press('Escape');
  await openBackup(page);
  await importFile(page, file);
  await expect(dialog(page).getByRole('status')).toHaveText(text.backup.imported(1));
  await page.keyboard.press('Escape');
  await runSelect(page).click();
  await expect(runs(page)).toHaveCount(2);
  await runs(page)
    .filter({ hasText: `${text.runs.firstName} (2)` })
    .click();
  await page.reload();
  await expect(page.getByText(text.found.progress(1, region.markers.length))).toBeAttached();
});

for (const [problem, content] of [
  [ImportProblem.Damaged, 'not json'],
  [ImportProblem.Newer, '{"version":99}'],
  [ImportProblem.TooLarge, Buffer.alloc(MAX_IMPORT_BYTES + 1, ' ')],
] as const) {
  test(`a file that cannot be used changes nothing: ${problem}`, async ({ page }) => {
    await openBackup(page);
    await importFile(page, content);
    await expect(dialog(page).getByRole('status')).toHaveText(text.backup.problems[problem]);
    await page.keyboard.press('Escape');
    await runSelect(page).click();
    await expect(runs(page)).toHaveCount(1);
  });
}
