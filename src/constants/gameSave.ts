/** Larger files are refused. The largest saves seen have about 4 MB. */
export const MAX_SAVE_BYTES = 10_000_000;

/** How often an open save is checked for changes. */
export const SAVE_CHECK_MILLISECONDS = 3000;

/** Metres that an item in a save can lie from where the game puts it: some roll or drop a little. */
export const ITEM_REACH_METRES = 2;

/** Metres that two positions of one object can differ by, because the links are rounded. */
export const SAME_SPOT_METRES = 0.2;

/** Start of the names that items have in the game's files. */
export const ITEM_PREFIX = 'GEAR_';

/** What the game calls an empty place in a list of items. */
export const NO_ITEM = 'NULL';
