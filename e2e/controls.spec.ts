import type { Locator } from '@playwright/test';
import { SurvivalMode } from '../src/enums/SurvivalMode';
import { en as text } from '../src/text_resources/en';
import { choose, openNewRun, runSelect } from './choose';
import { expect, test } from './fixtures';
import { openMapSettings } from './mapSettings';
import { openSidebar } from './sidebar';

/** Rounded, because a browser may place things between two pixels. */
const boxes = (controls: Locator) =>
  controls.evaluateAll((elements) =>
    elements.map((element) => {
      const { width, height, right } = element.getBoundingClientRect();
      return { width: Math.round(width), height: Math.round(height), right: Math.round(right) };
    }),
  );

test('the buttons on the map are the same size and in one column', async ({ page }) => {
  await expect(page.getByRole('button', { name: text.map.northUp })).toBeVisible();
  const [first, ...others] = await boxes(
    page.locator('.map-tools button, .map-rotation button, .leaflet-bar a'),
  );
  // The settings, three that draw, the 3D map, three that turn and two that zoom.
  expect(others).toHaveLength(9);
  expect(first?.width).toBe(first?.height);
  for (const box of others) expect(box).toEqual(first);
});

test('the button for 3D comes right after the settings, and goes back from the same place', async ({
  page,
}) => {
  const second = page.locator('.map-tools:visible').first().getByRole('button').nth(1);
  await expect(second).toHaveAccessibleName(text.terrain.open);
  const [before] = await boxes(second);
  await second.click();
  const back = page.locator('.terrain .map-tools').getByRole('button').nth(1);
  await expect(back).toHaveAccessibleName(text.terrain.close);
  expect(await boxes(back)).toEqual([before]);
});

test('the buttons of a run are the same size', async ({ page }) => {
  await openSidebar(page);
  await page.getByRole('button', { name: text.runs.manage }).click();
  const dialog = page.getByRole('dialog', { name: text.runs.dialogTitle });
  const [edit] = await boxes(dialog.getByText(text.runs.edit, { exact: true }));
  const [remove] = await boxes(dialog.getByText(text.runs.delete, { exact: true }));
  expect(edit).toBeDefined();
  expect(remove?.width).toBe(edit?.width);
  expect(remove?.height).toBe(edit?.height);
});

test('every row of the legend ends at the same edge', async ({ page }) => {
  await openSidebar(page);
  const legend = page.getByRole('group', { name: text.sidebar.markers });
  const [edge] = await boxes(legend);
  const arrows = await boxes(legend.locator('.collapsible-header > button'));
  expect(arrows.length).toBeGreaterThan(0);
  for (const { right } of arrows) expect(right).toBe(edge?.right);
});

test('a list opens in the look of the site, and choosing from it works', async ({ page }) => {
  await openSidebar(page);
  await page.getByRole('button', { name: text.runs.manage }).click();
  const form = await openNewRun(page);
  const mode = form.getByLabel(text.sidebar.mode);
  const [name] = await boxes(form.getByLabel(text.runs.name));
  expect(await boxes(mode)).toEqual([name]);

  await choose(mode, text.modes[SurvivalMode.Stalker]);
  await expect(mode).toHaveText(text.modes[SurvivalMode.Stalker]);
});

test('a list can be used with the keyboard, and Escape closes only the list', async ({ page }) => {
  await openSidebar(page);
  await page.getByRole('button', { name: text.runs.manage }).click();
  const dialog = page.getByRole('dialog', { name: text.runs.dialogTitle });
  await openNewRun(page);
  const mode = dialog.getByLabel(text.sidebar.mode);
  const list = page.getByRole('listbox', { name: text.sidebar.mode });

  await mode.focus();
  await page.keyboard.press('ArrowDown');
  await expect(list).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Escape');
  await expect(list).toHaveCount(0);
  await expect(dialog).toBeVisible();
  await expect(mode).toHaveText(text.sidebar.allModes);

  await page.keyboard.press('Enter');
  await page.keyboard.press(text.modes[SurvivalMode.Voyageur].charAt(0));
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(mode).toHaveText(text.modes[SurvivalMode.Stalker]);
});

test('a click elsewhere closes a list', async ({ page }) => {
  await openSidebar(page);
  await runSelect(page).click();
  const list = page.getByRole('listbox', { name: text.runs.label, exact: true });
  await expect(list).toBeVisible();
  await page.getByText(text.found.hide).click();
  await expect(list).toHaveCount(0);
});

test('checkboxes are the same size and can be ticked with the keyboard', async ({ page }) => {
  await openMapSettings(page);
  const [second] = await boxes(page.getByRole('checkbox', { name: text.settings.paperGrain }));
  await page.keyboard.press('Escape');
  await openSidebar(page);
  const hide = page.getByRole('checkbox', { name: text.found.hide });
  const [first] = await boxes(hide);
  expect(first?.width).toBe(first?.height);
  expect(second?.width).toBe(first?.width);
  await hide.focus();
  await page.keyboard.press('Space');
  await expect(hide).toBeChecked();
});
