import { DrawingColor } from '../enums/DrawingColor';

export const MAX_DRAWING_NAME_LENGTH = 60;

export const DRAWING_COLORS = Object.values(DrawingColor);

/** Dark enough to stand out on a snowy map. */
export const DRAWING_COLOR_VALUES: Record<DrawingColor, string> = {
  [DrawingColor.Red]: '#c62828',
  [DrawingColor.Orange]: '#c25700',
  [DrawingColor.Green]: '#2e7d32',
  [DrawingColor.Blue]: '#1565c0',
  [DrawingColor.Purple]: '#7b1fa2',
};

/** Width of the invisible line that reacts to clicks and taps. */
export const DRAWING_TOUCH_WEIGHT = 24;
