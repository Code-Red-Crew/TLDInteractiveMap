import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { SITE_SUMMARY_SLOT } from '../constants/pages';
import { SITE_URL } from '../constants/url';
import { pagesText } from '../text_resources/pages';
import { regionPage, sitemap, withSiteSummary } from './searchPages';

const html = readFileSync('index.html', 'utf8');
const lake = { id: 'lake', name: 'Lake' };
const lakeUrl = `${SITE_URL}lake/`;

test('gives a region its own title, description and address', () => {
  const page = regionPage(withSiteSummary(html, [lake]), lake);
  const { title, description } = pagesText.region('Lake');
  expect(page).toContain(`<title>${title}</title>`);
  expect(page).toContain(`<p>${description}</p>`);
  expect(page).toContain(`<link rel="canonical" href="${lakeUrl}" />`);
  expect(page).not.toContain(pagesText.home.title);
  expect(page).not.toContain(pagesText.home.description);
  // The preview image is shared by all pages.
  expect(page).toContain(`${SITE_URL}social-preview.png`);
});

test('links to every region', () => {
  const page = withSiteSummary(html, [lake]);
  expect(page).toContain(`<a href="${lakeUrl}">${pagesText.regionLink('Lake')}</a>`);
  expect(page).not.toContain(SITE_SUMMARY_SLOT);
});

test('refuses a page without the expected text', () => {
  expect(() => regionPage('<title>Other</title>', lake)).toThrow(pagesText.home.title);
});

test('lists the home page and every region in the sitemap', () => {
  const urls = [...sitemap([lake]).matchAll(/<loc>(.+?)<\/loc>/g)].map(([, url]) => url);
  expect(urls).toEqual([SITE_URL, lakeUrl]);
});
