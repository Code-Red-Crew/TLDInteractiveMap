import { SpotState } from '../enums/SpotState';

/** Larger files are refused. The largest saves seen have about 4 MB. */
export const MAX_SAVE_BYTES = 10_000_000;

/** Where the game keeps its saves on Windows. File Explorer understands it as it is. */
export const SAVE_FOLDER = '%LOCALAPPDATA%\\Hinterland\\TheLongDark\\Survival';

/** How often an open save is checked for changes. */
export const SAVE_CHECK_MILLISECONDS = 3000;

/** Metres that an item in a save can lie from where the game puts it: some roll or drop a little. */
export const ITEM_REACH_METRES = 2;

/** Metres that two positions of one object can differ by, because the links are rounded. */
export const SAME_SPOT_METRES = 0.2;

/** Metres between something that the game scattered and the same thing in the list of what was broken down. */
export const SAME_THING_METRES = 0.02;

/** The part of a save with what the game decided for the whole run. Saves of 2023 do not have it. */
export const SAVED_RUN = 'sandbox_global';

/** End of what a save calls the inside of a bunker, after the name of its scene. */
export const INSIDE_ENDING = '_InteriorSpecification';

/** Start of the names that items have in the game's files. */
export const ITEM_PREFIX = 'GEAR_';

/** What the game calls an empty place in a list of items. */
export const NO_ITEM = 'NULL';

/** What the game says of things that the player can move. Without those that still are where the game put them. */
export const PLACEMENT_STATES: Readonly<Record<string, SpotState>> = {
  Removed: SpotState.Gone,
  OnPlayer: SpotState.Gone,
  Inactive: SpotState.LeftOut,
};
