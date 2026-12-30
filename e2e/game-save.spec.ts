import { writeFile } from 'node:fs/promises';
import type { Page } from '@playwright/test';
import { MAX_SAVE_BYTES, SAVE_CHECK_MILLISECONDS, SAVE_FOLDER } from '../src/constants/gameSave';
import { KEPT_FILES_DATABASE, KEPT_FILES_STORE, KEPT_SAVE } from '../src/constants/storage';
import { FloorKind } from '../src/enums/FloorKind';
import { LoadState } from '../src/enums/LoadState';
import { SaveProblem } from '../src/enums/SaveProblem';
import { SpotState } from '../src/enums/SpotState';
import { SurvivalMode } from '../src/enums/SurvivalMode';
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { choose, runSelect } from './choose';
import { expect, test } from './fixtures';
import { sampleSave } from './gameSave';
import { holdBack } from './holdBack';
import { clickMarker, expectMarkers, onScreen, opacityAt, sampleMarker } from './markers';
import region from './regions/sample-region.json' with { type: 'json' };
import links from './saveLinks/sample-region.json' with { type: 'json' };
import { inSidebar, openSidebar, unfoldSave } from './sidebar';

test.beforeEach(({ page }) => unfoldSave(page));

const panel = (page: Page) => page.getByRole('group', { name: text.save.title });
/** What the panel says about the save. After it can come that the folder was copied. */
const status = (page: Page) => panel(page).getByRole('status').first();

async function openSave(page: Page, buffer: Buffer, button: string = text.save.open) {
  const asked = page.waitForEvent('filechooser');
  await panel(page).getByRole('button', { name: button }).click();
  // As on the player's disk: without an ending.
  await (await asked).setFiles({ name: 'sandbox1', mimeType: '', buffer });
}

const visited = sampleSave({
  name: 'Long winter',
  mode: SurvivalMode.Stalker,
  scene: links.scene,
  containers: [
    { id: 'backpack-1', items: ['CandyBar', 'CandyBar'] },
    { id: 'crate-1', isSearched: true },
    { id: 'pantry-1', items: ['CandyBar'] },
  ],
  picks: [{ group: 'group-1', name: 'Backpack' }],
  // Both lead to the same kind of place, but the player was only in the cave, and took its bedroll.
  doors: { 'cave-door': 'run-1', 'tunnel-door': 'run-2' },
  buildings: { 'SampleHollow_run-1': {} },
});

test('a save shows what is really there, until it is closed', async ({ page }) => {
  await expectMarkers(page, region.markers.length);
  await inSidebar(page, async () => {
    await openSave(page, visited);
    await expect(panel(page)).toContainText('Long winter');
    // Left out: the timber, the rifle, the beds in the loft and the cave, and the cache and lamp that this difficulty does not have.
    await expect(status(page)).toHaveText(text.save.counts(3, 6));
  });
  await expectMarkers(page, region.markers.length - 3);
  // The counts are about this run too.
  await expect(page.getByText(text.found.progress(0, region.markers.length - 3))).toBeAttached();

  await clickMarker(page, 'dropped-backpack');
  const card = page.locator('.marker-details');
  await expect(card).toContainText(text.save.unsearched([text.save.itemCount('Candy Bar', 2)]));
  // What it could hold by chance no longer matters.
  await expect(card).not.toContainText(text.loot.title);
  await page.keyboard.press('Escape');

  await inSidebar(page, () =>
    panel(page).getByRole('checkbox', { name: text.save.hideMissing }).uncheck(),
  );
  // The run has the difficulty of its save, which does not have the buried cache.
  await expectMarkers(page, region.markers.length - 1);
  await clickMarker(page, 'fallen-timber');
  await expect(card).toContainText(text.save.states[SpotState.LeftOut]);
  await page.keyboard.press('Escape');

  await inSidebar(page, async () => {
    await panel(page).getByRole('button', { name: text.save.close }).click();
    await expect(panel(page).getByRole('button', { name: text.save.open })).toBeVisible();
  });
  await clickMarker(page, 'fallen-timber');
  await expect(card).not.toContainText(text.save.states[SpotState.LeftOut]);
});

