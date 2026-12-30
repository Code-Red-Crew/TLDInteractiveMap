import type { Page } from '@playwright/test';
import cabin from './interiors/sample-cabin.json' with { type: 'json' };
import mine from './interiors/sample-mine.json' with { type: 'json' };
import mineRooms from './public/interiors/sample-mine/rooms.json' with { type: 'json' };
import region from './regions/sample-region.json' with { type: 'json' };
import { interiorSchema } from '../src/data/interiorSchema';
import { roomsSchema } from '../src/data/roomsSchema';
import { FloorKind } from '../src/enums/FloorKind';
import { en as text } from '../src/text_resources/en';
import { flatLand, onLand } from '../src/utils/land';
import { projection, startView } from '../src/utils/orbitView';
import { selectionSearch } from '../src/utils/selection';
import { inWholeCave, wholeCave, wholeCaveLand } from '../src/utils/wholeCave';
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
  // On a phone, the notice lies over the stove.
  await rooms(page)
    .locator('.terrain-warning')
    .filter({ hasText: text.terrain.warningMessages[0]!.warning })
    .getByRole('button', { name: text.terrain.hideWarning, exact: true })
    .click();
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

test('shows all levels of a cave as one in 3D', async ({ page }) => {
  await page.goto(selectionSearch(region.id, 'buried-cache', { floorId: FloorKind.Level1 }));
  const choice = (name: string) => sheet(page).getByRole('radio', { name });
  await expect(choice(text.interior.allLevels)).toHaveCount(0);
  await openRooms(page);
  await rooms(page)
    .locator('.terrain-warning')
    .filter({ hasText: text.terrain.warningMessages[0]!.warning })
    .getByRole('button', { name: text.terrain.hideWarning, exact: true })
    .click();
  // What is on another level can be opened.
  await expect(choice(text.interior.allLevels)).toBeChecked();
  const cave = wholeCave(interiorSchema.parse(mine));
  const cart = mine.floors[1]?.markers[0];
  const box = await rooms(page).locator('.terrain-host').boundingBox();
  if (!cave || !cart || !box) throw new Error('The sample mine has a cart on its second level');
  const model = wholeCaveLand(cave, roomsSchema.parse(mineRooms).floors);
  const [spot] = inWholeCave(cave, FloorKind.Level2, [cart]);
  const at = spot && projection(startView(model, box), box).place(onLand(model, spot));
  if (!at) throw new Error('The cart is not in view');
  await page.mouse.click(box.x + at.x, box.y + at.y - 16);
  await expect(sheet(page).locator('.marker-details')).toContainText(cart.name);
  await expect(page).toHaveURL(/item=ore-cart/);
  // It stays open when its level is shown alone, and is not there on another one.
  await choice(text.interior.kinds[FloorKind.Level2]).check();
  await expect(rooms(page).locator('.terrain-picture')).toBeVisible();
  await expect(sheet(page).locator('.marker-details')).toContainText(cart.name);
  await choice(text.interior.kinds[FloorKind.Level1]).check();
  await expect(choice(text.interior.kinds[FloorKind.Level1])).toBeChecked();
  await expect(sheet(page).locator('.marker-details')).toHaveCount(0);
  await choice(text.interior.allLevels).check();
  await expect(rooms(page).locator('.terrain-picture')).toBeVisible();
});

test('terrain warnings can be closed independently', async ({ page }) => {
  await page.goto(inside);
  await openRooms(page);
  const firstWarning = text.terrain.warningMessages[0]!.warning;
  const secondWarning = text.terrain.warningMessages[1]!.warning;
  const notices = rooms(page).locator('.terrain-warning');
  await expect(notices).toHaveCount(2);
  await expect(notices.filter({ hasText: firstWarning })).toBeVisible();
  await expect(notices.filter({ hasText: secondWarning })).toBeVisible();
  await notices
    .filter({ hasText: firstWarning })
    .getByRole('button', { name: text.terrain.hideWarning, exact: true })
    .click();
  await expect(notices.filter({ hasText: firstWarning })).toHaveCount(0);
  await expect(notices.filter({ hasText: secondWarning })).toBeVisible();
  await notices
    .filter({ hasText: secondWarning })
    .getByRole('button', { name: text.terrain.hideWarning, exact: true })
    .click();
  await expect(notices).toHaveCount(0);
  // Both remain hidden when changing floors, but return on the next visit.
  await sheet(page).getByRole('radio', { name: text.interior.kinds[FloorKind.Loft] }).check();
  await expect(rooms(page).locator('.terrain-picture')).toBeVisible();
  await expect(notices).toHaveCount(0);
  await page.reload();
  await expect(notices).toHaveCount(2);
});
