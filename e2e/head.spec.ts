import { expect, test } from './fixtures';

/** Loads an image of the tested site in the page and returns its size. */
const imageSize = (src: string) =>
  new Promise<[number, number]>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve([image.naturalWidth, image.naturalHeight]);
    image.onerror = () => reject(new Error(`Cannot load ${src}`));
    image.src = src;
  });

test('the tab icons load', async ({ page }) => {
  for (const rel of ['icon', 'apple-touch-icon']) {
    const href = await page.locator(`link[rel="${rel}"]`).getAttribute('href');
    const [width, height] = await page.evaluate(imageSize, href ?? '');
    expect(width).toBeGreaterThan(0);
    expect(width).toBe(height);
  }
});

test('shared links have a preview with an image of the stated size', async ({ page }) => {
  const meta = async (property: string) =>
    (await page.locator(`meta[property="og:${property}"]`).getAttribute('content')) ?? '';

  expect(await meta('title')).toBe(await page.title());
  expect(await meta('description')).toContain('Fan-made');

  const image = new URL(await meta('image'));
  expect(image.protocol).toBe('https:');
  // The address is that of the live site; load the same path from the tested one.
  const size = await page.evaluate(imageSize, image.pathname);
  expect(size).toEqual([Number(await meta('image:width')), Number(await meta('image:height'))]);
});
