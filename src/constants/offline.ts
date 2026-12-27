/**
 * Start of the names of the caches with saved maps, one for each map. Changing it loses the maps that players
 * have saved. The prefix is needed because other sites on the same domain share the storage. `public/sw.js`
 * looks for it too.
 */
export const OFFLINE_MAP_PREFIX = 'tld-interactive-map.offline.';

/** Start of the name of the cache with the site itself. */
export const OFFLINE_SITE_PREFIX = 'tld-interactive-map.site.';

/** Lists what the site needs to open without internet. Made by `vite.siteFiles.ts`. */
export const SITE_FILES_PATH = 'site-files.json';

/** Files that are downloaded at the same time. */
export const OFFLINE_DOWNLOADS = 6;

/** The page of the site. It is stored last, so a stored site that has it is complete. */
export const START_PAGE = 'index.html';
