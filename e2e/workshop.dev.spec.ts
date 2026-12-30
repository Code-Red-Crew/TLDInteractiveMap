import type { Page } from '@playwright/test';
import region from './regions/sample-region.json' with { type: 'json' };
import { KEPT_VIEW_KEY } from '../src/constants/workshop';
import { EditKind } from '../src/enums/EditKind';
import { EditLayer } from '../src/enums/EditLayer';
import { MarkerType } from '../src/enums/MarkerType';
import { WorkshopMode } from '../src/enums/WorkshopMode';
import { en as siteText } from '../src/text_resources/en';
import { workshopText as text } from '../src/text_resources/workshop';
import { selectionSearch } from '../src/utils/selection';
import { choose } from './choose';
import { expect, test } from './fixtures';
import { gameRegions } from './gameRegions';
import { sampleMarker } from './markers';

// The view goes where it should be at once.
test.use({ reducedMotion: 'reduce' });

const deer = sampleMarker('deer-clearing');
const WORKSHOP_VIEW_TIMEOUT = 30_000;
const workshop = (page: Page) => page.locator('dialog.workshop');
const button = (page: Page, name: string) =>
  workshop(page).getByRole('button', { name, exact: true });
const field = (page: Page, label: string) => workshop(page).getByLabel(label, { exact: true });

/** A field of the thing that is chosen: the form for a new marker has some with the same names. */
const chosenField = (page: Page, label: string) =>
  workshop(page).getByRole('region', { name: text.chosen }).getByLabel(label, { exact: true });

/** Takes what the page saves, so that no test writes into the project. */
async function catchSaves(page: Page) {
  const saves: { address: string; edits: unknown }[] = [];
  await page.route('**/__workshop/edits/**', (route) => {
    const address = new URL(route.request().url()).pathname;
    saves.push({ address, ...route.request().postDataJSON() });
    return route.fulfill({ json: { saved: true } });
  });
  return saves;
}

async function openWorkshop(page: Page) {
  await page.getByRole('button', { name: text.open }).click();
  await expect(workshop(page).getByRole('application', { name: text.view })).toBeVisible({
    timeout: WORKSHOP_VIEW_TIMEOUT,
  });
  await expect(workshop(page).locator('.terrain-picture')).toBeVisible({
    timeout: WORKSHOP_VIEW_TIMEOUT,
  });
}

async function find(page: Page, name: string) {
  await field(page, text.find).fill(name);
  await workshop(page).getByRole('list', { name: text.found }).getByRole('button').first().click();
}

/** The middle of the 3D view. */
async function middle(page: Page) {
  const box = await workshop(page).locator('.terrain-host').boundingBox();
  if (!box) throw new Error('The workshop is not visible');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function drag(page: Page, from: { x: number; y: number }, right: number, down: number) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + right, from.y + down, { steps: 5 });
  await page.mouse.up();
}

test('moves a marker by numbers and by hand, undoes it and saves it', async ({ page }) => {
  const saves = await catchSaves(page);
  await openWorkshop(page);
  await expect(button(page, text.save)).toBeDisabled();
  await find(page, deer.name);
  await expect(chosenField(page, text.x)).toHaveValue(String(deer.x));

  await chosenField(page, text.x).fill('1300');
  await chosenField(page, text.x).press('Enter');
  await expect(workshop(page).getByText(text.changesTitle(1))).toBeVisible();
  await button(page, text.undo).click();
  await expect(chosenField(page, text.x)).toHaveValue(String(deer.x));
  await button(page, text.redo).click();
  await expect(chosenField(page, text.x)).toHaveValue('1300');

  // The view went to the marker: its badge stands over the middle.
  await button(page, text.goTo).click();
  const spot = await middle(page);
  await drag(page, { x: spot.x, y: spot.y - 16 }, 60, 0);
  await expect(chosenField(page, text.x)).not.toHaveValue('1300');
  expect(Number(await chosenField(page, text.x).inputValue())).toBeGreaterThan(1300);

  await button(page, text.save).click();
  await expect(workshop(page).getByText(text.saved, { exact: true })).toBeVisible();
  expect(saves).toHaveLength(1);
  expect(saves[0]).toMatchObject({
    address: `/__workshop/edits/regions/${region.id}`,
    edits: [{ kind: EditKind.Changed, layer: EditLayer.Markers, item: deer.id }],
  });
});

