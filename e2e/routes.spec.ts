import type { Page } from '@playwright/test';
import { EditorKind } from '../src/enums/EditorKind';
import { DrawingColor } from '../src/enums/DrawingColor';
import { DRAWING_COLOR_VALUES } from '../src/constants/drawings';
import { en as text } from '../src/text_resources/en';
import { choose } from './choose';
import { expect, test } from './fixtures';
import { clickMap } from './mapActions';
import { clickMarker } from './markers';
import { inSidebar, openSidebar } from './sidebar';

const routes = (page: Page) => page.locator('path.route');
const points = (page: Page) => page.locator('path.route-point');
const dialog = (page: Page, kind: EditorKind) =>
  page.getByRole('dialog', { name: text.editor.titles[kind] });
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

/** Draws a route through an empty part of the map. */
async function drawRoute(page: Page, name: string, { inAllRuns = false } = {}) {
  await button(page, text.routes.draw).click();
  await clickMap(page, 0.1, 0.9);
  await clickMap(page, 0.4, 0.9);
  await expect(points(page)).toHaveCount(2);
  await button(page, text.routes.finish).click();

  const form = dialog(page, EditorKind.NewRoute);
  await form.getByLabel(text.editor.name, { exact: true }).fill(name);
  await choose(form.getByRole('combobox'), text.drawings.colors[DrawingColor.Blue]);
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

test('draws a route that is still there after a reload', async ({ page }) => {
  await drawRoute(page, 'To the lake');
  await expect(points(page)).toHaveCount(0);
  await page.reload();
  await expect(routes(page)).toHaveCount(1);
  await expect(routes(page)).toHaveAttribute('stroke', DRAWING_COLOR_VALUES[DrawingColor.Blue]);
});

test('points can be undone, and drawing can be cancelled', async ({ page }) => {
  const steps = () => page.evaluate(() => history.length);
  const stepsBefore = await steps();
  await button(page, text.routes.draw).click();
  await expect(button(page, text.routes.undo)).toBeDisabled();
  await clickMap(page, 0.1, 0.9);
  await expect(button(page, text.routes.finish)).toBeDisabled();
  await clickMap(page, 0.4, 0.9);
  await button(page, text.routes.undo).click();
  await expect(points(page)).toHaveCount(1);
  await expect(page.getByText(text.routes.drawHint(1))).toBeVisible();

  await button(page, text.editor.cancel).click();
  await expect(points(page)).toHaveCount(0);
  await expect(routes(page)).toHaveCount(0);
  await expect(button(page, text.routes.draw)).toBeVisible();
  // Drawing must not fill the browser history.
  expect(await steps()).toBe(stepsBefore);
});

test('a tap on a marker leads the route through it', async ({ page }) => {
  await button(page, text.routes.draw).click();
  await clickMarker(page, 'deer-clearing');
  await expect(points(page)).toHaveCount(1);
  await expect(page.locator('.leaflet-popup-content')).toHaveCount(0);
});

test('a tap on a route opens it, to change or delete it', async ({ page }) => {
  await drawRoute(page, 'To the lake');
  await clickMap(page, 0.25, 0.9);
  const form = dialog(page, EditorKind.Route);
  await expect(form.getByLabel(text.editor.name, { exact: true })).toHaveValue('To the lake');
  await choose(form.getByRole('combobox'), text.drawings.colors[DrawingColor.Green]);
  await form.getByRole('button', { name: text.editor.save }).click();
  await expect(routes(page)).toHaveAttribute('stroke', DRAWING_COLOR_VALUES[DrawingColor.Green]);

  await clickMap(page, 0.25, 0.9);
  page.once('dialog', (question) => question.accept());
  await form.getByRole('button', { name: text.editor.delete }).click();
  await expect(routes(page)).toHaveCount(0);
});

test('a route stays in its run unless it is shown in all runs', async ({ page }) => {
  await drawRoute(page, 'Only here');
  await drawRoute(page, 'Everywhere', { inAllRuns: true });
  await expect(routes(page)).toHaveCount(2);
  await startNewRun(page);
  await expect(routes(page)).toHaveCount(1);
});

test('routes can be hidden, and edited from the sidebar', async ({ page }) => {
  await openSidebar(page);
  const show = page.getByRole('checkbox', { name: text.routes.show });
  await expect(show).toHaveCount(0);
  await inSidebar(page, async () => {});
  await drawRoute(page, 'To the lake');

  await openSidebar(page);
  await show.uncheck();
  await expect(routes(page)).toHaveCount(0);
  await show.check();
  await expect(routes(page)).toHaveCount(1);
  await button(page, text.drawings.editNamed('To the lake')).click();
  await expect(dialog(page, EditorKind.Route)).toBeVisible();
});
