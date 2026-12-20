import type { Page } from '@playwright/test';
import { ALL_MODES } from '../src/constants/modes';
import { OLD_FOUND_MARKERS_KEY, PROGRESS_KEY, UNREADABLE_SUFFIX } from '../src/constants/storage';
import region from '../src/data/regions/sample-region.json' with { type: 'json' };
import { SurvivalMode } from '../src/enums/SurvivalMode';
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { openSidebar } from './sidebar';

const total = region.markers.length;
const dialog = (page: Page) => page.getByRole('dialog', { name: text.runs.dialogTitle });
const runSelect = (page: Page) => page.locator('.run-select select');
const foundCount = (page: Page, found: number, of = total) =>
  page.getByText(text.found.progress(found, of));
const stored = (page: Page, key: string) => page.evaluate((k) => localStorage.getItem(k), key);

async function openRuns(page: Page) {
  await openSidebar(page);
  await page.getByRole('button', { name: text.runs.manage }).click();
  await expect(dialog(page)).toBeVisible();
}

async function createRun(page: Page, name: string, mode: string) {
  await openRuns(page);
  const form = dialog(page).getByRole('group', { name: text.runs.newRun });
  await form.getByLabel(text.runs.name).fill(name);
  await form.getByLabel(text.sidebar.mode).selectOption(mode);
  await form.getByRole('button', { name: text.runs.create }).click();
  await expect(dialog(page)).toBeHidden();
}

async function markFound(page: Page, id: string) {
  await page.goto(selectionSearch(region.id, id));
  await page.getByRole('checkbox', { name: text.marker.found, exact: true }).check();
}

test('each run has its own found markers and difficulty', async ({ page }) => {
  await markFound(page, 'deer-clearing');
  await createRun(page, 'Cold one', SurvivalMode.Interloper);

  // One sample marker does not exist in Interloper.
  await expect(foundCount(page, 0, total - 1)).toBeAttached();
  await expect(page.getByLabel(text.sidebar.mode)).toHaveValue(SurvivalMode.Interloper);

  await page.reload();
  await openSidebar(page);
  await expect(runSelect(page).locator('option:checked')).toHaveText('Cold one');
  await runSelect(page).selectOption({ label: text.runs.firstName });
  await expect(foundCount(page, 1)).toBeAttached();
  await expect(page.getByLabel(text.sidebar.mode)).toHaveValue(ALL_MODES);
});

test('changing the difficulty changes only the current run', async ({ page }) => {
  await createRun(page, 'Second', SurvivalMode.Stalker);
  await openSidebar(page);
  await page.getByLabel(text.sidebar.mode).selectOption(SurvivalMode.Pilgrim);
  await runSelect(page).selectOption({ label: text.runs.firstName });
  await expect(page.getByLabel(text.sidebar.mode)).toHaveValue(ALL_MODES);
  await runSelect(page).selectOption({ label: 'Second' });
  await expect(page.getByLabel(text.sidebar.mode)).toHaveValue(SurvivalMode.Pilgrim);
});

test('renames a run, but never to an empty name', async ({ page }) => {
  await openRuns(page);
  const name = dialog(page).getByRole('listitem').getByLabel(text.runs.name);
  await name.fill('Winter');
  await name.fill('  ');
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  await expect(runSelect(page).locator('option:checked')).toHaveText('Winter');
});

test('a late report about a closed dialog does not close an open one', async ({ page }) => {
  await openRuns(page);
  // The browser sends this event shortly after a dialog closes. The next may be open by then.
  await dialog(page).dispatchEvent('close');
  await page.waitForTimeout(200);
  await expect(dialog(page)).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  // Opens again, so closing with Escape was noticed.
  await openRuns(page);
});

test('deletes a run after confirmation, but not the last one', async ({ page }) => {
  await openRuns(page);
  const deleteRun = (name: string) =>
    dialog(page).getByRole('button', { name: text.runs.deleteNamed(name) });
  await expect(deleteRun(text.runs.firstName)).toBeDisabled();
  await page.keyboard.press('Escape');
  await createRun(page, 'Second', ALL_MODES);
  await openRuns(page);

  page.once('dialog', (question) => question.dismiss());
  await deleteRun('Second').click();
  await expect(dialog(page).getByRole('listitem')).toHaveCount(2);

  page.once('dialog', (question) => question.accept());
  await deleteRun('Second').click();
  await expect(dialog(page).getByRole('listitem')).toHaveCount(1);
  await expect(deleteRun(text.runs.firstName)).toBeDisabled();
});

test.describe('progress saved before there were runs', () => {
  const oldData = JSON.stringify({ [region.id]: ['deer-clearing', 'fallen-timber'] });

  test('moves to the first run', async ({ page }) => {
    await page.evaluate(
      ([key, value]) => {
        localStorage.clear();
        localStorage.setItem(key, value);
      },
      [OLD_FOUND_MARKERS_KEY, oldData] as const,
    );
    await page.reload();
    await expect(foundCount(page, 2)).toBeAttached();
    await expect(runSelect(page).locator('option:checked')).toHaveText(text.runs.firstName);
    expect(await stored(page, OLD_FOUND_MARKERS_KEY)).toBeNull();

    await page.reload();
    await expect(foundCount(page, 2)).toBeAttached();
  });

  test('is kept when the new data cannot be saved', async ({ page }) => {
    await page.evaluate(
      ([key, value]) => {
        localStorage.clear();
        localStorage.setItem(key, value);
      },
      [OLD_FOUND_MARKERS_KEY, oldData] as const,
    );
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('Full', 'QuotaExceededError');
      };
    });
    await page.reload();
    await expect(foundCount(page, 2)).toBeAttached();
    expect(await stored(page, OLD_FOUND_MARKERS_KEY)).toBe(oldData);
  });
});

test('keeps a copy of saved data that it cannot read', async ({ page }) => {
  const newer = '{"version":99}';
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [
    PROGRESS_KEY,
    newer,
  ] as const);
  await page.reload();
  await markFound(page, 'deer-clearing');
  await expect(foundCount(page, 1)).toBeAttached();
  expect(await stored(page, PROGRESS_KEY + UNREADABLE_SUFFIX)).toBe(newer);
});