test('stones are shown where they lie, until they are picked up', async ({ page }) => {
  const withStones = (left: number[]) =>
    sampleSave({
      scene: links.scene,
      containers: [{ id: 'backpack-1' }, { id: 'crate-1' }, { id: 'pantry-1' }],
      items: [{ name: 'Rifle', x: 40, z: 50 }],
      scatter: { 'stones-1': left },
    });
  const openWith = (left: number[], button: string, counts: string) =>
    inSidebar(page, async () => {
      await openSave(page, withStones(left), button);
      await expect(status(page)).toHaveText(counts);
    });

  // Instead of the marker of their area.
  await openWith([20, 40], text.save.open, text.save.counts(6, 0));
  await expectMarkers(page, region.markers.length + 1);
  // By link: on a phone the two are one group.
  await page.goto(selectionSearch(region.id, 'flat-stones~200~0'));
  await expect(page.locator('.marker-details')).toContainText(text.marker.found);
  // That it is on the map says that it is there.
  await expect(page.locator('.save-text')).toHaveCount(0);
  await page.keyboard.press('Escape');

  await openWith([40], text.save.chooseAgain, text.save.counts(5, 0));
  await expectMarkers(page, region.markers.length);
  await openWith([], text.save.chooseAgain, text.save.counts(4, 1));
  await expectMarkers(page, region.markers.length - 1);
});

test('what is not in the run also goes when it is open, and from the search', async ({ page }) => {
  const card = page.locator('.marker-details');
  const search = page.getByRole('combobox', { name: text.search.label }).first();
  await page.goto(selectionSearch(region.id, 'fallen-timber'));
  await expect(card).toContainText('Fallen timber');
  await inSidebar(page, async () => {
    await openSave(page, visited);
    await expect(panel(page)).toContainText('Long winter');
    await expect(card).toHaveCount(0);
    await search.fill('Fallen timber');
    await expect(page.getByText(text.search.empty[LoadState.Ready])).toBeVisible();
    await search.fill('');
    // It comes back with the others.
    await panel(page).getByRole('checkbox', { name: text.save.hideMissing }).uncheck();
  });
  await expect(card).toContainText(text.save.states[SpotState.LeftOut]);
});

test('the save also tells what is in a hut', async ({ page }) => {
  await page.goto(
    selectionSearch(region.id, 'lakeside-cabin', { floorId: 'ground', itemId: 'pantry' }),
  );
  const hut = page.getByRole('region', { name: text.interior.label('Lakeside cabin') });
  await expect(hut).toContainText(text.loot.title);
  const loft = hut
    .getByRole('radio', { name: new RegExp(`^${text.interior.kinds[FloorKind.Loft]}`) })
    .locator('xpath=..');
  await expect(loft).toContainText('1');

  await inSidebar(page, () => openSave(page, visited));
  await expect(hut).toContainText(text.save.unsearched(['Candy Bar']));
  await expect(hut).not.toContainText(text.loot.title);
  // The game did not pick the bed up there.
  await expect(loft).toContainText('0');
});

test('buildings behind a loading screen are known once the player was inside', async ({ page }) => {
  await inSidebar(page, () => openSave(page, visited));
  const card = page.locator('.leaflet-popup-content');
  // By link: the first card can move the map, and the other marker off a phone's screen. The save is remembered.
  const openCard = async (id: string, content: string) => {
    await page.goto(selectionSearch(region.id, id));
    await expect(card).toContainText(content);
  };
  // The way out and the crawlway stay; the bedroll is gone. The tunnel has the same plan, but another visit.
  await openCard('hillside-cave', text.interior.contents(2, 1));
  await expect(card).not.toContainText(text.save.neverInside);
  await openCard('east-tunnel', text.interior.contents(3, 1));
  await expect(card).toContainText(text.save.neverInside);
  await card.getByRole('button', { name: text.interior.lookInside }).click();
  await expect(page.getByText(text.save.neverInsideHere)).toBeVisible();
});

test('the search finds what containers really hold', async ({ page }) => {
  await inSidebar(page, async () => {
    await openSave(page, visited);
    await expect(panel(page)).toContainText('Long winter');
    await page.getByRole('combobox', { name: text.search.label }).first().fill('Candy');
    const detail = text.search.itemDetail(2, region.name);
    // The backpack outside and the pantry in the hut.
    await page.getByRole('option', { name: detail }).click();
  });
  await expect(page.getByText(text.highlight.containers('Candy Bar', 2, 2))).toBeVisible();
});

