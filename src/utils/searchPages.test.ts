import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { PREVIEW_IMAGE, SITE_SUMMARY_SLOT } from '../constants/pages';
import { SITE_URL } from '../constants/url';
import { MarkerType } from '../enums/MarkerType';
import { pagesText } from '../text_resources/pages';
import { regionPage, sitemap, textSitemap, withSiteSummary } from './searchPages';

const html = readFileSync('index.html', 'utf8');
const lake = {
  id: 'lake',
  name: 'Lake',
  image: { src: 'maps/lake.webp', width: 10, height: 10 },
  markers: [
    { id: 'camp', type: MarkerType.Campfire, name: 'Camp', x: 1, y: 1 },
    {
      id: 'tunnel',
      type: MarkerType.RegionTransition,
      name: 'Tunnel',
      leadsTo: [{ region: 'hill', name: 'Hill', through: [] }],
      x: 2,
      y: 2,
    },
  ],
  places: [
    { name: 'Old Camp', x: 1, y: 1 },
    { name: 'North Pier', x: 2, y: 2 },
  ],
};
const lakeUrl = `${SITE_URL}lake/`;

test('gives a region its own title, description and address', () => {
  const page = regionPage(withSiteSummary(html, [lake]), lake);
  const { title, description } = pagesText.region('Lake', 2);
  expect(page).toContain(`<title>${title}</title>`);
  expect(page).toContain(`<p>${description}</p>`);
  expect(page).toContain(`<link rel="canonical" href="${lakeUrl}" />`);
  expect(page).not.toContain(pagesText.home.title);
  expect(page).not.toContain(pagesText.home.description);
});

test('shows the map of a region in link previews and without scripts', () => {
  const page = regionPage(withSiteSummary(html, [lake]), lake);
  expect(page).toContain(`content="${SITE_URL}maps/lake.webp"`);
  expect(page).toContain(`content="${pagesText.regionLink('Lake')}"`);
  expect(page).toContain('<img src="../maps/lake.webp"');
  // They would be those of another picture.
  expect(page).not.toContain(PREVIEW_IMAGE.src);
  expect(page).not.toContain('og:image:width');
  expect(page).not.toContain('og:image:height');
});

test('says where the exits of a region lead', () => {
  const home = withSiteSummary(html, [lake]);
  expect(regionPage(home, lake)).toContain(`<p>${pagesText.exits(['Hill'])}</p>`);
  expect(regionPage(home, { ...lake, markers: [] })).not.toContain(pagesText.exits([]));
});

test('says that a region lies under the home page', () => {
  const page = regionPage(withSiteSummary(html, [lake]), lake);
  const [, json = ''] = /<script type="application\/ld\+json">(.+?)<\/script>/.exec(page) ?? [];
  const { itemListElement } = JSON.parse(json);
  expect(itemListElement).toMatchObject([
    { position: 1, name: pagesText.siteName, item: SITE_URL },
    { position: 2, name: 'Lake', item: lakeUrl },
  ]);
});

test('names the places of a region only on its own page', () => {
  const home = withSiteSummary(html, [lake]);
  const places = pagesText.places(['Old Camp', 'North Pier']);
  expect(regionPage(home, lake)).toContain(`<p>${places}</p>`);
  expect(home).not.toContain(places);
  expect(regionPage(home, { ...lake, places: [] })).not.toContain(pagesText.places([]));
});

test('links to every region', () => {
  const page = withSiteSummary(html, [lake]);
  expect(page).toContain(`<a href="${lakeUrl}">${pagesText.regionLink('Lake')}</a>`);
  expect(page).not.toContain(SITE_SUMMARY_SLOT);
});

test('refuses a page without the expected text', () => {
  expect(() => regionPage('<title>Other</title>', lake)).toThrow(pagesText.home.title);
});

test('lists the map image of a region in the sitemap', () => {
  expect(sitemap([lake])).toContain(`<image:loc>${SITE_URL}maps/lake.webp</image:loc>`);
});

test('lists the home page and every region in the sitemap', () => {
  const urls = [...sitemap([lake]).matchAll(/<loc>(.+?)<\/loc>/g)].map(([, url]) => url);
  expect(urls).toEqual([SITE_URL, lakeUrl]);
});

test('lists the same pages as plain text', () => {
  expect(textSitemap([lake])).toBe(`${SITE_URL}\n${lakeUrl}\n`);
});
