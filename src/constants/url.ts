/** Names used in shared links, so changing them breaks links that people already have. */
export const REGION_PARAM = 'region';
export const MARKER_PARAM = 'marker';
/** The floor that is open inside the marker's building, and the marker open there. */
export const FLOOR_PARAM = 'floor';
export const ITEM_PARAM = 'item';
/** Which of its possible insides is open, for a building that has another one in each run. */
export const LAYOUT_PARAM = 'layout';

/** Address of the live site. Search engines and link previews need full addresses. */
export const SITE_URL = 'https://tldinteractivemap.com/';

/** Where the site was until the end of 2026. With this ending, the page there stays open and offers the runs as a file. */
export const OLD_SITE_URL = 'https://code-red-crew.github.io/TLDInteractiveMap/#stay';

/** Path of the privacy and legal notice. It needs the slash at the end, or the stored site opens the map instead. */
export const LEGAL_PATH = 'privacy/';
