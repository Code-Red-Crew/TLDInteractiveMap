import type { Page } from '@playwright/test';
import cabin from './interiors/sample-cabin.json' with { type: 'json' };
import region from './regions/sample-region.json' with { type: 'json' };
import { POPUP_PAN_PADDING_TOP_LEFT, ROTATION_STEP } from '../src/constants/map';
import { FloorKind } from '../src/enums/FloorKind';
import { MarkerGroup } from '../src/enums/MarkerGroup';
import { SurvivalMode } from '../src/enums/SurvivalMode';
import { en as text } from '../src/text_resources/en';
import { selectionSearch, type IndoorSpot } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { foundMark, modeTab } from './mapActions';
import { sampleMarker } from './markers';
import { inSidebar, openSidebar } from './sidebar';

const building = sampleMarker('lakeside-cabin');
const total = cabin.floors.reduce((count, { markers }) => count + markers.length, 0);
const { kinds } = text.interior;

const inside = (page: Page) =>
  page.getByRole('region', { name: text.interior.label(building.name) });
const floorTab = (page: Page, kind: FloorKind) =>
  inside(page)
    .getByRole('group', { name: text.interior.floors })
    .getByRole('radio', { name: new RegExp(`^${kinds[kind]}`) });
const stairsTo = (page: Page, kind: FloorKind) =>
  inside(page).getByRole('button', { name: text.interior.stairsTo(kinds[kind]) });
const plan = (page: Page) => inside(page).locator('img.leaflet-image-layer');
const foundBox = (page: Page) =>
  inside(page).getByRole('checkbox', { name: text.marker.found, exact: true });
const progress = (page: Page, found: number, of = total) =>
  page.getByText(text.found.progress(found, of));

const goInside = (page: Page, spot: IndoorSpot) =>
  page.goto(selectionSearch(region.id, building.id, spot));

test('the card of a building opens its inside, and closing it returns to the card', async ({
  page,
}) => {
  await page.goto(selectionSearch(region.id, building.id));
  await page.getByRole('button', { name: text.interior.lookInside }).click();
  await expect(floorTab(page, FloorKind.Ground)).toBeChecked();
  await expect(plan(page)).toHaveJSProperty('naturalWidth', 600);
  await expect(progress(page, 0)).toBeAttached();

  await inside(page).getByRole('button', { name: text.interior.close }).click();
  await expect(inside(page)).toHaveCount(0);
  await expect(page.locator('.leaflet-popup-content')).toContainText(building.name);
  await expect(progress(page, 0, region.markers.length)).toBeAttached();
});

test('the card of a linked building stays below the search and the difficulties', async ({
  page,
}) => {
  await page.goto(selectionSearch(region.id, building.id));
  const card = page.locator('.leaflet-popup-content-wrapper');
  const top = async () => (await card.boundingBox())?.y;
  // Slightly askew, so its corner reaches a little further.
  const highest = POPUP_PAN_PADDING_TOP_LEFT.y - 5;
  await expect.poll(top).toBeGreaterThanOrEqual(highest);
  // The limits of the map could pull it back up again after it had arrived.
  await page.waitForTimeout(600);
  expect(await top()).toBeGreaterThanOrEqual(highest);
});

test('stairs lead to the other floors and back', async ({ page }) => {
  await goInside(page, { floorId: 'ground' });
  for (const kind of [FloorKind.Loft, FloorKind.Basement]) {
    await stairsTo(page, kind).click();
    await expect(floorTab(page, kind)).toBeChecked();
    await expect(plan(page)).toHaveAttribute('src', new RegExp(`${kind}\\.svg\\?v=`));
    // The way back is marked, so the player sees where they came out.
    await expect(stairsTo(page, FloorKind.Ground)).toHaveClass(/is-arrival/);
    await stairsTo(page, FloorKind.Ground).click();
    await expect(floorTab(page, FloorKind.Ground)).toBeChecked();
  }
});

