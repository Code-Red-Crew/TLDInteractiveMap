/**
 * Keys of data saved in the browser. Changing one loses what players have saved.
 * The prefix is needed because other sites on the same domain share the storage.
 */
export const PROGRESS_KEY = 'tld-interactive-map.progress';

/** How the player wants the map to look. */
export const SETTINGS_KEY = 'tld-interactive-map.settings';

/** Whether the message for the first visit was closed. */
export const WELCOME_SEEN_KEY = 'tld-interactive-map.welcome-seen';

/** Version of the saved format. Raise it only together with code that converts older data. */
export const PROGRESS_VERSION = 1;

/** Found markers as they were saved before there were runs. Only read, to move them over. */
export const OLD_FOUND_MARKERS_KEY = 'tld-interactive-map.found-markers';

/** Added to a key to keep data that could not be read, instead of writing over it. */
export const UNREADABLE_SUFFIX = '.unreadable';
