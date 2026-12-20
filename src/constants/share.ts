/** Version of the data in shared links. Raise it only if older links can still be read. */
export const SHARE_VERSION = 1;

/**
 * Starts the part of the address that holds the shared data. Browsers do not send the part
 * after "#" to the server, so nobody but the receiver sees it.
 */
export const SHARE_PREFIX = '#share=';

/** Longer links are cut off by many apps. */
export const MAX_SHARE_LENGTH = 8000;

/** A small link can unpack to something huge, so stop reading at this size. */
export const MAX_SHARE_BYTES = 500_000;
