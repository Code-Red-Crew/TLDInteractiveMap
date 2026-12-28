import type { Page } from '@playwright/test';
import cabin from './interiors/sample-cabin.json' with { type: 'json' };
import region from './regions/sample-region.json' with { type: 'json' };
import { FloorKind } from '../src/enums/FloorKind';
import { en as text } from '../src/text_resources/en';
import { flatLand, onLand } from '../src/utils/land';
import { projection, startView } from '../src/utils/orbitView';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';

// The view goes where it should be at once.
test.use({ reducedMotion: 'reduce' });

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const sheet = (page: Page) => page.locator('.interior-sheet');
const rooms = (page: Page) => page.getByRole('region', { name: text.terrain.rooms });
const inside = selectionSearch(region.id, 'lakeside-cabin', { floorId: FloorKind.Ground });

async function openRooms(page: Page) {
  await sheet(page).getByRole('button', { name: text.terrain.rooms }).click();
  await expect(rooms(page).locator('.terrain-picture')).toBeVisible();
}

test('shows the rooms of a building in 3D, and its plan again', async ({ page }) => {
  await page.goto(inside);
  await openRooms(page);
  // Neither the plan nor the map is there as well.
  await expect(page.locator('.map-frame')).toHaveCount(0);
  await rooms(page).getByRole('button', { name: text.terrain.plan }).click();
  await expect(rooms(page)).toHaveCount(0);
  await expect(sheet(page).locator('img.leaflet-image-layer')).toBeVisible();
});

test('changes floors in 3D', async ({ page }) => {
  await page.goto(inside);
  await openRooms(page);
  await sheet(page).getByRole('radio', { name: text.interior.kinds[FloorKind.Loft] }).check();
  await expect(page).toHaveURL(new RegExp(`floor=${FloorKind.Loft}`));
  await expect(rooms(page).locator('.terrain-picture')).toBeVisible();
});

test('opens what is in a room with a click', async ({ page }) => {
  await page.goto(inside);
  await openRooms(page);
  const floor = cabin.floors.find(({ id }) => id === FloorKind.Ground);
  const stove = floor?.markers.find(({ id }) => id === 'stove');
  const box = await rooms(page).locator('.terrain-host').boundingBox();
  if (!floor || !stove || !box) throw new Error('The sample cabin has a stove');
  const land = flatLand(floor.plan, cabin.pixelsPerMetre);
  const at = projection(startView(land, box), box).place(onLand(land, stove));
  if (!at) throw new Error('The stove is not in view');
  await page.mouse.click(box.x + at.x, box.y + at.y - 16);
  await expect(sheet(page).locator('.marker-details')).toContainText(stove.name);
});

test('goes from the 3D map into rooms in 3D', async ({ page }) => {
  await page.goto(selectionSearch(region.id, 'lakeside-cabin'));
  await button(page, text.terrain.open).click();
  await page
    .locator('.terrain-card')
    .getByRole('button', { name: new RegExp(text.interior.lookInside) })
    .click();
  await expect(rooms(page).locator('.terrain-picture')).toBeVisible();
});

test('a building without rooms has only its plan', async ({ page }) => {
  await page.goto(selectionSearch(region.id, 'hillside-cave', { floorId: FloorKind.Ground }));
  await expect(sheet(page)).toBeVisible();
  await expect(sheet(page).getByRole('button', { name: text.terrain.rooms })).toHaveCount(0);
});
