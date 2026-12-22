import region from './regions/sample-region.json' with { type: 'json' };
import { TYPE_GROUPS } from '../src/constants/markers';
import { MarkerType } from '../src/enums/MarkerType';
import { SurvivalMode } from '../src/enums/SurvivalMode';
import { en as text } from '../src/text_resources/en';
import { placementText } from '../src/text_resources/placement';
import { choose } from './choose';
import { expect, test } from './fixtures';
import { clickMap, dragMap, mapImageBox } from './mapActions';

test('places a marker and copies its JSON', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const panel = page.locator('.map-panel');
  await panel.getByRole('button', { name: placementText.open }).click();

  await clickMap(page, 0.25, 0.5);

  const copy = panel.getByRole('button', { name: placementText.copy });
  await expect(copy).toBeDisabled();

  await panel.getByLabel(placementText.name, { exact: true }).fill("Trapper's Cabin");
  const cave = text.editor.typeOption(
    text.groups[TYPE_GROUPS[MarkerType.Cave]],
    text.types[MarkerType.Cave],
  );
  await choose(panel.getByRole('combobox'), cave);
  await panel.getByRole('checkbox', { name: text.modes[SurvivalMode.Misery] }).uncheck();
  await copy.click();
  await expect(panel.getByRole('status')).toHaveText(placementText.copied);

  const marker = JSON.parse(await page.evaluate(() => navigator.clipboard.readText()));
  expect(marker).toEqual({
    id: 'trappers-cabin',
    type: 'cave',
    name: "Trapper's Cabin",
    modes: ['pilgrim', 'voyageur', 'stalker', 'interloper'],
    x: expect.any(Number),
    y: expect.any(Number),
  });
  // One screen pixel covers several image pixels, so allow a small difference.
  expect(Math.abs(marker.x - region.image.width * 0.25)).toBeLessThan(10);
  expect(Math.abs(marker.y - region.image.height * 0.5)).toBeLessThan(10);
});

test('reaches spots that start under the panel', async ({ page }) => {
  const panel = page.locator('.map-panel');
  await panel.getByRole('button', { name: placementText.open }).click();

  const moved = await dragMap(page, -200);
  expect(moved).toBeCloseTo(-200, -1);
});

test('refuses an id that is already used', async ({ page }) => {
  const panel = page.locator('.map-panel');
  await panel.getByRole('button', { name: placementText.open }).click();
  await clickMap(page, 0.1, 0.1);
  await panel.getByLabel(placementText.name, { exact: true }).fill('Deer clearing');

  await expect(panel.getByRole('listitem')).toContainText('deer-clearing');
  await expect(panel.getByRole('button', { name: placementText.copy })).toBeDisabled();
});

// Only here, React adds and removes every part of the map once more, as it does when a part is replaced.
// The fixture fails the test if a part that is gone still reacts to the zoom.
test('parts of the map that were removed do not react to a zoom', async ({ page }) => {
  const before = await mapImageBox(page);
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect.poll(async () => (await mapImageBox(page)).width).toBeGreaterThan(before.width);
  await expect(page.locator('.map')).not.toHaveClass(/is-gliding/);
});

// The development server sends the styles with the code, so here the first screen shows without them.
test('the first loading screen has its look before the styles arrive', async ({ page }) => {
  await page.route('**/src/main.tsx*', () => {});
  await page.goto('./', { waitUntil: 'commit' });
  const lines = page.locator('.page-loading svg');
  await expect(lines).toBeVisible();
  await expect(lines).toHaveCSS('fill', 'none');
  await expect(lines).toHaveCSS('width', '96px');
});