test('turns, copies and removes a building', async ({ page }) => {
  const saves = await catchSaves(page);
  await openWorkshop(page);
  // The marker of the cabin is where the cabin stands. Without its badge a press meets the building.
  await find(page, 'Lakeside cabin');
  for (const layer of [EditLayer.Markers, EditLayer.Names]) {
    await workshop(page).getByRole('checkbox', { name: text.layers[layer] }).uncheck();
  }
  const { x, y } = await middle(page);
  await page.mouse.click(x, y);
  await expect(workshop(page).getByRole('heading', { level: 3 })).toContainText(
    text.item[EditLayer.Buildings],
  );
  await expect(chosenField(page, text.turn)).toHaveValue('10');
  await page.keyboard.press('Shift+BracketRight');
  await expect(chosenField(page, text.turn)).toHaveValue('25');
  await page.keyboard.press('Control+d');
  await expect(workshop(page).getByText(text.changesTitle(2))).toBeVisible();
  await page.keyboard.press('Delete');
  // The copy leaves nothing behind.
  await expect(workshop(page).getByText(text.changesTitle(1))).toBeVisible();
  await expect(workshop(page).getByText(text.nothingChosen)).toBeVisible();

  await page.keyboard.press('Control+s');
  await expect(workshop(page).getByText(text.saved, { exact: true })).toBeVisible();
  expect(saves[0]?.edits).toEqual([
    {
      kind: EditKind.Changed,
      layer: EditLayer.Buildings,
      item: '820,560,24,16,10',
      to: { x: 820, y: 560, height: 23, turn: 25 },
    },
  ]);
});

test('turns and moves the mouth of a cave', async ({ page }) => {
  const saves = await catchSaves(page);
  await openWorkshop(page);
  await find(page, sampleMarker('hillside-cave').name);
  for (const layer of [EditLayer.Markers, EditLayer.Names]) {
    await workshop(page).getByRole('checkbox', { name: text.layers[layer] }).uncheck();
  }
  const { x, y } = await middle(page);
  await page.mouse.click(x, y);
  await expect(workshop(page).getByRole('heading', { level: 3 })).toContainText(
    text.item[EditLayer.CaveMouths],
  );
  await chosenField(page, text.turn).fill('90');
  await chosenField(page, text.turn).press('Enter');
  await chosenField(page, text.x).fill('380');
  await chosenField(page, text.x).press('Enter');
  await page.keyboard.press('Control+s');
  await expect(workshop(page).getByText(text.saved, { exact: true })).toBeVisible();
  expect(saves[0]?.edits).toMatchObject([
    {
      kind: EditKind.Changed,
      layer: EditLayer.CaveMouths,
      item: '360,420',
      to: { x: 380, y: 420, turn: 90 },
    },
  ]);
});

