import { DrawingColor } from '../enums/DrawingColor';

/** In pixels of the map image. Smaller circles are usually two taps on the same spot. */
export const MIN_AREA_RADIUS = 10;

/** A dashed edge; the inside is hatched with lines of the same colour, see `DrawingDefs`. */
export const AREA_STYLE = { weight: 2, dashArray: '7 6', fillOpacity: 1 };
export const AREA_DEFAULT_COLOR = DrawingColor.Red;
