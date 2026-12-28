import { expect, test } from './fixtures';
import { mapImageBox } from './mapActions';

// Only here, React adds and removes every part of the map once more, as it does when a part is replaced.
// The fixture fails the test if a part that is gone still reacts to the zoom.
test('parts of the map that were removed do not react to a zoom', async ({ page }) => {
  const before = await mapImageBox(page);
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect.poll(async () => (await mapImageBox(page)).width).toBeGreaterThan(before.width);
  await expect(page.locator('.map')).not.toHaveClass(/is-gliding/);
});

// The development server sends the styles with the code, so here the first screen shows without them.
test('the first loading screen has its look before the styles arrive', async ({ page }) => {
  await page.route('**/src/main.tsx*', () => {});
  await page.goto('./', { waitUntil: 'commit' });
  const lines = page.locator('.page-loading svg');
  await expect(lines).toBeVisible();
  await expect(lines).toHaveCSS('fill', 'none');
  await expect(lines).toHaveCSS('width', '96px');
});
