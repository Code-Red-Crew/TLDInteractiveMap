import region from './regions/sample-region.json' with { type: 'json' };
import { MAX_ZOOM } from '../src/constants/map';
import { ICON_PIXELS } from '../src/constants/markers';
import { IconSize } from '../src/enums/IconSize';
import { MapFeature } from '../src/enums/MapFeature';
import { MarkerGroup } from '../src/enums/MarkerGroup';
import { MarkerType } from '../src/enums/MarkerType';
import { SurvivalMode } from '../src/enums/SurvivalMode';
import { en as text } from '../src/text_resources/en';
import { climbOffset, climbSize } from '../src/utils/climbOffset';
import { typesInGroup } from '../src/utils/markers';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { mapImageBox, modeTab } from './mapActions';
import { clickMarker, expectMarkers, onScreen, opacityAt, sampleMarker } from './markers';
import { openSidebar } from './sidebar';

test('lists only the types that have markers on the map', async ({ page }) => {
  await openSidebar(page);
  await page
    .getByRole('button', { name: text.sidebar.showTypes(text.groups[MarkerGroup.Crafting]) })
    .click();
  const legend = page.getByRole('group', { name: text.sidebar.markers });
  const workbench = `${text.types[MarkerType.Workbench]} ${text.sidebar.count(0, 1)}`;
  await expect(legend.getByRole('checkbox', { name: workbench })).toBeVisible();
  const forge = new RegExp(`^${text.types[MarkerType.Forge]}`);
  await expect(legend.getByRole('checkbox', { name: forge })).toHaveCount(0);
});

test('has a row and a marker for the animals of the expansion', async ({ page }) => {
  await clickMarker(page, 'north-prowler');
  await expect(page.locator('.leaflet-popup-content')).toContainText(text.types[MarkerType.Cougar]);
  await openSidebar(page);
  await page
    .getByRole('button', { name: text.sidebar.showTypes(text.groups[MarkerGroup.Wildlife]) })
    .click();
  const legend = page.getByRole('group', { name: text.sidebar.markers });
  const cougar = `${text.types[MarkerType.Cougar]} ${text.sidebar.count(0, 1)}`;
  await expect(legend.getByRole('checkbox', { name: cougar })).toBeVisible();
});

test('marks random spots and says how the game picks them', async ({ page }) => {
  // The "?" tag sticks out of the top right corner, where other markers have nothing.
  const tagOpacity = async (id: string) => {
    const { x, y } = await onScreen(page, sampleMarker(id));
    return opacityAt(page, { x: x + 17, y: y - 13 });
  };
  await expect.poll(() => tagOpacity('dropped-backpack')).toBe(1);
  expect(await tagOpacity('deer-clearing')).toBe(0);
  await clickMarker(page, 'dropped-backpack');
  const chance = text.marker.randomSpots([{ count: 1, modes: [] }], 3, [
    text.modes[SurvivalMode.Misery],
  ]);
  await expect(page.locator('.leaflet-popup-content')).toContainText(chance);
});

test('hides random spots from the legend', async ({ page }) => {
  await expectMarkers(page, region.markers.length);
  await openSidebar(page);
  await page
    .getByRole('group', { name: text.sidebar.markers })
    .getByRole('checkbox', { name: new RegExp(`^${text.sidebar.showRandom}`) })
    .uncheck();
  const certain = region.markers.filter((marker) => !('random' in marker));
  await expectMarkers(page, certain.length);
});

test('explains the die of random loot', async ({ page }) => {
  await openSidebar(page);
  const legend = page.getByRole('group', { name: text.sidebar.markers });
  await expect(legend.getByText(text.sidebar.randomLootHint)).toBeVisible();
});

test('draws the bottom of a rope climb and opens the climb from it', async ({ page }) => {
  const { climb, ...top } = sampleMarker('ridge-rope');
  if (!climb) throw new Error('The rope has no bottom');
  const spot = await onScreen(page, top);
  const scale = (await mapImageBox(page)).width / region.image.width;
  const offset = climbOffset(
    top,
    climb.bottom,
    scale,
    climbSize(Math.log2(scale), ICON_PIXELS[IconSize.Medium]).minLength,
  );
  await page.mouse.click(spot.x + offset.x, spot.y + offset.y);
  const popup = page.locator('.leaflet-popup-content');
  await expect(popup).toContainText(text.marker.climb(52, 1));
  await expect(popup).toContainText(text.marker.bringRope);

  await openSidebar(page);
  await expect(page.getByText(text.sidebar.bringRope)).toBeVisible();
});