test('hides a type of markers, and a single thing, without a change to the map', async ({
  page,
}) => {
  await openWorkshop(page);
  await find(page, 'Lakeside cabin');
  for (const layer of [EditLayer.Markers, EditLayer.Names]) {
    await workshop(page).getByRole('checkbox', { name: text.layers[layer] }).uncheck();
  }
  const { x, y } = await middle(page);
  await page.mouse.click(x, y);
  const chosen = workshop(page).getByRole('heading', { level: 3 });
  await expect(chosen).toContainText(text.item[EditLayer.Buildings]);
  await button(page, text.hide).click();
  await expect(chosen).toBeHidden();
  await page.mouse.click(x, y);
  await expect(
    workshop(page).getByRole('heading', { name: text.item[EditLayer.Buildings] }),
  ).toBeHidden();
  await button(page, text.showHidden(1)).click();
  await page.mouse.click(x, y);
  await expect(chosen).toContainText(text.item[EditLayer.Buildings]);

  await workshop(page).getByRole('checkbox', { name: text.layers[EditLayer.Markers] }).check();
  await find(page, deer.name);
  await button(page, text.goTo).click();
  const spot = await middle(page);
  await page.keyboard.press('Escape');
  await workshop(page).getByText(text.markerTypesLegend).first().click();
  const type = workshop(page).getByRole('checkbox', { name: siteText.types[MarkerType.Deer] });
  await type.uncheck();
  await page.mouse.click(spot.x, spot.y - 16);
  await expect(workshop(page).getByRole('heading', { name: deer.name })).toBeHidden();
  await type.check();
  await page.mouse.click(spot.x, spot.y - 16);
  await expect(workshop(page).getByRole('heading', { name: deer.name })).toBeVisible();
  await expect(button(page, text.save)).toBeDisabled();
});

test('opens where the map looked, and later where the workshop did', async ({ page }) => {
  const kept = () =>
    page.evaluate((key) => {
      const names = Object.keys(sessionStorage).filter((name) => name.startsWith(key));
      return names.map((name) => JSON.parse(sessionStorage.getItem(name) ?? '').view);
    }, KEPT_VIEW_KEY);
  await page.getByRole('button', { name: siteText.map.turnRight }).click();
  await openWorkshop(page);
  await button(page, text.close).click();
  const [asOnMap] = await kept();
  expect(Math.abs(asOnMap.bearing)).toBeGreaterThan(0);

  await openWorkshop(page);
  await find(page, 'Lakeside cabin');
  await button(page, text.close).click();
  const [atCabin] = await kept();
  expect(atCabin.distance).toBeLessThan(asOnMap.distance);
  await openWorkshop(page);
  await button(page, text.close).click();
  expect(await kept()).toEqual([atCabin]);

  // The map was moved since then, so that is where the player is.
  await page.getByRole('button', { name: siteText.map.turnRight }).click();
  await openWorkshop(page);
  await button(page, text.close).click();
  const [moved] = await kept();
  expect(moved.distance).toBeCloseTo(asOnMap.distance, 0);
});

test('things snap to a grid while they are dragged, unless that is off', async ({ page }) => {
  await openWorkshop(page);
  await find(page, 'Lakeside cabin');
  for (const layer of [EditLayer.Markers, EditLayer.Names]) {
    await workshop(page).getByRole('checkbox', { name: text.layers[layer] }).uncheck();
  }
  const { x, y } = await middle(page);
  await page.mouse.click(x, y);
  // Two metres are four pixels of the sample map.
  await choose(workshop(page).getByLabel(text.metreSteps), text.metreStep(2));
  const position = async () =>
    Number(await chosenField(page, text.x).inputValue()) +
    Number(await chosenField(page, text.y).inputValue());
  const before = await position();
  await drag(page, { x, y }, 70, 40);
  await expect.poll(position).not.toBe(before);
  for (const label of [text.x, text.y]) {
    expect(Number(await chosenField(page, label).inputValue()) % 4).toBe(0);
  }

  await button(page, text.undo).click();
  await workshop(page).getByRole('checkbox', { name: text.snap }).uncheck();
  await drag(page, { x, y }, 70, 40);
  await expect.poll(position).not.toBe(before);
  expect((await position()) % 4).not.toBe(0);
});

