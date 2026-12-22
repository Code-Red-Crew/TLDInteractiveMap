// With the extensions: the build reads this file, see vite.config.ts.
import { SITE_SUMMARY_SLOT } from '../constants/pages.ts';
import { SITE_URL } from '../constants/url.ts';
import type { Region } from '../data/schema.ts';
import { pagesText } from '../text_resources/pages.ts';

type NamedRegion = Pick<Region, 'id' | 'name'>;

/** Full address of the page that search engines list for a region. */
const regionUrl = ({ id }: NamedRegion) => `${SITE_URL}${id}/`;

function replaceText(html: string, from: string, to: string): string {
  if (!html.includes(from)) throw new Error(`index.html does not contain: ${from}`);
  return html.replaceAll(from, () => to);
}

/** Adds what the site is and links to the regions, for visitors and search engines that do not run scripts. */
export function withSiteSummary(html: string, regions: readonly NamedRegion[]): string {
  const links = regions.map(
    (region) => `<li><a href="${regionUrl(region)}">${pagesText.regionLink(region.name)}</a></li>`,
  );
  const summary = `<p>${pagesText.home.description}</p><ul>${links.join('')}</ul>`;
  return replaceText(html, SITE_SUMMARY_SLOT, summary);
}

/** The home page with the title, description and address of a region. */
export function regionPage(html: string, region: NamedRegion): string {
  const { home } = pagesText;
  const page = pagesText.region(region.name);
  return [
    [home.title, page.title] as const,
    [home.description, page.description] as const,
    [`"${SITE_URL}"`, `"${regionUrl(region)}"`] as const,
  ].reduce((result, [from, to]) => replaceText(result, from, to), html);
}

/** The list of pages for search engines. */
export function sitemap(regions: readonly NamedRegion[]): string {
  const urls = [SITE_URL, ...regions.map(regionUrl)];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((url) => `  <url><loc>${url}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
}