test('lists items lying in the world in their own group', async ({ page }) => {
  // On a phone the buttons lie over its spot.
  await page.goto(selectionSearch(region.id, 'old-rifle'));
  const kind = text.marker.kind(text.groups[MarkerGroup.Items], text.types[MarkerType.Firearm]);
  await expect(page.locator('.leaflet-popup-content')).toContainText(kind);

  await openSidebar(page);
  const itemTypes: readonly string[] = typesInGroup(MarkerGroup.Items);
  const count = region.markers.filter(({ type }) => itemTypes.includes(type)).length;
  const items = `${text.groups[MarkerGroup.Items]} ${text.sidebar.count(0, count)}`;
  await expect(page.getByRole('checkbox', { name: items })).toBeVisible();
});

test('says that a marker is where a new game can start', async ({ page }) => {
  await clickMarker(page, 'sample-start');
  await expect(page.locator('.leaflet-popup-content')).toContainText(
    text.marker.kind(text.groups[MarkerGroup.Travel], text.types[MarkerType.PlayerSpawn]),
  );
});

test('filters the starts of a new game by type and by difficulty', async ({ page }) => {
  const type = text.types[MarkerType.PlayerSpawn];
  await openSidebar(page);
  await page
    .getByRole('button', { name: text.sidebar.showTypes(text.groups[MarkerGroup.Travel]) })
    .click();
  const row = page
    .getByRole('group', { name: text.sidebar.markers })
    .getByRole('checkbox', { name: `${type} ${text.sidebar.count(0, 1)}` });
  await row.uncheck();
  await expectMarkers(page, region.markers.length - 1);
  await row.check();
  await expectMarkers(page, region.markers.length);

  await modeTab(page, SurvivalMode.Misery).check();
  await expect(row).toHaveCount(0);
});

test('the bottom of a climb stays beside its top, zoomed out and all the way in', async ({
  page,
}) => {
  const { climb, ...top } = sampleMarker('ridge-rope');
  if (!climb) throw new Error('The rope has no bottom');

  const expectBottom = async () => {
    const start = await onScreen(page, top);
    const scale = (await mapImageBox(page)).width / region.image.width;
    const { minLength } = climbSize(Math.log2(scale), ICON_PIXELS[IconSize.Medium]);
    const offset = climbOffset(top, climb.bottom, scale, minLength);
    const spot = { x: start.x + offset.x, y: start.y + offset.y };
    expect(await opacityAt(page, spot)).toBe(1);
    return { offset, scale, minLength };
  };

  const far = await expectBottom();
  expect(Math.hypot(far.offset.x, far.offset.y)).toBeCloseTo(far.minLength);

  const { x, y } = await onScreen(page, top);
  await page.mouse.move(x, y);
  // Playwright makes wheel turns smaller on dense screens, so more than enough for those too.
  for (let turn = 0; turn < 14; turn++) await page.mouse.wheel(0, -300);
  const closest = region.image.width * 2 ** MAX_ZOOM;
  await expect.poll(async () => (await mapImageBox(page)).width).toBeCloseTo(closest);
  const near = await expectBottom();
  // Now the bottom is on its true spot.
  expect(near.offset.y).toBeCloseTo((climb.bottom.y - top.y) * near.scale);
});

test('explains what is drawn on the map', async ({ page }) => {
  await openSidebar(page);
  const key = page.getByText(text.sidebar.mapKey);
  await expect(key).toBeVisible();
  // The sample region does not colour the land by its height.
  const { [MapFeature.Height]: heights, ...others } = text.sidebar.mapKeySamples;
  for (const label of Object.values(others)) {
    await expect(page.getByText(label)).toBeVisible();
  }
  await expect(page.getByText(heights)).toHaveCount(0);
});
