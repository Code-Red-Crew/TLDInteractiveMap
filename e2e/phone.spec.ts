import { en as text } from '../src/text_resources/en';
import { expect, test } from './fixtures';
import { sidebarToggle } from './sidebar';

test.skip(({ isMobile }) => !isMobile, 'The panel exists only on small screens');

test('the map fills the screen, with search on top, until the panel is opened', async ({
  page,
}) => {
  const screen = page.viewportSize();
  const map = await page.locator('.map').boundingBox();
  if (!screen || !map) throw new Error('The map is not visible');
  expect(map.width).toBe(screen.width);
  expect(map.height).toBeGreaterThan(screen.height * 0.85);

  await expect(page.getByRole('combobox', { name: text.search.label })).toBeInViewport();
  const content = page.getByRole('checkbox', { name: text.found.hide });
  await expect(content).toBeHidden();
  await sidebarToggle(page).click();
  await expect(content).toBeInViewport();
  await sidebarToggle(page).click();
  await expect(content).toBeHidden();
});

test('the panel opens and closes with a swipe', async ({ page, context }) => {
  const header = page.locator('.sidebar > header');
  // Playwright can only tap, so send the touch events to the browser directly.
  const browser = await context.newCDPSession(page);
  const swipe = async (distance: number) => {
    const box = await header.boundingBox();
    if (!box) throw new Error('The panel header is not visible');
    const x = box.x + 20;
    const y = box.y + 10;
    await browser.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (const part of [0.25, 0.5, 0.75, 1]) {
      const touchPoints = [{ x, y: y + distance * part }];
      await browser.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints });
    }
    await browser.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };

  await swipe(-100);
  await expect(sidebarToggle(page)).toHaveAttribute('aria-expanded', 'true');
  // Let it finish sliding up before grabbing it again.
  await page.waitForTimeout(300);
  await swipe(100);
  await expect(sidebarToggle(page)).toHaveAttribute('aria-expanded', 'false');
});

test('choosing a search result closes the panel and shows the marker', async ({ page }) => {
  await sidebarToggle(page).click();
  await expect(sidebarToggle(page)).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('combobox', { name: text.search.label }).fill('deer clearing');
  await page.getByRole('listbox', { name: text.search.label }).getByRole('option').click();

  await expect(sidebarToggle(page)).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('.leaflet-popup-content')).toBeInViewport({ ratio: 1 });
});

test('the keyboard reaches the panel button first, then its content', async ({ page }) => {
  await page.keyboard.press('Tab');
  await expect(sidebarToggle(page)).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: text.nav.runs, exact: true })).toBeFocused();
});

test('the menu button on the map opens the panel', async ({ page }) => {
  await page.getByRole('button', { name: text.sidebar.menu }).click();
  await expect(sidebarToggle(page)).toHaveAttribute('aria-expanded', 'true');
});
