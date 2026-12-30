import { createHash } from 'node:crypto';
import type { Page } from '@playwright/test';
import terrain from './public/maps/sample-region/terrain.json' with { type: 'json' };
import region from './regions/sample-region.json' with { type: 'json' };
import { FilterPreset } from '../src/enums/FilterPreset';
import { SurvivalMode } from '../src/enums/SurvivalMode';
import { en as text } from '../src/text_resources/en';
import type { Point } from '../src/types/geometry';
import { onLand, readLand } from '../src/utils/land';
import { projection, startView } from '../src/utils/orbitView';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { gameRegions } from './gameRegions';
import { mapImageBox, modeTab } from './mapActions';
import { inMapSettings } from './mapSettings';
import { sampleMarker } from './markers';
import { inSidebar } from './sidebar';

// The view goes where it should be at once.
test.use({ reducedMotion: 'reduce' });

const deer = sampleMarker('deer-clearing');
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const map3D = (page: Page) => page.getByRole('region', { name: text.terrain.open });
const land = (page: Page) => page.getByRole('application', { name: text.terrain.label });
const card = (page: Page) => page.locator('.terrain-card');

async function openTerrain(page: Page) {
  await button(page, text.terrain.open).click();
  await expect(page.locator('.terrain-picture')).toBeVisible();
  await expect(map3D(page).locator('.map-loading')).toBeEmpty();
}

/** A fingerprint of what the player sees of the 3D map now: two pictures that differ would make an endless message. */
const picture = async (page: Page) =>
  createHash('sha256')
    .update(await land(page).screenshot())
    .digest('hex');

/**
 * Clicks the badge of a marker, which floats over its spot, in the view that a 3D map starts with. `under` is how many
 * metres of land lie over it.
 */
async function clickAtStart(page: Page, spot: Point, under = 0) {
  const box = await land(page).boundingBox();
  if (!box) throw new Error('The 3D map is not visible');
  const sample = readLand(terrain, region.image);
  const onTop = onLand(sample, spot);
  const at = projection(startView(sample, box), box).place({ ...onTop, y: onTop.y - under });
  if (!at) throw new Error('The marker is not in view');
  await page.mouse.click(box.x + at.x, box.y + at.y - 20);
}

test('opens the 3D map and goes back to the flat one', async ({ page }) => {
  await openTerrain(page);
  // The controls are there once, not also on the map behind.
  await expect(modeTab(page, SurvivalMode.Pilgrim)).toHaveCount(1);
  await button(page, text.terrain.close).click();
  await expect(map3D(page)).toHaveCount(0);
  await expect(button(page, text.editor.add)).toBeVisible();
});

test('loads only the map that is shown', async ({ page }) => {
  await openTerrain(page);
  const asked: string[] = [];
  page.on('request', (request) => asked.push(new URL(request.url()).pathname));
  await page.reload();
  await expect(page.locator('.terrain-picture')).toBeVisible();
  await expect(map3D(page).locator('.map-loading')).toBeEmpty();
  await expect(page.locator('.map-frame')).toHaveCount(0);
  expect(asked.some((path) => path.endsWith('/terrain.json'))).toBe(true);

  await button(page, text.terrain.close).click();
  asked.length = 0;
  await page.reload();
  await expect(page.locator('img.leaflet-image-layer')).toBeVisible();
  await expect(map3D(page)).toHaveCount(0);
  expect(asked.filter((path) => path.endsWith('/terrain.json'))).toEqual([]);
});

test('says that it loads until the 3D map can be seen', async ({ page }) => {
  await page.evaluate(() => {
    const seen = { drawn: false, empty: 0, message: 0 };
    Object.assign(window, { seen });
    const { drawElements } = WebGL2RenderingContext.prototype;
    WebGL2RenderingContext.prototype.drawElements = function (...values) {
      seen.drawn = true;
      drawElements.apply(this, values);
    };
    const look = () => {
      if (document.querySelector('.terrain') && !seen.drawn) {
        if (document.querySelector('.terrain .page-loading')) seen.message++;
        else seen.empty++;
      }
      requestAnimationFrame(look);
    };
    look();
  });
  await openTerrain(page);
  const seen = await page.evaluate(() => ({ ...Reflect.get(window, 'seen') }));
  expect(seen).toEqual({ drawn: true, empty: 0, message: expect.any(Number) });
  expect(seen.message).toBeGreaterThan(0);
});

