/** Version of what the old address of the site sends. The page there is in another repository: code-red-crew.github.io. */
export const MOVED_VERSION = 1;

/** Starts the part of the address that holds what a player had saved at the old address. */
export const MOVED_PREFIX = '#moved=';

/** A small link can unpack to something huge. Browsers save about 5 million characters for a site, some of two bytes. */
export const MAX_MOVED_BYTES = 10_000_000;
