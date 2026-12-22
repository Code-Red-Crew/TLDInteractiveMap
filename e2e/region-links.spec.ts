import mountainTown from '../src/data/regions/mountain-town.json' with { type: 'json' };
import mysteryLake from '../src/data/regions/mystery-lake.json' with { type: 'json' };
import pleasantValley from '../src/data/regions/pleasant-valley.json' with { type: 'json' };
import region from './regions/sample-region.json' with { type: 'json' };
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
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

for (const neighbour of [pleasantValley, mountainTown]) {
  test(`the way from ${neighbour.name} to ${mysteryLake.name} leads to the exit on the other side`, async ({
    page,
  }) => {
    const exitTo = (
      { markers }: { markers: { id: string; leadsTo?: { region: string }[] }[] },
      id: string,
    ) => markers.find(({ leadsTo }) => leadsTo?.some((to) => to.region === id))?.id;
    const start = exitTo(neighbour, mysteryLake.id);
    await page.goto(selectionSearch(neighbour.id, start));
    const card = page.locator('.leaflet-popup-content');
    await card.getByRole('button', { name: text.connections.open(mysteryLake.name) }).click();
    await expect(page).toHaveURL(new RegExp(`marker=${exitTo(mysteryLake, neighbour.id)}$`));
    await card.getByRole('button', { name: text.connections.open(neighbour.name) }).click();
    await expect(page).toHaveURL(new RegExp(`marker=${start}$`));
  });
}

test('the overview lists the regions and opens their exits', async ({ page }) => {
  await openSidebar(page);
  await page.getByRole('button', { name: text.connections.title }).click();
  const overview = page.getByRole('dialog', { name: text.connections.title });
  await expect(overview.getByRole('heading', { level: 3 })).toHaveCount(4);
  await overview
    .getByRole('region', { name: region.name })
    .getByRole('button', { name: 'East tunnel' })
    .click();
  await expect(overview).toBeHidden();
  await expect(page).toHaveURL(/marker=east-tunnel/);
  await expect(page.locator('.leaflet-popup-content')).toBeInViewport({ ratio: 1 });
});