test('empty containers can be marked', async ({ page }) => {
  // The top left corner of the badge, where the cross is.
  const crossOpacity = async () => {
    const { x, y } = await onScreen(page, sampleMarker('supply-crate'));
    return opacityAt(page, { x: x - 17, y: y - 13 });
  };
  // Only the crate that was searched: the backpack and the pantry still have something.
  const mark = panel(page).getByRole('checkbox', { name: text.save.markEmpty(1) });
  await inSidebar(page, () => openSave(page, visited));
  await expect.poll(crossOpacity).toBe(0);
  await inSidebar(page, () => mark.check());
  await expect.poll(crossOpacity).toBe(1);
  await inSidebar(page, () => mark.uncheck());
  await expect.poll(crossOpacity).toBe(0);
});

test('a save that is dragged onto the page follows the game', async ({ page }, testInfo) => {
  const path = testInfo.outputPath('sandbox1');
  // The region's data comes only after the save.
  // Firefox goes on giving the date from when the file was opened, so that must not matter.
  await page.addInitScript(() =>
    Object.defineProperty(File.prototype, 'lastModified', { get: () => 1 }),
  );
  const sendData = await holdBack(page, `**/data/${region.id}.json?*`);
  await page.reload();
  await expect(page.locator('.map-frame').getByText(text.map.loading)).toBeVisible();
  await writeFile(path, visited);
  const devtools = await page.context().newCDPSession(page);
  for (const type of ['dragEnter', 'dragOver', 'drop'] as const) {
    await devtools.send('Input.dispatchDragEvent', {
      type,
      x: 200,
      y: 300,
      data: { items: [], files: [path], dragOperationsMask: 1 },
    });
  }
  sendData();
  await openSidebar(page);
  await expect(panel(page)).toContainText('Long winter');
  await expect(panel(page)).toContainText(text.save.isLive);

  // The game replaces the file, and is caught halfway at first.
  const savedAt = '2026-03-22 22:59:13';
  const later = sampleSave({ name: 'Spring', savedAt, scene: links.scene });
  await writeFile(path, later.subarray(0, 40));
  await panel(page).getByRole('button', { name: text.save.refresh }).click();
  await expect(status(page)).toHaveText(text.save.problems[SaveProblem.Unreadable]);
  await expect(panel(page)).toContainText('Long winter');
  await writeFile(path, later);
  // By itself.
  await expect(panel(page)).toContainText('Spring', { timeout: 3 * SAVE_CHECK_MILLISECONDS });
  await expect(panel(page)).toContainText(text.save.savedAt(new Date(savedAt.replace(' ', 'T'))));
  await expect(status(page)).toHaveText(text.save.counts(0, 4));
});

test('a save and its switches are still there after a reload, until it is closed', async ({
  page,
}) => {
  await openSidebar(page);
  await openSave(page, visited);
  await expect(panel(page)).toContainText(text.save.isNotLive);
  const mark = panel(page).getByRole('checkbox', { name: text.save.markEmpty(1) });
  await mark.check();

  await page.reload();
  await openSidebar(page);
  await expect(panel(page)).toContainText('Long winter');
  await expect(mark).toBeChecked();
  // A newer one takes its place.
  await openSave(page, sampleSave({ name: 'Spring' }), text.save.chooseAgain);
  await expect(panel(page)).toContainText('Spring');
  await page.reload();
  await openSidebar(page);
  await expect(panel(page)).toContainText('Spring');

  await panel(page).getByRole('button', { name: text.save.close }).click();
  const open = panel(page).getByRole('button', { name: text.save.open });
  await expect(open).toBeVisible();
  await page.reload();
  await openSidebar(page);
  await expect(open).toBeVisible();
});

test('says where saves are, and that only dragging keeps the map up to date', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openSidebar(page);
  await expect(panel(page)).toContainText(text.save.dropTitle);
  await panel(page).getByRole('button', { name: text.save.steps.copyFolder }).click();
  await expect(panel(page)).toContainText(text.save.steps.folderCopied);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(SAVE_FOLDER);

  // Once a file is chosen, one line says that it does not follow the game. The notice and the steps go.
  await openSave(page, visited);
  await expect(panel(page)).toContainText(text.save.isNotLive);
  await expect(panel(page)).not.toContainText(text.save.dropTitle);
  await expect(panel(page)).not.toContainText(text.save.steps.folder);

  // Another one can still be dropped.
  const dragged = await page.evaluateHandle(() => {
    const transfer = new DataTransfer();
    transfer.items.add(new File([], 'sandbox2'));
    return transfer;
  });
  await page.dispatchEvent('body', 'dragenter', { dataTransfer: dragged });
  await page.dispatchEvent('body', 'dragover', { dataTransfer: dragged });
  await expect(panel(page)).toContainText(text.save.dropNow);
});