test('an arrow moves a thing along its own axis only', async ({ page }) => {
  await openWorkshop(page);
  await find(page, deer.name);
  await button(page, text.goTo).click();
  const { x, y } = await middle(page);
  const position = () =>
    Promise.all(
      [text.x, text.y, text.height].map(async (label) =>
        Number(await chosenField(page, label).inputValue()),
      ),
    );
  const start = await position();
  // The arrows begin at the marker, in the middle: X goes to the right, Y down and Z up.
  await drag(page, { x: x + 70, y }, 80, 30);
  const [east = 0, ...others] = await position();
  expect(east).toBeGreaterThan(start[0] ?? 0);
  expect(others).toEqual(start.slice(1));

  await drag(page, { x: x + 80, y: y - 60 }, 0, 0);
  await button(page, text.undo).click();
  await find(page, deer.name);
  await drag(page, { x, y: y - 65 }, 30, -40);
  const [sameX, sameY, height = 0] = await position();
  expect([sameX, sameY]).toEqual(start.slice(0, 2));
  expect(height).toBeGreaterThan(start[2] ?? 0);
});

test('puts a new marker where the map is pressed', async ({ page }) => {
  await openWorkshop(page);
  await workshop(page).getByText(text.addMarker).click();
  await field(page, text.markerName).fill('Old camp');
  await button(page, text.placeMarker).click();
  await expect(workshop(page).getByText(text.pickSpot)).toBeVisible();
  const { x, y } = await middle(page);
  await page.mouse.click(x, y);
  await expect(workshop(page).getByRole('heading', { level: 3 })).toContainText('Old camp');
  await expect(workshop(page).getByText(text.changesTitle(1))).toBeVisible();
});

test('creates a marker at X, Y and Z, changes what it says and deletes it', async ({ page }) => {
  const saves = await catchSaves(page);
  await openWorkshop(page);
  await workshop(page).getByText(text.addMarker).click();
  const form = workshop(page).locator('details', { hasText: text.addMarker });
  await form.getByLabel(text.markerName).fill(deer.name);
  await form.getByLabel(text.x).fill('5000');
  await form.getByLabel(text.y).fill('700');
  // Beside the map.
  await expect(button(page, text.placeAtCoordinates)).toBeDisabled();
  await form.getByLabel(text.x).fill('640');
  await form.getByLabel(text.height).fill('31,5');
  await button(page, text.placeAtCoordinates).click();

  const chosen = workshop(page).getByRole('region', { name: text.chosen });
  await expect(chosen.getByLabel(text.x)).toHaveValue('640');
  await expect(chosen.getByLabel(text.y)).toHaveValue('700');
  await expect(chosen.getByLabel(text.height)).toHaveValue('31.5');

  await chosen.getByText(text.editMarker).click();
  await chosen.getByLabel(text.markerName).fill('Deer herd');
  await chosen.getByLabel(text.markerMore).fill('{ "chance": 500 }');
  await expect(chosen.getByRole('alert')).toContainText('chance');
  await chosen.getByLabel(text.markerMore).fill('{ "chance": 50 }');
  await button(page, text.applyMarker).click();
  await expect(chosen.getByRole('heading', { level: 3 })).toContainText('Deer herd');
  await button(page, text.save).click();
  await expect(workshop(page).getByText(text.saved, { exact: true })).toBeVisible();
  expect(saves[0]?.edits).toMatchObject([
    {
      kind: EditKind.NewMarker,
      marker: { name: 'Deer herd', chance: 50 },
      to: { x: 640, y: 700, height: 31.5 },
    },
  ]);

  await button(page, text.remove).click();
  await expect(workshop(page).getByText(text.changesTitle(0))).toBeVisible();
});

test('changes what an exported marker says, and nothing else of it', async ({ page }) => {
  const saves = await catchSaves(page);
  await openWorkshop(page);
  await find(page, 'Lost lamp');
  const chosen = workshop(page).getByRole('region', { name: text.chosen });
  await chosen.getByText(text.editMarker).click();
  await chosen.getByLabel(text.markerName).fill('Found lamp');
  await button(page, text.applyMarker).click();
  await button(page, text.save).click();
  await expect(workshop(page).getByText(text.saved, { exact: true })).toBeVisible();
  expect(saves[0]?.edits).toMatchObject([
    { item: 'lost-lamp', to: { x: 240, y: 1200 }, change: { set: { name: 'Found lamp' } } },
  ]);
  await button(page, text.reset).click();
  await expect(chosen.getByRole('heading', { level: 3 })).toContainText('Lost lamp');
});

