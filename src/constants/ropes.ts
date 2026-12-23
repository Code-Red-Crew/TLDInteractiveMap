/** Colours of a coil of rope: hanging there when the game starts, or to be brought by the player. */
export const ROPE_COLORS = { inPlace: '#c8281e', missing: '#8d877c' };

/** Lines around the coil, drawn before its own: a paper edge, then ink. On the icon grid. */
export const ROPE_OUTLINES = [
  { color: '#efe8d8', width: 5.4 },
  { color: '#1c1915', width: 3.9 },
];
export const ROPE_WIDTH = 2.1;

/** A coil has no badge around it, so it is drawn larger than other icons. Part of the badge's size. */
export const ROPE_SCALE = 1.2;
