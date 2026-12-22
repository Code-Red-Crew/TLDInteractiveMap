import type { Plugin } from 'vite';
// With the extensions: see vite.config.ts.
import { regionPage, sitemap, withSiteSummary } from './src/utils/searchPages.ts';
import { readRegions, type DataFolder } from './vite.regionData.ts';

/** Gives every region a page of its own for search engines, and lists the pages in `sitemap.xml`. */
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
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap(regions) });
    },
  };
}