test('edits a floor of a building', async ({ page }) => {
  const saves = await catchSaves(page);
  await page.goto(selectionSearch(region.id, 'lakeside-cabin', { floorId: 'ground' }));
  await openWorkshop(page);
  await find(page, 'Wood stove');
  await chosenField(page, text.y).fill('150');
  await chosenField(page, text.y).press('Enter');
  // Up from the floor, and what that is in metres.
  await chosenField(page, text.height).fill('1.2');
  await chosenField(page, text.height).press('Enter');
  await expect(workshop(page).getByText(text.overGround('1.20'))).toBeVisible();
  await expect(workshop(page).getByText(text.inMetres('4.0', '3.0'))).toBeVisible();
  await button(page, text.save).click();
  await expect(workshop(page).getByText(text.saved, { exact: true })).toBeVisible();
  expect(saves[0]).toMatchObject({
    address: '/__workshop/edits/interiors/sample-cabin',
    edits: [{ item: 'stove', floor: 'ground', to: { x: 200, y: 150, height: 1.2 } }],
  });
});

test('draws a route, moves its points and keeps it in the browser', async ({ page }) => {
  await openWorkshop(page);
  await workshop(page).getByRole('radio', { name: text.modes[WorkshopMode.Routes] }).check();
  await button(page, text.newRoute).click();
  const { x, y } = await middle(page);
  for (const right of [-120, 0, 120]) await page.mouse.click(x + right, y);
  await button(page, text.stopAdding).click();
  // One press is one point.
  await expect(workshop(page).getByText(text.linePoints(3))).toBeVisible();
  await drag(page, { x, y }, 0, 60);
  await expect(workshop(page).getByText(text.linePoints(3))).toBeVisible();
  // The dot between the first two is where nothing was before.
  await drag(page, { x: x - 60, y: y + 28 }, -10, -60);
  await expect(workshop(page).getByText(text.linePoints(4))).toBeVisible();
  await page.keyboard.press('Delete');
  await expect(workshop(page).getByText(text.linePoints(3))).toBeVisible();
  await field(page, text.routeName).fill('Way home');
  await button(page, text.save).click();
  await button(page, text.close).click();

  await expect(page.getByLabel(siteText.routes.show)).toBeAttached();
  await expect(page.getByRole('button', { name: 'Way home' })).toBeAttached();
});

test('shows changes that fit nothing any more, and removes them', async ({ page }) => {
  await page.route('**/__workshop/source/**', async (route) => {
    const response = await route.fetch();
    const gone = { kind: EditKind.Removed, layer: EditLayer.Trees, item: '1,2,3' };
    await route.fulfill({ json: { ...(await response.json()), edits: [gone] } });
  });
  await openWorkshop(page);
  await expect(workshop(page).getByRole('alert')).toContainText(text.staleTitle(1));
  await button(page, text.dropStale).click();
  await expect(workshop(page).getByRole('alert')).toBeHidden();
  await expect(button(page, text.save)).toBeEnabled();
});

