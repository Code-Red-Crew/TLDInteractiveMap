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

/** The tag with the number of markers, on the bottom right corner of a badge. Parts of the badge's size. */
export const COUNT_TAG = {
  height: 0.54,
  overhang: 0.24,
  padding: 0.15,
  borderWidth: 1,
  text: 0.42,
};
