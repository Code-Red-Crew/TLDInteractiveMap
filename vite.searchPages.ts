import type { Plugin } from 'vite';
// With the extensions: see vite.config.ts.
import { SITEMAP_FILES, TEXT_SITEMAP_FILE } from './src/constants/pages.ts';
import { LEGAL_PATH } from './src/constants/url.ts';
import { legalPage } from './src/utils/legalPage.ts';
import { regionPage, sitemap, textSitemap, withSiteSummary } from './src/utils/searchPages.ts';
import type { DataFolder } from './vite.edits.ts';
import { readRegions } from './vite.regionData.ts';

/**
 * Gives every region a page of its own for search engines, lists the pages in `sitemap.xml`, and adds the
 * privacy and legal notice.
 */
export function searchPages(folders: readonly DataFolder[]): Plugin {
  return {
    name: 'search-pages',
    // After Vite has added index.html.
    enforce: 'post',
    generateBundle(_, bundle) {
      const home = bundle['index.html'];
      if (home?.type !== 'asset') throw new Error('The build has no index.html');
      const regions = readRegions(folders).map(({ region }) => region);
      const html = withSiteSummary(home.source.toString(), regions);

      home.source = html;
      for (const region of regions) {
        this.emitFile({
          type: 'asset',
          fileName: `${region.id}/index.html`,
          source: regionPage(html, region),
        });
      }
      for (const fileName of SITEMAP_FILES) {
        this.emitFile({ type: 'asset', fileName, source: sitemap(regions) });
      }
      this.emitFile({ type: 'asset', fileName: TEXT_SITEMAP_FILE, source: textSitemap(regions) });
      this.emitFile({ type: 'asset', fileName: `${LEGAL_PATH}index.html`, source: legalPage() });
    },
    configureServer(server) {
      server.middlewares.use(`/${LEGAL_PATH}`, (_, response) => {
        response.setHeader('Content-Type', 'text/html');
        response.end(legalPage());
      });
    },
  };
}