test('the flat map is where it was after a look at the 3D map', async ({ page }) => {
  const start = await mapImageBox(page);
  await button(page, 'Zoom in').click();
  await expect(page.locator('.map')).not.toHaveClass(/is-gliding/);
  await expect.poll(async () => (await mapImageBox(page)).width).toBeGreaterThan(start.width * 1.2);
  const before = await mapImageBox(page);
  await openTerrain(page);
  await button(page, text.terrain.close).click();
  await expect
    .poll(async () => Math.abs((await mapImageBox(page)).width - before.width))
    .toBeLessThan(2);
  const after = await mapImageBox(page);
  expect(Math.hypot(after.x - before.x, after.y - before.y)).toBeLessThan(3);
});

test('turns, tilts, zooms and shows the whole map again', async ({ page }) => {
  await openTerrain(page);
  await map3D(page)
    .locator('.terrain-warning')
    .filter({ hasText: text.terrain.warningMessages[0]!.warning })
    .getByRole('button', { name: text.terrain.hideWarning, exact: true })
    .click();
  await map3D(page)
    .locator('.terrain-warning')
    .filter({ hasText: text.terrain.warningMessages[1]!.warning })
    .getByRole('button', { name: text.terrain.hideWarning, exact: true })
    .click();
  await button(page, text.terrain.hideHint).click();
  // The button that was clicked last looks different, and lies over the picture.
  await button(page, text.terrain.fit).click();
  const start = await picture(page);
  for (const name of [text.terrain.zoomIn, text.map.turnLeft, text.terrain.topView]) {
    const before = await picture(page);
    await map3D(page).getByRole('button', { name, exact: true }).click();
    await expect(async () => expect(await picture(page)).not.toEqual(before)).toPass();
  }
  await button(page, text.terrain.fit).click();
  await expect(async () => expect(await picture(page)).toEqual(start)).toPass();
});

test('stays in 3D after a visit to the world map and a reload', async ({ page }) => {
  await openTerrain(page);
  await map3D(page).locator('.world-button').click();
  await expect(page.getByRole('heading', { name: text.world.title })).toBeVisible();
  await page.goBack();
  await expect(page.locator('.terrain-picture')).toBeVisible();
  await page.reload();
  await expect(page.locator('.terrain-picture')).toBeVisible();
  await button(page, text.terrain.close).click();
  await page.reload();
  await expect(button(page, text.terrain.open)).toBeVisible();
});

test('the settings can leave the trees out, and remember it', async ({ page }) => {
  const trees = page.getByRole('checkbox', { name: text.settings.trees });
  // On the flat map they are part of the drawing.
  await inMapSettings(page, () => expect(trees).toHaveCount(0));
  await openTerrain(page);
  const before = await picture(page);
  await inMapSettings(page, () => trees.uncheck());
  await expect(async () => expect(await picture(page)).not.toEqual(before)).toPass();
  await page.reload();
  await expect(page.locator('.terrain-picture')).toBeVisible();
  await inMapSettings(page, () => expect(trees).not.toBeChecked());
});

test('moves with the mouse and the keyboard', async ({ page }) => {
  await openTerrain(page);
  const start = await picture(page);
  const box = await land(page).boundingBox();
  if (!box) throw new Error('The 3D map is not visible');
  const middle = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(middle.x, middle.y);
  await page.mouse.down();
  await page.mouse.move(middle.x + 60, middle.y + 20, { steps: 4 });
  await page.mouse.up();
  const dragged = await picture(page);
  expect(dragged).not.toEqual(start);

  await land(page).focus();
  await page.keyboard.press('ArrowRight');
  await expect(async () => expect(await picture(page)).not.toEqual(dragged)).toPass();
});

test('shows the marker of the address, and closes its card', async ({ page }) => {
  await page.goto(selectionSearch(region.id, deer.id));
  await openTerrain(page);
  await expect(card(page)).toContainText(deer.name);
  await expect(page.locator('.leaflet-popup-content')).toHaveCount(0);
  await button(page, text.marker.close).click();
  await expect(card(page)).toHaveCount(0);
});