test('places a shape of another map', async ({ page }) => {
  const saves = await catchSaves(page);
  await openWorkshop(page);
  await workshop(page).getByText(text.addShape).click();
  const shapes = workshop(page).getByRole('list', { name: text.shapes }).getByRole('button');
  const own = await shapes.count();
  const [other] = gameRegions;
  const from = workshop(page).getByRole('combobox', { name: text.shapesFrom, exact: true });
  await choose(from, text.fromMap(other?.name ?? ''));
  await expect.poll(() => shapes.count(), { timeout: 20_000 }).toBeGreaterThan(own);
  await shapes.first().click();
  const { x, y } = await middle(page);
  await page.mouse.click(x, y);
  await expect(workshop(page).getByText(text.changesTitle(1))).toBeVisible();
  await button(page, text.save).click();
  await expect(workshop(page).getByText(text.saved, { exact: true })).toBeVisible();
  // It has its shape with it, whatever happens to the other map.
  expect(saves[0]?.edits).toMatchObject([
    { kind: EditKind.NewShape, shape: { models: expect.arrayContaining([expect.anything()]) } },
  ]);
});

// The sample region has no tiles, and trails are drawn into those. This only needs a map that has some trail.
test('redraws a trail of the map, and its pictures', async ({ page }) => {
  // Drawing a whole map again takes 20 seconds on a fast computer, and much longer in CI.
  test.setTimeout(120_000);
  const pictures: string[] = [];
  const saves = await catchSaves(page);
  await page.route('**/__workshop/picture/**', (route) => {
    pictures.push(new URL(route.request().url()).pathname);
    return route.fulfill({ json: { saved: true } });
  });
  await page.goto(selectionSearch('winding-river'));
  await openWorkshop(page);
  await workshop(page).getByRole('radio', { name: text.modes[WorkshopMode.Trails] }).check();
  const trails = workshop(page).getByRole('list', { name: text.trails }).getByRole('button');
  await expect(trails.first()).toBeVisible({ timeout: 20_000 });
  const count = await trails.count();
  await trails.first().click();
  const { x, y } = await middle(page);
  await expect(workshop(page).getByText(text.trailsDrawn)).toBeVisible();
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 40, y + 30, { steps: 5 });
  // Not while it moves, and then without saving.
  await expect(workshop(page).getByText(text.trailsChanging)).toBeVisible();
  await page.mouse.up();
  await expect(workshop(page).getByText(text.trailsDrawn)).toBeVisible();
  await expect(button(page, text.resetTrail)).toBeVisible();
  expect(saves).toEqual([]);

  // The point that was moved is still chosen. Its trail becomes two, and one again.
  await button(page, text.cutTrail).click();
  await expect(trails).toHaveCount(count + 1);
  await button(page, text.undo).click();
  await expect(trails).toHaveCount(count);

  await button(page, text.newTrail).click();
  await page.mouse.click(x - 150, y);
  // One point is no trail yet.
  await expect(trails).toHaveCount(count);
  await page.mouse.click(x - 150, y + 100);
  await expect(trails).toHaveCount(count + 1);

  await button(page, text.save).click();
  await expect(workshop(page).getByText(text.saved, { exact: true })).toBeVisible({
    timeout: 80_000,
  });
  expect(saves[0]?.edits).toMatchObject([
    { kind: EditKind.Line, layer: EditLayer.Trails },
    { kind: EditKind.Line, layer: EditLayer.Trails, item: 'new-1', isNew: true },
  ]);
  expect(pictures).toEqual(
    ['map', 'plain', 'surface'].map((name) => `/__workshop/picture/winding-river/${name}`),
  );
});

test('lists every inside, and opens them one after another', async ({ page }) => {
  await page.goto(selectionSearch(region.id));
  await page.getByRole('button', { name: text.insides.title }).click();
  const list = page.getByRole('complementary', { name: text.insides.title });
  await list.getByLabel(text.insides.search).fill('sample-');
  await list.getByRole('button', { name: /sample-cabin/ }).click();
  await expect(page.locator('.interior-sheet')).toBeVisible();
  await expect(page).toHaveURL(/marker=lakeside-cabin/);
  // The list stays, also when the page is loaded again.
  await page.reload();
  await expect(list.locator('[aria-current]')).toContainText('sample-cabin');
  await expect(list.getByLabel(text.insides.search)).toHaveValue('sample-');
});
