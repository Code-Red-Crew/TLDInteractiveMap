import { RouteColor } from '../enums/RouteColor';

export const MAX_ROUTE_NAME_LENGTH = 60;
export const MIN_ROUTE_POINTS = 2;
export const MAX_ROUTE_POINTS = 500;

export const ROUTE_COLORS = Object.values(RouteColor);

/** Dark enough to stand out on a snowy map. */
export const ROUTE_COLOR_VALUES: Record<RouteColor, string> = {
  [RouteColor.Red]: '#c62828',
  [RouteColor.Orange]: '#c25700',
  [RouteColor.Green]: '#2e7d32',
  [RouteColor.Blue]: '#1565c0',
  [RouteColor.Purple]: '#7b1fa2',
};

export const ROUTE_WEIGHT = 4;

/** Width of the invisible line that reacts to clicks and taps. */
export const ROUTE_TOUCH_WEIGHT = 24;

export const ROUTE_POINT_RADIUS = 5;