test('opens a marker with a click', async ({ page }) => {
  await openTerrain(page);
  await clickAtStart(page, deer);
  await expect(card(page)).toContainText(deer.name);
  await page.keyboard.press('Escape');
  await expect(card(page)).toHaveCount(0);
});

test('tells where a building always burns down, and shows it both ways', async ({ page }) => {
  const burntAt = [SurvivalMode.Interloper, SurvivalMode.Misery];
  const [standing, ...others] = terrain.houses;
  await page.route('**/sample-region/terrain.json*', (route) =>
    route.fulfill({
      json: {
        ...terrain,
        houses: others,
        burnable: [
          {
            marker: deer.id,
            burntIn: 0,
            of: 1,
            burntAt,
            startsBurnt: false,
            standing: { houses: [standing], things: [] },
            burnt: { houses: [], things: [] },
          },
        ],
      },
    }),
  );
  await page.goto(selectionSearch(region.id, deer.id));
  await openTerrain(page);
  await expect(card(page)).toContainText(text.terrain.burntAt(burntAt));
  const whole = await picture(page);
  await button(page, text.terrain.showBurnt).click();
  await expect(button(page, text.terrain.showStanding)).toBeVisible();
  await expect.poll(() => picture(page)).not.toBe(whole);
});

test('still shows a marker that land hides', async ({ page }) => {
  const under = 10;
  const height = onLand(readLand(terrain, region.image), deer).y - under;
  await page.route('**/sample-region/terrain.json*', (route) =>
    route.fulfill({ json: { ...terrain, markerHeights: { [deer.id]: height } } }),
  );
  await openTerrain(page);
  await clickAtStart(page, deer, under);
  await expect(card(page)).toContainText(deer.name);
});

test('shows only the markers that the legend shows', async ({ page }) => {
  await openTerrain(page);
  await inSidebar(page, () => button(page, text.sidebar.presetNames[FilterPreset.Loot]).click());
  await clickAtStart(page, deer);
  await expect(card(page)).toHaveCount(0);
});

test('looks inside a building and comes back to the 3D map', async ({ page }) => {
  await page.goto(selectionSearch(region.id, 'lakeside-cabin'));
  await openTerrain(page);
  await card(page)
    .getByRole('button', { name: new RegExp(text.interior.lookInside) })
    .click();
  await expect(page.locator('.interior-sheet')).toBeVisible();
  await button(page, text.interior.close).click();
  await expect(page.locator('.interior-sheet')).toHaveCount(0);
  await expect(card(page)).toBeVisible();
});

test('stays open after a reload, without its tip once that was closed', async ({ page }) => {
  await openTerrain(page);
  // On a phone, the tip is shown after all notices are closed.
  await map3D(page)
    .locator('.terrain-warning')
    .filter({ hasText: text.terrain.warningMessages[0]!.warning })
    .getByRole('button', { name: text.terrain.hideWarning, exact: true })
    .click();
  await expect(
    map3D(page)
      .locator('.terrain-warning')
      .filter({ hasText: text.terrain.warningMessages[1]!.warning }),
  ).toBeVisible();
  await map3D(page)
    .locator('.terrain-warning')
    .filter({ hasText: text.terrain.warningMessages[1]!.warning })
    .getByRole('button', { name: text.terrain.hideWarning, exact: true })
    .click();
  await expect(page.getByText(text.terrain.hint)).toBeVisible();
  await button(page, text.terrain.hideHint).click();
  await page.reload();
  await expect(page.locator('.terrain-picture')).toBeVisible();
  await expect(map3D(page).locator('.map-loading')).toBeEmpty();
  await expect(page.getByText(text.terrain.hint)).toHaveCount(0);
});

test('only regions with the land have the button', async ({ page }) => {
  const flat = gameRegions.find(({ image }) => !image.terrain);
  test.skip(!flat, 'Every region has a 3D map');
  await page.goto(selectionSearch(flat?.id ?? ''));
  await expect(button(page, text.editor.add)).toBeVisible();
  await expect(button(page, text.terrain.open)).toHaveCount(0);
});
