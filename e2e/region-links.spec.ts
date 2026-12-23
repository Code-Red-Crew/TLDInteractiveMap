import region from './regions/sample-region.json' with { type: 'json' };
import type { Region } from '../src/data/schema';
import { en as text } from '../src/text_resources/en';
import { arrivalExit } from '../src/utils/connections';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { gameRegions, REGION_COUNT } from './gameRegions';
import { sampleMarker } from './markers';
import { openSidebar } from './sidebar';

const [open, closed] = sampleMarker('east-tunnel').leadsTo ?? [];
if (!open || !closed) throw new Error('The sample exit does not lead anywhere');

test('an exit opens the region behind it, or says that it has no map yet', async ({ page }) => {
  await page.goto(selectionSearch(region.id, 'east-tunnel'));
  const card = page.locator('.leaflet-popup-content');
  await expect(card).toContainText(text.connections.through(open.through));
  await expect(card).toContainText(text.connections.noMap(closed.name));
  await expect(card.getByRole('button', { name: text.connections.open(closed.name) })).toHaveCount(
    0,
  );

  await card.getByRole('button', { name: text.connections.open(open.name) }).click();
  await expect(page).toHaveURL(new RegExp(`region=${open.region}`));
});

const exitsOf = ({ markers }: Region) =>
  markers.flatMap(({ id, name, leadsTo }) => (leadsTo ? [{ id, name, leadsTo }] : []));

for (const start of gameRegions) {
  // The first of its exits that leads to another map of the site.
  const [way] = exitsOf(start).flatMap((exit) =>
    exit.leadsTo.flatMap((connection) =>
      gameRegions
        .filter(({ id }) => id === connection.region)
        .map((neighbour) => ({ exit, connection, neighbour })),
    ),
  );
  if (!way) continue;
  const { exit, connection, neighbour } = way;

  test(`the way from ${start.name} to ${neighbour.name} leads to the exit on the other side`, async ({
    page,
  }) => {
    const arrival = arrivalExit(start.id, connection, exitsOf(neighbour));
    await page.goto(selectionSearch(start.id, exit.id));
    const card = page.locator('.leaflet-popup-content');
    await card.getByRole('button', { name: text.connections.open(neighbour.name) }).click();
    await expect(page).toHaveURL(new RegExp(`marker=${arrival?.id}$`));
    await card.getByRole('button', { name: text.connections.open(start.name) }).click();
    await expect(page).toHaveURL(new RegExp(`region=${start.id}&marker=`));
  });
}

test('the overview lists the regions and opens their exits', async ({ page }) => {
  await openSidebar(page);
  await page.getByRole('button', { name: text.connections.title }).click();
  const overview = page.getByRole('dialog', { name: text.connections.title });
  await expect(overview.getByRole('heading', { level: 3 })).toHaveCount(REGION_COUNT);
  await overview
    .getByRole('region', { name: region.name })
    .getByRole('button', { name: 'East tunnel' })
    .click();
  await expect(overview).toBeHidden();
  await expect(page).toHaveURL(/marker=east-tunnel/);
  await expect(page.locator('.leaflet-popup-content')).toBeInViewport({ ratio: 1 });
});
