// With the extensions: the build reads this file, see vite.config.ts.
import { PREVIEW_IMAGE, SITE_SUMMARY_SLOT } from '../constants/pages.ts';
import { SITE_URL } from '../constants/url.ts';
import type { Region } from '../data/schema.ts';
import { pagesText } from '../text_resources/pages.ts';
import { namesBehind } from './connections.ts';

type NamedRegion = Pick<Region, 'id' | 'name'>;
type MappedRegion = Pick<Region, 'id' | 'image'>;

/** Full address of the page that search engines list for a region. */
const regionUrl = ({ id }: Pick<Region, 'id'>) => `${SITE_URL}${id}/`;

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

/** Tells search engines that the page of a region lies under the home page. Google shows it as the path of a result. */
function breadcrumbs(region: NamedRegion): string {
  const steps = [
    { name: pagesText.siteName, item: SITE_URL },
    { name: region.name, item: regionUrl(region) },
  ];
  const data = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: steps.map((step, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      ...step,
    })),
  };
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
}

/** The home page with the title, description, address, map picture and place names of a region. */
export function regionPage(
  html: string,
  region: NamedRegion & Pick<Region, 'image' | 'places' | 'markers'>,
): string {
  const { home } = pagesText;
  const page = pagesText.region(region.name, region.markers.length);
  const summary = `<p>${page.description}</p>`;
  const alt = pagesText.regionLink(region.name);
  const { src, width, height } = region.image;
  // Only seen without scripts. The page lies one folder below the images.
  const picture = `<img src="../${src}" alt="${alt}" width="${width}" height="${height}" />`;
  const places = region.places.map(({ name }) => name);
  const neighbours = namesBehind(region.markers);
  const details = [
    ...(places.length > 0 ? [pagesText.places(places)] : []),
    ...(neighbours.length > 0 ? [pagesText.exits(neighbours)] : []),
  ].map((detail) => `<p>${detail}</p>`);
  return [
    [home.title, page.title] as const,
    [home.description, page.description] as const,
    [`"${SITE_URL}"`, `"${regionUrl(region)}"`] as const,
    ['</head>', `${breadcrumbs(region)}</head>`] as const,
    [summary, [summary, picture, ...details].join('')] as const,
    [`${SITE_URL}${PREVIEW_IMAGE.src}`, `${SITE_URL}${src}`] as const,
    [PREVIEW_IMAGE.alt, alt] as const,
    // The size of the shared picture. Left out for a map: its file can be smaller than the map.
    ...PREVIEW_IMAGE.sizeTags.map((tag) => [tag, ''] as const),
  ].reduce((result, [from, to]) => replaceText(result, from, to), html);
}

/** The address of every page for search engines, one on each line. */
export const textSitemap = (regions: readonly Pick<Region, 'id'>[]) =>
  [SITE_URL, ...regions.map(regionUrl), ''].join('\n');

/** The list of pages for search engines, with the map images for image search. */
export function sitemap(regions: readonly MappedRegion[]): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    `  <url><loc>${SITE_URL}</loc></url>`,
    ...regions.map(
      (region) =>
        `  <url><loc>${regionUrl(region)}</loc><image:image><image:loc>${SITE_URL}${region.image.src}</image:loc></image:image></url>`,
    ),
    '</urlset>',
    '',
  ].join('\n');
}
