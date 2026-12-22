/** Largest image of a map or building. Larger ones take too long on a phone's connection. */
export const MAX_IMAGE_FILE_BYTES = 5_000_000;

/**
 * Start of the names of the caches with saved maps, one for each map. Changing it loses the maps that players
 * have saved. The prefix is needed because other sites on the same domain share the storage.
 */
export const OFFLINE_CACHE_PREFIX = 'tld-interactive-map.offline.';

/** Files of a map that are downloaded at the same time. */
export const OFFLINE_DOWNLOADS = 6;
