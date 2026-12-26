/** Markers of one kind closer together than this part of a badge's size are one group. */
export const GROUP_REACH = 1.1;

/**
 * Below this zoom level, where a whole region is in view, markers of one legend group are together, not only
 * those of one type: there are too many types to see them all. They also reach further.
 */
export const FAR_ZOOM = -1.25;
export const FAR_GROUP_REACH = 2;

/** From this zoom level on there are no groups, so every marker can be opened. */
export const UNGROUPED_ZOOM = 2;

/** The zoom counts in steps of this size for the groups, so they do not change in every frame of a zoom. */
export const GROUP_ZOOM_STEP = 0.5;
/**
 * How many of those steps from the present zoom the groups are made ahead, in this order, so a zoom does not have
 * to wait for them when it ends. One each time the map has been at rest for so many milliseconds.
 */
export const GROUP_STEPS_AHEAD = [1, -1, 2, -2];
export const GROUP_AHEAD_DELAY = 100;

/** The tag with the number of markers, on the bottom right corner of a badge. Parts of the badge's size. */
export const COUNT_TAG = {
  height: 0.54,
  overhang: 0.24,
  padding: 0.15,
  borderWidth: 1,
  text: 0.42,
};

/** Badges that still overlap without groups are moved apart to this distance, as a part of their size. */
export const SPREAD_GAP = 1.3;
/** Tries at that. A pile that needs more is spread as far as it got. */
export const SPREAD_ROUNDS = 60;

/** The line from a badge that was moved to its real spot, with a dot there. In screen pixels. */
export const SPREAD_LINE = { width: 1.5, dot: 2.5, shortest: 6 };
/** Turns each marker of a pile on one spot to another side, so that they have a way to go. */
export const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/** The square itself and the eight around it. */
export const NEIGHBOURS = [-1, 0, 1].flatMap((across) =>
  [-1, 0, 1].map((down) => [across, down] as const),
);
