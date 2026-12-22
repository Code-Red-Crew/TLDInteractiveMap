import type { Page } from '@playwright/test';
import region from './regions/sample-region.json' with { type: 'json' };
import { EditorKind } from '../src/enums/EditorKind';
import { TYPE_GROUPS } from '../src/constants/markers';
import { MarkerType } from '../src/enums/MarkerType';
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { choose, runSelect } from './choose';
import { expect, test } from './fixtures';
import { clickMap } from './mapActions';
import { expectMarkers } from './markers';
import { openSidebar } from './sidebar';

const total = region.markers.length;
const expectOwnMarkers = (page: Page, count: number) => expectMarkers(page, total + count);
const popup = (page: Page) => page.locator('.leaflet-popup-content');
const dialog = (page: Page, kind: EditorKind) =>
  page.getByRole('dialog', { name: text.editor.titles[kind] });
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

/** Clicks a button of the popup, once the map has stopped sliding to bring the popup into view. */
async function clickInPopup(page: Page, button: { name: string; exact?: boolean }) {
  const target = popup(page).getByRole('button', button);
  await expect(target).toBeVisible();
  await expect(page.locator('.leaflet-pan-anim')).toHaveCount(0);
  await target.click();
}

async function addMarker(page: Page, name: string, { note = '', inAllRuns = false } = {}) {
  await button(page, text.editor.add).click();
  await expect(page.getByText(text.editor.pickSpot)).toBeVisible();
  await clickMap(page, 0.3, 0.85);

  const form = dialog(page, EditorKind.NewMarker);
  await form.getByLabel(text.editor.name, { exact: true }).fill(name);
  const { typeOption } = text.editor;
  const container = typeOption(
    text.groups[TYPE_GROUPS[MarkerType.Container]],
    text.types[MarkerType.Container],
  );
  await choose(form.getByRole('combobox'), container);
  await form.getByLabel(text.editor.note).fill(note);
  if (inAllRuns) await form.getByRole('checkbox', { name: text.editor.inAllRuns }).check();
  await form.getByRole('button', { name: text.editor.save }).click();
  await expect(form).toBeHidden();
}

async function startNewRun(page: Page) {
  await openSidebar(page);
  await page.getByRole('button', { name: text.runs.manage }).click();
  const form = page.getByRole('group', { name: text.runs.newRun });
  await form.getByLabel(text.runs.name).fill('Second');
  await choose(form.getByLabel(text.sidebar.mode), text.sidebar.allModes);
  await form.getByRole('button', { name: text.runs.create }).click();
}

test('adds an own marker that is still there after a reload', async ({ page }) => {
  await addMarker(page, 'My rifle', { note: 'Under the bed\nLeft side' });
  await expectOwnMarkers(page, 1);
  await expect(popup(page)).toContainText('My rifle');
  await expect(popup(page)).toContainText('Under the bed\nLeft side', { useInnerText: true });
  await expect(popup(page).getByRole('button', { name: text.marker.copyLink })).toHaveCount(0);

  await page.reload();
  await expect(popup(page)).toContainText('My rifle');
  await expectOwnMarkers(page, 1);
  // Own markers do not count towards the markers of the map.
  await expect(page.getByText(text.found.progress(0, total))).toBeAttached();
});

test('picking a spot can be cancelled, and ignores clicks beside the map', async ({ page }) => {
  await button(page, text.editor.add).click();
  await clickMap(page, 0.5, -0.02);
  await expect(page.getByText(text.editor.pickSpot)).toBeVisible();
  await button(page, text.editor.cancel).click();
  await clickMap(page, 0.3, 0.85);
  await expect(dialog(page, EditorKind.NewMarker)).toBeHidden();
});

test('picking a spot closes the open popup', async ({ page }) => {
  await page.goto(selectionSearch(region.id, 'deer-clearing'));
  await expect(popup(page)).toHaveCount(1);
  await button(page, text.editor.add).click();
  await expect(popup(page)).toHaveCount(0);
});

test('an own marker stays in its run unless it is shown in all runs', async ({ page }) => {
  await addMarker(page, 'My rifle');
  await startNewRun(page);
  await expectOwnMarkers(page, 0);

  await openSidebar(page);
  await choose(runSelect(page), text.runs.firstName);
  await page.reload();
  await clickInPopup(page, { name: text.marker.edit, exact: true });
  const form = dialog(page, EditorKind.OwnMarker);
  await form.getByLabel(text.editor.name, { exact: true }).fill('Shared rifle');
  await form.getByRole('checkbox', { name: text.editor.inAllRuns }).check();
  await form.getByRole('button', { name: text.editor.save }).click();
  await expect(popup(page)).toContainText('Shared rifle');

  await openSidebar(page);
  await choose(runSelect(page), 'Second');
  await expectOwnMarkers(page, 1);
});

test('deletes an own marker after confirmation', async ({ page }) => {
  await addMarker(page, 'My rifle');
  await clickInPopup(page, { name: text.marker.edit, exact: true });
  const remove = dialog(page, EditorKind.OwnMarker).getByRole('button', {
    name: text.editor.delete,
  });

  page.once('dialog', (question) => question.dismiss());
  await remove.click();
  await expectOwnMarkers(page, 1);
  page.once('dialog', (question) => question.accept());
  await remove.click();
  await expectOwnMarkers(page, 0);
  await expect(popup(page)).toHaveCount(0);
});

test('search finds own markers', async ({ page }) => {
  await addMarker(page, 'My rifle');
  await clickInPopup(page, { name: text.marker.close });
  await openSidebar(page);
  await page.getByRole('combobox', { name: text.search.label }).fill('my rifle');
  await page.getByRole('listbox', { name: text.search.label }).getByRole('option').click();
  await expect(popup(page)).toContainText('My rifle');
});

test('a note belongs to one marker in one run', async ({ page }) => {
  const url = selectionSearch(region.id, 'deer-clearing');
  await page.goto(url);
  await clickInPopup(page, { name: text.marker.addNote });
  const form = dialog(page, EditorKind.Note);
  await form.getByLabel(text.editor.noteFor('Deer clearing')).fill('Two deer in the morning');
  await form.getByRole('button', { name: text.editor.save }).click();
  await expect(popup(page)).toContainText(text.marker.note('Two deer in the morning'));

  await page.reload();
  await expect(popup(page)).toContainText('Two deer in the morning');
  await clickInPopup(page, { name: text.marker.editNote });
  await form.getByLabel(text.editor.noteFor('Deer clearing')).fill('');
  await form.getByRole('button', { name: text.editor.save }).click();
  await expect(popup(page).getByRole('button', { name: text.marker.addNote })).toBeVisible();
  await expect(popup(page)).not.toContainText('Two deer');
});

test('a note does not show in another run', async ({ page }) => {
  await page.goto(selectionSearch(region.id, 'deer-clearing'));
  await clickInPopup(page, { name: text.marker.addNote });
  const form = dialog(page, EditorKind.Note);
  await form.getByLabel(text.editor.noteFor('Deer clearing')).fill('Only here');
  await form.getByRole('button', { name: text.editor.save }).click();
  await expect(popup(page)).toContainText('Only here');
  await startNewRun(page);
  await expect(popup(page)).not.toContainText('Only here');
});
