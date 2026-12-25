import type { Page } from '@playwright/test';
import { ALL_MODES } from '../src/constants/modes';
import { OLD_FOUND_MARKERS_KEY, PROGRESS_KEY, UNREADABLE_SUFFIX } from '../src/constants/storage';
import region from './regions/sample-region.json' with { type: 'json' };
import { SurvivalMode } from '../src/enums/SurvivalMode';
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { choose, openNewRun, runSelect } from './choose';
import { expect, test } from './fixtures';
import { modeTab } from './mapActions';
import { openSidebar } from './sidebar';

const total = region.markers.length;
const dialog = (page: Page) => page.getByRole('dialog', { name: text.runs.dialogTitle });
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
  const form = await openNewRun(page);
  await form.getByLabel(text.runs.name).fill(name);
  await choose(form.getByLabel(text.sidebar.mode), mode);
  await form.getByRole('button', { name: text.runs.create }).click();
  await expect(dialog(page)).toBeHidden();
}

async function markFound(page: Page, id: string) {
  await page.goto(selectionSearch(region.id, id));
  await page.getByRole('checkbox', { name: text.marker.found, exact: true }).check();
}

test('each run has its own found markers and difficulty', async ({ page }) => {
  await markFound(page, 'deer-clearing');
  await createRun(page, 'Cold one', text.modes[SurvivalMode.Interloper]);

  // One sample marker does not exist in Interloper.
  await expect(foundCount(page, 0, total - 1)).toBeAttached();
  await expect(modeTab(page, SurvivalMode.Interloper)).toBeChecked();

  await page.reload();
  await openSidebar(page);
  await expect(runSelect(page)).toHaveText('Cold one');
  await choose(runSelect(page), text.runs.firstName);
  await expect(foundCount(page, 1)).toBeAttached();
  await expect(modeTab(page, ALL_MODES)).toBeChecked();
});

test('changing the difficulty changes only the current run', async ({ page }) => {
  await createRun(page, 'Second', text.modes[SurvivalMode.Stalker]);
  await openSidebar(page);
  await modeTab(page, SurvivalMode.Pilgrim).check();
  await choose(runSelect(page), text.runs.firstName);
  await expect(modeTab(page, ALL_MODES)).toBeChecked();
  await choose(runSelect(page), 'Second');
  await expect(modeTab(page, SurvivalMode.Pilgrim)).toBeChecked();
});

/** The card of a run in the dialog. */
const card = (page: Page, name: string) =>
  dialog(page).getByRole('listitem').filter({ hasText: name });

test('a run is edited on its card, and only changes when it is saved', async ({ page }) => {
  const edit = (name: string) =>
    dialog(page)
      .getByRole('button', { name: text.runs.editNamed(name) })
      .click();
  const name = dialog(page).getByLabel(text.runs.name);
  const save = dialog(page).getByRole('button', { name: text.runs.save, exact: true });
  await openRuns(page);
  await edit(text.runs.firstName);
  await name.fill('Autumn');
  await dialog(page).getByRole('button', { name: text.runs.cancel, exact: true }).click();
  await expect(card(page, text.runs.firstName)).toBeVisible();

  await edit(text.runs.firstName);
  await name.fill('  ');
  await expect(save).toBeDisabled();
  await name.fill('Winter');
  await choose(dialog(page).getByLabel(text.sidebar.mode), text.modes[SurvivalMode.Interloper]);
  await save.click();
  await expect(card(page, 'Winter')).toContainText(text.modes[SurvivalMode.Interloper]);
  await page.keyboard.press('Escape');
  await expect(runSelect(page)).toHaveText('Winter');
  await expect(modeTab(page, SurvivalMode.Interloper)).toBeChecked();
});

test('shows which run is open, and opens another one', async ({ page }) => {
  await createRun(page, 'Second', text.sidebar.allModes);
  await openRuns(page);
  await expect(card(page, 'Second')).toContainText(text.runs.current);
  await expect(card(page, text.runs.firstName)).not.toContainText(text.runs.current);
  await dialog(page)
    .getByRole('button', { name: text.runs.openNamed(text.runs.firstName) })
    .click();
  await expect(dialog(page)).toBeHidden();
  await expect(runSelect(page)).toHaveText(text.runs.firstName);
});

test('the map can be explored apart from the runs', async ({ page }) => {
  await markFound(page, 'deer-clearing');
  await openSidebar(page);
  await modeTab(page, SurvivalMode.Interloper).check();
  await choose(runSelect(page), text.explore.name);
  await expect(foundCount(page, 0)).toBeAttached();
  await expect(modeTab(page, ALL_MODES)).toBeChecked();

  // It is not one of the runs to edit or delete, and there is only one.
  await openRuns(page);
  await expect(card(page, text.explore.name)).toContainText(text.runs.current);
  await expect(card(page, text.explore.name).getByRole('button')).toHaveCount(0);
  await expect(dialog(page).getByRole('listitem')).toHaveCount(2);
  await dialog(page)
    .getByRole('button', { name: text.runs.openNamed(text.runs.firstName) })
    .click();
  await expect(modeTab(page, SurvivalMode.Interloper)).toBeChecked();
  await expect(foundCount(page, 1, total - 1)).toBeAttached();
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

test('deletes a run after a question, and starts afresh after the last one', async ({ page }) => {
  const askToDelete = (name: string) =>
    dialog(page)
      .getByRole('button', { name: text.runs.deleteNamed(name) })
      .click();
  const answer = (name: string) => dialog(page).getByRole('button', { name, exact: true }).click();
  await markFound(page, 'deer-clearing');
  await createRun(page, 'Second', text.sidebar.allModes);
  await openRuns(page);
  await askToDelete('Second');
  await answer(text.runs.keep);
  await expect(card(page, 'Second')).toBeVisible();
  await askToDelete('Second');
  await answer(text.runs.confirm);
  await expect(card(page, 'Second')).toHaveCount(0);

  await askToDelete(text.runs.firstName);
  await answer(text.runs.confirm);
  await expect(card(page, text.runs.firstName)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(foundCount(page, 0)).toBeAttached();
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
    await expect(runSelect(page)).toHaveText(text.runs.firstName);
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
