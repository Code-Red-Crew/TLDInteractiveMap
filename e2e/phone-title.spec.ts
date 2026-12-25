import { gameRegions } from './gameRegions';
import { en as text } from '../src/text_resources/en';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';

const longest = gameRegions.toSorted((a, b) => b.name.length - a.name.length)[0];

test('the longest name of a region is not cut off on a phone', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Only phones have the bar with the name.');
  await page.goto(selectionSearch(longest?.id ?? ''));
  const title = page.locator('.summary-region');
  await expect(title).toHaveText(longest?.name ?? '');
  await expect(page.getByText(text.found.shortCount(0, 0))).toHaveCount(0);
  const room = await title.evaluate((element) => element.clientWidth - element.scrollWidth);
  expect(room).toBeGreaterThanOrEqual(0);
});