test('floors are listed from the top down, and the plan stays in place between them', async ({
  page,
}) => {
  await goInside(page, { floorId: 'ground' });
  const floors = inside(page).getByRole('group', { name: text.interior.floors }).getByRole('radio');
  // The building can take a while to open.
  await expect
    .poll(() => floors.evaluateAll((radios) => radios.map((radio) => radio.getAttribute('value'))))
    .toEqual(['loft', 'ground', 'basement']);

  await expect(plan(page)).toBeVisible();
  await inside(page).getByRole('button', { name: 'Zoom in' }).click();
  await page.waitForTimeout(600);
  const before = await plan(page).boundingBox();
  await floorTab(page, FloorKind.Loft).check();
  await expect(plan(page)).toHaveAttribute('src', /loft\.svg\?v=/);
  expect(await plan(page).boundingBox()).toEqual(before);
  // Drawn for its size and not stretched, or the lines would be blurred.
  const width = await plan(page).evaluate((image: HTMLElement) =>
    Number.parseFloat(image.style.width),
  );
  expect(Math.abs(width - (before?.width ?? 0))).toBeLessThan(1);
});

test('what is found inside is remembered for this building only', async ({ page }) => {
  await goInside(page, { floorId: 'ground', itemId: 'stove' });
  await expect(inside(page)).toContainText('Wood stove');
  await foundBox(page).check();
  await expect(progress(page, 1)).toBeAttached();

  await page.reload();
  await expect(foundBox(page)).toBeChecked();
  await page.goto(selectionSearch(region.id));
  await expect(progress(page, 0, region.markers.length)).toBeAttached();
});

test('reset inside a building leaves the map alone', async ({ page }) => {
  await page.goto(selectionSearch(region.id, 'deer-clearing'));
  await (await foundMark(page)).check();
  await goInside(page, { floorId: 'ground', itemId: 'stove' });
  await foundBox(page).check();

  await openSidebar(page);
  page.once('dialog', (dialog) => {
    expect(dialog.message()).toBe(text.found.confirmReset(building.name));
    return dialog.accept();
  });
  await page.getByRole('button', { name: text.found.reset, exact: true }).click();
  await expect(progress(page, 0)).toBeAttached();
  await page.goto(selectionSearch(region.id));
  await expect(progress(page, 1, region.markers.length)).toBeAttached();
});

test('notes can be written on things inside', async ({ page }) => {
  await goInside(page, { floorId: 'basement', itemId: 'cellar-bench' });
  await inside(page).getByRole('button', { name: text.marker.addNote }).click();
  await page.getByRole('textbox', { name: text.editor.noteFor('Cellar bench') }).fill('Has tools');
  await page.getByRole('button', { name: text.editor.save, exact: true }).click();
  await expect(inside(page)).toContainText(text.marker.note('Has tools'));
});

test('difficulty and legend filter every floor', async ({ page }) => {
  await goInside(page, { floorId: 'ground' });
  const ground = floorTab(page, FloorKind.Ground).locator('xpath=..');
  await expect(ground).toContainText('4');
  await modeTab(page, SurvivalMode.Interloper).check();
  await expect(ground).toContainText('3');
  await expect(progress(page, 0, total - 1)).toBeAttached();

  await inSidebar(page, async () => {
    await page.getByRole('button', { name: text.sidebar.hideAll }).click();
    const crafting = new RegExp(`^${text.groups[MarkerGroup.Crafting]}`);
    await page.getByRole('checkbox', { name: crafting }).check();
  });
  await expect(ground).toContainText('0');
  await expect(floorTab(page, FloorKind.Basement).locator('xpath=..')).toContainText('1');
});

test('what can be broken down is hidden inside until the legend shows it', async ({ page }) => {
  await goInside(page, { floorId: 'basement' });
  const basement = floorTab(page, FloorKind.Basement).locator('xpath=..');
  await expect(basement).toContainText('1');
  await inSidebar(page, async () => {
    const resources = new RegExp(`^${text.groups[MarkerGroup.Resources]}`);
    await page.getByRole('checkbox', { name: resources }).check();
  });
  await expect(basement).toContainText('2');
});

test('the way out of a building leads back to its card on the map', async ({ page }) => {
  await goInside(page, { floorId: 'ground', itemId: 'front-door' });
  await inside(page).getByRole('button', { name: text.interior.goOutside }).click();
  await expect(inside(page)).toHaveCount(0);
  await expect(page.locator('.leaflet-popup-content')).toContainText(building.name);
});

