import { DrawingColor } from '../enums/DrawingColor';

export const MAX_DRAWING_NAME_LENGTH = 60;

export const DRAWING_COLORS = Object.values(DrawingColor);

/** Inks that stand out on the paper map. Orange is the flare colour of the site. */
export const DRAWING_COLOR_VALUES: Record<DrawingColor, string> = {
  [DrawingColor.Red]: '#9a2f2a',
  [DrawingColor.Orange]: '#e2642f',
  [DrawingColor.Green]: '#3d6647',
  [DrawingColor.Blue]: '#2c6a7e',
  [DrawingColor.Purple]: '#5e3f7d',
};

/** Size of the cross at each end of a route, in screen pixels. */
export const ROUTE_END_PIXELS = 14;

/** Width of the invisible line that reacts to clicks and taps. */
export const DRAWING_TOUCH_WEIGHT = 24;
