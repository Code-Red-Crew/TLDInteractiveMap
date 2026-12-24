/**
 * How far the marker canvas reaches past each side of the visible map, as a part of its size. The map can
 * be moved this far before the markers are drawn again.
 */
export const CANVAS_MARGIN = 0.25;

/** Room around a badge for its shadow, tags and pencil circle, as a part of the badge's size. */
export const BADGE_MARGIN = 0.5;

export const BADGE_CORNER_RADIUS = 2;
export const BADGE_BORDER_WIDTH = 1.5;
export const BADGE_SHADOW = { offset: 2, color: 'rgb(28 25 21 / 40%)' };

/** The icon inside a badge: its part of the badge's size, and its line on the 24 by 24 grid. */
export const BADGE_ICON_SCALE = 0.72;
export const BADGE_ICON_LINE_WIDTH = 2.2;
export const ICON_GRID = 24;

/** The dashed line around the player's own markers. */
export const OWN_OUTLINE = { width: 2, gap: 2, dash: [4, 4] };

/** The tags of a badge on its top corners: a "?" for what may be missing, a die for random loot. Parts of the badge's size. */
export const SPAWN_TAG = { diameter: 0.5, overhang: 0.22, borderWidth: 1 };
/** Drawn as a line, so it does not have to wait for a font. On the icon grid. */
export const QUESTION_MARK = 'M8.5 9a3.5 3.5 0 1 1 5.2 3.1Q12 13 12 14.6M12 18.6h.01';
export const QUESTION_MARK_LINE_WIDTH = 3;
/** The dots of a die. The square tag around them is its side. */
export const DIE_DOTS = 'M7 7h.01M12 12h.01M17 17h.01';
export const DIE_DOTS_LINE_WIDTH = 4.5;
/** For containers that are empty in the player's save. */
export const CROSS = 'M8 8l8 8M16 8l-8 8';
export const CROSS_LINE_WIDTH = 3.5;

/** Pencil circle around the open marker, on its own 64 by 64 grid; `scale` is its part of the badge's size. */
export const PENCIL_CIRCLE = {
  path: 'M33 6c14 0 25 10 25 25s-11 27-27 27S6 47 6 32 17 7 36 9',
  grid: 64,
  lineWidth: 3.2,
  scale: 1.9,
};

/** Room kept around a marker that the keyboard moves to, in screen pixels. */
export const KEYBOARD_PAN_PADDING = 80;

/** Where each arrow key goes on the screen, with y pointing down. */
export const ARROW_DIRECTIONS = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};