test('a door opens the building behind it, at the door there', async ({ page }) => {
  await page.goto(
    selectionSearch(region.id, 'hillside-cave', { floorId: 'ground', itemId: 'crawlway' }),
  );
  await page.getByRole('button', { name: text.connections.open('Lakeside cabin') }).click();
  await expect(inside(page)).toBeVisible();
  await expect(page).toHaveURL(/marker=lakeside-cabin&floor=ground&item=front-door$/);
});

test('a door to another region opens its map', async ({ page }) => {
  await page.goto(
    selectionSearch(region.id, 'hillside-cave', { floorId: 'ground', itemId: 'far-mouth' }),
  );
  await page.getByRole('button', { name: text.connections.open('Mystery Lake') }).click();
  await expect(page).toHaveURL(/region=mystery-lake&marker=building-1452-m50$/);
});

test('search opens things inside buildings', async ({ page, isMobile }) => {
  const search = page.getByRole('combobox', { name: text.search.label });
  await search.fill('loft bed');
  const result = page.getByRole('listbox', { name: text.search.label }).getByRole('option');
  await expect(result).toContainText(building.name);
  await result.click();
  await expect(floorTab(page, FloorKind.Loft)).toBeChecked();
  await expect(inside(page)).toContainText('Loft bed');
  // Where the plan is large enough, the details are a popup on it.
  await expect(inside(page).locator('.leaflet-popup-content')).toHaveCount(isMobile ? 0 : 1);
});

test('the browser goes back through floors and out of the building', async ({ page }) => {
  await page.goto(selectionSearch(region.id, building.id));
  await page.getByRole('button', { name: text.interior.lookInside }).click();
  await floorTab(page, FloorKind.Loft).check();
  await page.goBack();
  await expect(floorTab(page, FloorKind.Ground)).toBeChecked();
  await page.goBack();
  await expect(inside(page)).toHaveCount(0);
  await page.goForward();
  await expect(floorTab(page, FloorKind.Ground)).toBeChecked();
});

test('a marker on the plan opens with a click, and Escape closes one thing at a time', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Phones have no Escape key');
  await goInside(page, { floorId: 'ground' });
  await expect(plan(page)).toBeVisible();
  const box = await plan(page).boundingBox();
  const stove = cabin.floors[1]?.markers.find(({ id }) => id === 'stove');
  if (!box || !stove) throw new Error('The plan is not visible');
  await page.mouse.click(box.x + (stove.x / 600) * box.width, box.y + (stove.y / 400) * box.height);
  const popup = inside(page).locator('.leaflet-popup-content');
  await expect(popup).toContainText('Wood stove');

  await inside(page).locator('.map').press('Escape');
  await expect(popup).toHaveCount(0);
  await expect(inside(page)).toHaveCount(1);
  await inside(page).locator('.map').press('Escape');
  await expect(inside(page)).toHaveCount(0);
});

test('phones list what is on the floor', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Larger screens have only the plan');
  await goInside(page, { floorId: 'ground' });
  const list = inside(page).getByRole('list', { name: text.interior.list });
  await expect(list.getByRole('listitem')).toHaveCount(4);
  await list.getByRole('checkbox', { name: text.interior.foundNamed('Pantry shelf') }).check();
  await expect(progress(page, 1)).toBeAttached();

  await list.getByRole('button', { name: /^Pantry shelf/ }).click();
  await expect(foundBox(page)).toBeChecked();
  await expect(foundBox(page)).toBeInViewport();
  await inside(page).getByRole('button', { name: text.marker.close, exact: true }).click();
  await expect(list).toBeVisible();
});

test('the map behind an open building cannot be reached with the keyboard', async ({ page }) => {
  await goInside(page, { floorId: 'ground' });
  await expect(inside(page)).toBeVisible();
  for (let step = 0; step < 15; step++) {
    await page.keyboard.press('Tab');
    const isBehind = await page.evaluate(
      () => document.activeElement?.closest('.app > .map-frame') !== null,
    );
    expect(isBehind).toBe(false);
  }
});

