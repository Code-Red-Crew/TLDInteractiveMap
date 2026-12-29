/** Where `index.html` gets its description and the links to the pages of the regions. */
export const SITE_SUMMARY_SLOT = '<!-- site summary -->';

/**
 * Names of the list of pages for search engines. Google can go on saying that it could not fetch an address, without
 * trying it again, so the list has a second name to give to Google. The first is the one that others look for.
 */
export const SITEMAP_FILES = ['sitemap.xml', 'sitemap_index.xml'] as const;

/** The same pages as plain text, which Google reads too: an address on each line, without the map images. */
export const TEXT_SITEMAP_FILE = 'sitemap.txt';

/** The picture for shared links in `index.html`. The pages of the regions show their map instead. */
export const PREVIEW_IMAGE = {
  src: 'social-preview.jpg',
  alt: 'A paper map of Mystery Lake with markers for shelters, wildlife and a route',
  sizeTags: [
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
  ],
} as const;

/** Look of the legal notice. It has no stylesheet or fonts of its own to load. The colours are those of `global.css`. */
export const LEGAL_PAGE_STYLE = `
  :root { color-scheme: dark; background: #161d22; color: #e4ddcf; font: 1rem/1.6 system-ui, sans-serif; }
  body { margin: 0; }
  main { max-width: 42rem; margin: 0 auto; padding: 1.5rem 1.25rem 3rem; overflow-wrap: anywhere; }
  h1 { margin: 1rem 0 0; font-size: 1.9rem; line-height: 1.2; }
  h2 { margin: 2rem 0 0; font-size: 1.2rem; }
  p, ul { margin: 0.6rem 0 0; }
  ul { padding-left: 1.25rem; }
  li { margin-top: 0.25rem; }
  a { color: #e2642f; }
  a:hover { color: #e4ddcf; }
  :focus-visible { outline: 2px solid #e2642f; outline-offset: 2px; }
  footer { margin-top: 2.5rem; padding-top: 0.5rem; border-top: 1px solid #2e3a42; color: #a49c8e; font-size: 0.85rem; }
`;
