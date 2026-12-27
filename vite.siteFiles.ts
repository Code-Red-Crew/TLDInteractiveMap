import { readdirSync, readFileSync } from 'node:fs';
import { extname } from 'node:path';
import type { Plugin } from 'vite';
// With the extensions: see vite.config.ts.
import { SITE_FILES_PATH, START_PAGE } from './src/constants/offline.ts';
import { LEGAL_PATH } from './src/constants/url.ts';
import type { SiteFiles } from './src/data/offlineSite.ts';
import { versionOf } from './vite.regionData.ts';

const PUBLIC_FOLDER = 'public';
const PAGES = [START_PAGE, `${LEGAL_PATH}index.html`];
/** Browsers that can store the site read the .woff2 fonts, so the .woff ones are not needed. */
const ASSET = /^assets\/.+\.(?:js|css|woff2)$/;
/** The maps are in folders, and only stored when the player chooses them. The .jpg is for shared links. */
const PUBLIC_ENDINGS = ['.svg', '.png', '.webp', '.webmanifest'];

/** Lists the files that the site needs to open without internet, for `src/data/offlineSite.ts`. */
export function siteFiles(): Plugin {
  return {
    name: 'site-files',
    // After the pages have been added.
    enforce: 'post',
    generateBundle(_, bundle) {
      const pages = PAGES.map((page) => {
        const file = bundle[page];
        if (file?.type !== 'asset') throw new Error(`The build has no ${page}`);
        return file.source.toString();
      });
      const assets = Object.keys(bundle).filter((file) => ASSET.test(file));
      const images = readdirSync(PUBLIC_FOLDER).filter((file) =>
        PUBLIC_ENDINGS.includes(extname(file)),
      );
      // The names of the assets change with what is in them.
      const contents = images.map((file) => readFileSync(`${PUBLIC_FOLDER}/${file}`));
      const list: SiteFiles = {
        version: versionOf(...pages, ...assets.sort(), ...contents),
        files: [...PAGES, ...assets, ...images],
      };
      this.emitFile({ type: 'asset', fileName: SITE_FILES_PATH, source: JSON.stringify(list) });
    },
  };
}