test('what the player takes is marked as found and stays on the map', async ({ page }) => {
  const run = { seed: 7, scene: links.scene, doors: { 'cave-door': 'run-1' } };
  const rifle = { name: 'Rifle', x: 40, z: 50 };
  const bedroll = { name: 'BedRoll', x: 1, z: 2 };
  const before = sampleSave({
    ...run,
    savedAt: '2026-03-22 20:00:00',
    items: [rifle],
    buildings: { 'SampleHollow_run-1': { items: [bedroll] } },
  });
  const after = sampleSave({
    ...run,
    savedAt: '2026-03-22 21:00:00',
    buildings: { 'SampleHollow_run-1': {} },
  });
  await inSidebar(page, async () => {
    await openSave(page, before);
    await page.getByRole('button', { name: text.saveRun.create }).click();
  });
  await page.goto(selectionSearch(region.id, 'old-rifle'));
  const card = page.locator('.leaflet-popup-content');
  const mark = page.getByRole('checkbox', { name: text.marker.found, exact: true });
  await expect(mark).not.toBeChecked();

  // The page was opened again since the first one, so it compares with the copy that it kept.
  await inSidebar(page, () => openSave(page, after, text.save.chooseAgain));
  await page.goto(selectionSearch(region.id, 'old-rifle'));
  await expect(card).toContainText(text.save.states[SpotState.Gone]);
  await expect(mark).toBeChecked();
  await page.goto(
    selectionSearch(region.id, 'hillside-cave', { floorId: 'ground', itemId: 'bedroll' }),
  );
  await expect(mark).toBeChecked();

  // The player has the last word: without the mark it is one of the things that are not there, which are hidden.
  await mark.click();
  await expect(mark).toHaveCount(0);
});

const foundCount = (page: Page, count: number) =>
  page.getByText(text.found.bigCount(count), { exact: true });
const question = (page: Page, title: string = text.saveRun.titleKnown) =>
  page.getByRole('dialog', { name: title });
const newRun = (page: Page) => question(page, text.saveRun.titleNew);
const createRun = (page: Page) =>
  newRun(page).getByRole('button', { name: text.saveRun.create }).click();
const rifle = { name: 'Rifle', x: 40, z: 50 };
const winter = (savedAt: string, items: readonly (typeof rifle)[]) =>
  sampleSave({
    name: 'Long winter',
    fileName: 'sandbox22',
    seed: 7,
    mode: SurvivalMode.Stalker,
    scene: links.scene,
    savedAt,
    items,
  });
const spring = sampleSave({
  name: 'Spring',
  seed: 8,
  scene: links.scene,
  savedAt: '2026-03-22 20:00:00',
});

test('a save gets a run of its own, which remembers it', async ({ page }) => {
  await openSidebar(page);
  await expect(runSelect(page)).toContainText(text.runs.firstName);
  await openSave(page, winter('2026-03-22 20:00:00', [rifle]));
  // Called after the save, unless the player says otherwise.
  await expect(newRun(page).getByLabel(text.saveRun.name)).toHaveValue('Long winter');
  await expect(newRun(page)).toContainText(text.saveRun.save('Long winter', 'sandbox22'));
  await createRun(page);
  await expect(panel(page)).toContainText(text.save.file('sandbox22'));
  await expect(runSelect(page)).toContainText('Long winter');
  await expect(page.getByText(text.runs.mode(text.modes[SurvivalMode.Stalker]))).toBeVisible();
  const counts = await status(page).textContent();

  // Another game: another run, here with a name of the player's own.
  await openSave(page, spring, text.save.chooseAgain);
  const name = newRun(page).getByLabel(text.saveRun.name);
  await name.fill('');
  await expect(newRun(page).getByRole('button', { name: text.saveRun.create })).toBeDisabled();
  await name.fill('Second try');
  await name.press('Enter');
  await expect(runSelect(page)).toContainText('Second try');
  await expect(panel(page)).toContainText('Spring');

  // Each run has its own save, also after a reload. The first run never had one.
  await choose(runSelect(page), 'Long winter');
  await expect(panel(page)).toContainText('Long winter');
  await page.reload();
  await openSidebar(page);
  await expect(panel(page)).toContainText('Long winter');
  await expect(status(page)).toHaveText(counts ?? '');
  await choose(runSelect(page), text.runs.firstName);
  await expect(panel(page).getByRole('button', { name: text.save.open })).toBeVisible();
});