test('a place with one floor has no floor list, and its plan takes the whole sheet', async ({
  page,
}) => {
  const cave = sampleMarker('hillside-cave');
  await page.goto(selectionSearch(region.id, cave.id, { floorId: 'ground' }));
  const view = page.getByRole('region', { name: text.interior.label(cave.name) });
  await expect(view.locator('img.leaflet-image-layer')).toBeVisible();
  await expect(view.getByRole('group', { name: text.interior.floors })).toHaveCount(0);

  const map = await view.locator('.map-frame').boundingBox();
  const close = view.getByRole('button', { name: text.interior.close });
  const button = await close.boundingBox();
  if (!map || !button) throw new Error('The plan is not visible');
  // The button lies over the plan's corner instead of beside or above it.
  expect(button.x + button.width / 2).toBeLessThan(map.x + map.width);
  expect(button.y + button.height / 2).toBeGreaterThan(map.y);
  await close.click();
  await expect(view).toHaveCount(0);
});

test('an exit through a cave shows the regions behind it and the inside of the cave', async ({
  page,
}) => {
  const exit = sampleMarker('east-tunnel');
  await page.goto(selectionSearch(region.id, exit.id));
  const card = page.locator('.leaflet-popup-content');
  await expect(card.getByRole('list', { name: text.connections.leadsTo })).toBeVisible();
  await card.getByRole('button', { name: text.interior.lookInside }).click();
  const view = page.getByRole('region', { name: text.interior.label(exit.name) });
  await expect(view.locator('img.leaflet-image-layer')).toBeVisible();
});

test('says how likely a thing is, and hides it with the other random ones', async ({ page }) => {
  await goInside(page, { floorId: 'ground', itemId: 'pantry' });
  await expect(inside(page)).toContainText(text.marker.chance([{ count: 16, modes: [] }]));
  await inside(page).getByRole('button', { name: text.marker.close, exact: true }).click();

  const ground = floorTab(page, FloorKind.Ground).locator('xpath=..');
  await expect(ground).toContainText('4');
  await inSidebar(page, () =>
    page.getByRole('checkbox', { name: new RegExp(`^${text.sidebar.showRandom}`) }).uncheck(),
  );
  await expect(ground).toContainText('3');
});

test('the plan turns in steps, and its stairs stay upright and work', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await goInside(page, { floorId: 'ground' });
  await expect(plan(page)).toBeVisible();
  const turn = (name: string) => inside(page).getByRole('button', { name, exact: true }).click();
  const angle = () =>
    inside(page)
      .locator('.map')
      .evaluate((map) => getComputedStyle(map).rotate);

  await turn(text.interior.turnRight);
  expect(await angle()).toBe(`${ROTATION_STEP}deg`);
  const stairs = stairsTo(page, FloorKind.Basement);
  const scale = await stairs.evaluate(
    (node: HTMLElement) => node.getBoundingClientRect().height / node.offsetHeight,
  );
  expect(scale).toBeCloseTo(1, 1);

  const isWhole = async () => {
    const image = await plan(page).boundingBox();
    const frame = await inside(page).locator('.map-frame').boundingBox();
    if (!image || !frame) return false;
    return (
      image.x >= frame.x - 1 &&
      image.y >= frame.y - 1 &&
      image.x + image.width <= frame.x + frame.width + 1 &&
      image.y + image.height <= frame.y + frame.height + 1
    );
  };
  await expect.poll(isWhole).toBe(true);

  // The next floor is turned the same way.
  await stairs.click();
  await expect(floorTab(page, FloorKind.Basement)).toBeChecked();
  expect(await angle()).toBe(`${ROTATION_STEP}deg`);
  await expect.poll(isWhole).toBe(true);
  await turn(text.interior.planUpright);
  expect(await angle()).toBe('0deg');
});

test('the list of floors takes only the room it needs', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Phones have the floors above the plan');
  await goInside(page, { floorId: 'ground' });
  await expect(plan(page)).toBeVisible();
  const map = await inside(page).locator('.map-frame').boundingBox();
  const floors = await inside(page).locator('.interior-rail').boundingBox();
  if (!map || !floors) throw new Error('The plan is not visible');
  // It lies over the corner of the plan, and ends below the last floor.
  expect(floors.x + floors.width).toBeLessThanOrEqual(map.x + map.width + 1);
  expect(floors.height).toBeLessThan(map.height * 0.6);
});
