import region from './regions/sample-region.json' with { type: 'json' };
import { SITEMAP_FILES, TEXT_SITEMAP_FILE } from '../src/constants/pages';
import { SITE_URL } from '../src/constants/url';
import { MarkerType } from '../src/enums/MarkerType';
import { en } from '../src/text_resources/en';
import { pagesText } from '../src/text_resources/pages';
import { selectionSearch } from '../src/utils/selection';
import { expect, test } from './fixtures';
import { openSidebar } from './sidebar';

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

test('can be put on the home screen', async ({ page }) => {
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const address = new URL(href ?? '', page.url()).href;
  const manifest = await (await page.request.get(address)).json();
  expect(manifest.display).toBe('standalone');
  expect(new URL(manifest.start_url, address).pathname).toBe('/TLDInteractiveMap/');
  for (const { src, sizes } of manifest.icons) {
    const [width, height] = await page.evaluate(imageSize, new URL(src, address).href);
    expect(`${width}x${height}`).toBe(sizes);
  }
});

test('shared links have a preview with an image of the stated size', async ({ page }) => {
  await page.goto('./');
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

test('every region has a page for search engines, which opens its map', async ({ page }) => {
  const response = await page.goto(`${region.id}/`);
  const html = await response?.text();
  const { title, description } = pagesText.region(region.name, region.markers.length);
  expect(html).toContain(`<title>${title}</title>`);
  expect(html).toContain(description);
  expect(html).toContain(`<link rel="canonical" href="${SITE_URL}${region.id}/"`);
  expect(html).toContain(`content="${SITE_URL}${region.image.src}"`);

  await expect(page).toHaveURL(new RegExp(`/TLDInteractiveMap/\\${selectionSearch(region.id)}$`));
  await expect(page).toHaveTitle(title);
  await expect(page.locator('img.leaflet-image-layer').first()).toBeVisible();
});

test('the title follows the open region', async ({ page }) => {
  await expect(page).toHaveTitle(pagesText.region(region.name, region.markers.length).title);
  await page.goto('./');
  await expect(page).toHaveTitle(pagesText.home.title);
});

test('the running app says what the page is and links to the regions', async ({ page }) => {
  const { title, description } = pagesText.region(region.name, region.markers.length);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
  await openSidebar(page);
  await expect(page.getByText(description)).toBeVisible();
  await expect(
    page.getByText(pagesText.places(region.places.map(({ name }) => name))),
  ).toBeVisible();
  // What is on the map, and where its exits lead.
  await expect(page.locator('.about-map')).toContainText(`${en.types[MarkerType.Cave]} 1`);
  await expect(page.getByText(pagesText.exits(['Mystery Lake', 'Sample Coast']))).toBeVisible();

  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(pagesText.home.title);
  await openSidebar(page);
  await page.getByRole('link', { name: pagesText.regionLink(region.name) }).click();
  await expect(page).toHaveTitle(title);
});

test('the sitemap lists pages that exist', async ({ page, baseURL }) => {
  const sitemap = await (await page.request.get('sitemap.xml')).text();
  const urls = [...sitemap.matchAll(/<loc>(.+?)<\/loc>/g)].flatMap(([, url]) => url ?? []);
  expect(urls).toContain(`${SITE_URL}${region.id}/`);
  const images = [...sitemap.matchAll(/<image:loc>(.+?)<\/image:loc>/g)].flatMap(
    ([, url]) => url ?? [],
  );
  expect(images).toHaveLength(urls.length - 1);
  for (const url of images) {
    const response = await page.request.get(url.replace(SITE_URL, baseURL ?? ''));
    expect(response.headers()['content-type']).toContain('image/');
  }
  for (const url of urls) {
    const html = await (await page.request.get(url.replace(SITE_URL, baseURL ?? ''))).text();
    expect(html).toContain(`<link rel="canonical" href="${url}"`);
  }
});

test('the sitemap has a second name for Google', async ({ page }) => {
  const [first, second] = await Promise.all(
    SITEMAP_FILES.map(async (file) => {
      const response = await page.request.get(file);
      expect(response.headers()['content-type']).toContain('xml');
      return response.text();
    }),
  );
  expect(second).toContain('<urlset');
  expect(second).toBe(first);
});

test('the sitemap is there as plain text too', async ({ page }) => {
  const response = await page.request.get(TEXT_SITEMAP_FILE);
  expect(response.headers()['content-type']).toContain('text/plain');
  const urls = (await response.text()).trimEnd().split('\n');
  const sitemap = await (await page.request.get(SITEMAP_FILES[0])).text();
  expect(urls).toEqual([...sitemap.matchAll(/<loc>(.+?)<\/loc>/g)].map(([, url]) => url));
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('says what the site is and links to the regions', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(pagesText.home.title);
    await expect(page.getByRole('link', { name: region.name })).toBeVisible();

    await page.goto(`${region.id}/`);
    // By class: `getByText` skips everything inside <noscript>.
    await expect(page.locator('.no-script')).toContainText(
      pagesText.places(region.places.map(({ name }) => name)),
    );
    const picture = page.locator('.no-script img');
    await expect(picture).toHaveAttribute('alt', pagesText.regionLink(region.name));
    const response = await page.request.get(
      new URL((await picture.getAttribute('src')) ?? '', page.url()).href,
    );
    expect(response.headers()['content-type']).toContain('image/');
  });
});
