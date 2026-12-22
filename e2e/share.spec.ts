import { deflateRawSync } from 'node:zlib';
import type { Page } from '@playwright/test';
import { SHARE_PREFIX, SHARE_VERSION } from '../src/constants/share';
import region from './regions/sample-region.json' with { type: 'json' };
import { DrawingColor } from '../src/enums/DrawingColor';
import { EditorKind } from '../src/enums/EditorKind';
import { MarkerType } from '../src/enums/MarkerType';
import { ShareProblem } from '../src/enums/ShareProblem';
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { clickMap } from './mapActions';
import { clickMarkerAt, expectMarkers } from './markers';
import { openSidebar } from './sidebar';
import { skipWelcome } from './welcome';

const routes = (page: Page) => page.locator('path.route');
const received = (page: Page) => page.getByRole('dialog', { name: text.share.receivedTitle });
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

const share = {
  version: SHARE_VERSION,
  regionId: region.id,
  markers: [{ type: MarkerType.Cave, name: 'Secret cave', x: 600, y: 1250 }],
  routes: [
    {
      name: 'Way home',
      color: DrawingColor.Green,
      points: [
        { x: 200, y: 1300 },
        { x: 600, y: 1300 },
      ],
    },
  ],
  areas: [],
};
const hash = (data: object) =>
  SHARE_PREFIX + deflateRawSync(JSON.stringify(data)).toString('base64url');

/** Opens a link as if it came from a chat. Changing only the hash would not load the page. */
async function openLink(page: Page, data: object) {
  await page.goto('about:blank');
  await page.goto(`./${hash(data)}`);
  await expect(received(page)).toBeVisible();
}

test('a friend can open the link and add what it holds', async ({ page, context, browser }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  for (const name of ['My rifle', 'Not for you']) {
    await button(page, text.editor.add).click();
    await clickMap(page, name === 'My rifle' ? 0.3 : 0.5, 0.88);
    const form = page.getByRole('dialog', { name: text.editor.titles[EditorKind.NewMarker] });
    await form.getByLabel(text.editor.name, { exact: true }).fill(name);
    await form.getByRole('button', { name: text.editor.save }).click();
    await button(page, text.marker.close).click();
  }

  await openSidebar(page);
  await button(page, text.share.open).click();
  const dialog = page.getByRole('dialog', { name: text.share.title });
  await dialog.getByRole('checkbox', { name: 'Not for you' }).uncheck();
  await dialog.getByRole('button', { name: text.share.copy }).click();
  await expect(dialog.getByRole('status')).toHaveText(text.share.copied);
  const link = await page.evaluate(() => navigator.clipboard.readText());

  const friendContext = await browser.newContext();
  await skipWelcome(friendContext);
  const friend = await friendContext.newPage();
  await friend.goto(link);
  await expect(received(friend)).toContainText('My rifle');
  await expect(received(friend)).not.toContainText('Not for you');
  await expectMarkers(friend, region.markers.length);
  await received(friend)
    .getByRole('button', { name: text.share.addTo(text.runs.firstName) })
    .click();
  await expectMarkers(friend, region.markers.length + 1);

  // Not offered again, and still there.
  await friend.reload();
  await expectMarkers(friend, region.markers.length + 1);
  await expect(received(friend)).toBeHidden();
  expect(friend.url()).not.toContain('#');
  await friendContext.close();
});

test('nothing is added when the player declines', async ({ page }) => {
  await openLink(page, share);
  await button(page, text.share.decline).click();
  await expect(received(page)).toBeHidden();
  await page.goto(selectionSearch(region.id));
  await expectMarkers(page, region.markers.length);
  await expect(routes(page)).toHaveCount(0);
});

test('Escape counts as declining', async ({ page }) => {
  await openLink(page, share);
  await page.keyboard.press('Escape');
  await expect(received(page)).toBeHidden();
  // The address is cleared once the dialog reports that it closed, a moment after it hides.
  await expect(page).not.toHaveURL(/#/);
  await expect(routes(page)).toHaveCount(0);
});

test('can be added to all runs', async ({ page }) => {
  await openLink(page, share);
  await received(page).getByRole('checkbox', { name: text.editor.inAllRuns }).check();
  await button(page, text.share.addToAll).click();
  await expectMarkers(page, region.markers.length + 1);
  await expect(routes(page)).toHaveCount(1);
});

test('names in a link are shown as text, never as code', async ({ page }) => {
  const name = '<img src=x onerror="window.hacked=1">';
  await openLink(page, { ...share, markers: [{ ...share.markers[0], name }] });
  await expect(received(page)).toContainText(name);
  await button(page, text.share.addTo(text.runs.firstName)).click();
  await clickMarkerAt(page, { x: 600, y: 1250 });
  await expect(page.locator('.leaflet-popup-content')).toContainText(name);
  expect(await page.evaluate(() => 'hacked' in window)).toBe(false);
});

for (const [name, data, message] of [
  ['a newer version', { ...share, version: 99 }, text.share.problems[ShareProblem.Newer]],
  ['other data', { hello: 1 }, text.share.problems[ShareProblem.Damaged]],
  ['an unknown map', { ...share, regionId: 'nope' }, text.share.unknownRegion],
] as const) {
  test(`explains a link that cannot be used: ${name}`, async ({ page }) => {
    await openLink(page, data);
    await expect(received(page)).toContainText(message);
    await received(page).getByRole('button', { name: text.editor.close }).click();
    await expect(received(page)).toBeHidden();
  });
}