test('the run that a save was opened in before is called after it', async ({ page }) => {
  // As it was stored when there was one save for all runs.
  await page.evaluate(
    async ({ content, database, store, name }) => {
      const { buffer } = Uint8Array.from(content);
      await new Promise<void>((resolve, reject) => {
        const opening = indexedDB.open(database);
        opening.onupgradeneeded = () => opening.result.createObjectStore(store);
        opening.onerror = () => reject(opening.error);
        opening.onsuccess = () => {
          const transaction = opening.result.transaction(store, 'readwrite');
          transaction.objectStore(store).put({ content: buffer }, name);
          transaction.oncomplete = () => {
            opening.result.close();
            resolve();
          };
        };
      });
    },
    {
      content: [...winter('2026-03-22 20:00:00', [rifle])],
      database: KEPT_FILES_DATABASE,
      store: KEPT_FILES_STORE,
      name: KEPT_SAVE,
    },
  );
  await page.reload();
  await openSidebar(page);
  await expect(panel(page)).toContainText('Long winter');
  await expect(runSelect(page)).toContainText('Long winter');
  await expect(page.getByText(text.runs.mode(text.modes[SurvivalMode.Stalker]))).toBeVisible();
  await runSelect(page).click();
  // And the one for exploring.
  await expect(page.getByRole('option')).toHaveCount(2);
});

test('asks where a save goes that has a run already', async ({ page }) => {
  await openSidebar(page);
  await openSave(page, winter('2026-03-22 20:00:00', [rifle]));
  await createRun(page);
  await expect(runSelect(page)).toContainText('Long winter');
  await choose(runSelect(page), text.runs.firstName);
  const later = winter('2026-03-22 21:00:00', []);

  // Nothing happens without an answer.
  await openSave(page, later);
  await question(page).getByRole('button', { name: text.saveRun.cancel }).click();
  await expect(runSelect(page)).toContainText(text.runs.firstName);
  await expect(panel(page).getByRole('button', { name: text.save.open })).toBeVisible();

  // Its own run knows what was there before.
  await openSave(page, later);
  await question(page)
    .getByRole('button', { name: text.saveRun.switchTo('Long winter') })
    .click();
  await expect(runSelect(page)).toContainText('Long winter');
  await expect(foundCount(page, 1)).toBeAttached();
  // In its own run there is nothing to ask.
  await openSave(page, winter('2026-03-22 22:00:00', []), text.save.chooseAgain);
  await expect(question(page)).toHaveCount(0);

  await choose(runSelect(page), text.runs.firstName);
  await openSave(page, later);
  await question(page).getByRole('button', { name: text.saveRun.create }).click();
  await expect(runSelect(page)).toContainText('Long winter (2)');
  await expect(foundCount(page, 0)).toBeAttached();
});

test('a building is known before the player was outdoors in the region', async ({ page }) => {
  await inSidebar(page, async () => {
    // Both caves lead there. The bedroll is gone.
    await openSave(page, sampleSave({ buildings: { SampleHollow: {} } }));
    await expect(status(page)).toHaveText(text.save.onlyInside(region.name, 0, 2));
  });
  await expectMarkers(page, region.markers.length);
  await page.goto(selectionSearch(region.id, 'hillside-cave'));
  await expect(page.locator('.leaflet-popup-content')).toContainText(text.interior.contents(2, 1));
});

test('a region that the player was never in stays as it is', async ({ page }) => {
  await inSidebar(page, async () => {
    await openSave(page, sampleSave({}));
    await expect(status(page)).toHaveText(text.save.notVisited(region.name));
  });
  await expectMarkers(page, region.markers.length);
});

for (const [problem, content] of [
  [SaveProblem.Unreadable, Buffer.from('not a save')],
  [SaveProblem.TooLarge, Buffer.alloc(MAX_SAVE_BYTES + 1)],
] as const) {
  test(`a file that cannot be used changes nothing: ${problem}`, async ({ page }) => {
    await inSidebar(page, async () => {
      await openSave(page, content);
      await expect(status(page)).toHaveText(text.save.problems[problem]);
    });
    await expectMarkers(page, region.markers.length);
  });
}

test('what a save needs is only loaded with a save', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', (request) => asked.push(request.url()));
  const links = () => asked.filter((url) => url.includes(`/data/${region.id}.save.json`)).length;
  await page.reload();
  await expectMarkers(page, region.markers.length);
  expect(links()).toBe(0);
  await inSidebar(page, async () => {
    await openSave(page, visited);
    await expect(status(page)).toHaveText(text.save.counts(3, 6));
  });
  expect(links()).toBe(1);
});
