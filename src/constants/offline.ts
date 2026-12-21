/**
 * Largest file the site stores on the player's device for use without internet. Larger files, such as a
 * map over this size, would only load with a connection. Each map image must stay below it.
 */
export const MAX_STORED_FILE_BYTES = 5_000_000;
