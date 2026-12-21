import { MapBrightness } from '../enums/MapBrightness';

export const MIN_ZOOM = -3;
export const MAX_ZOOM = 3;
export const ZOOM_SNAP = 0.25;

/**
 * From this zoom on, a map that has tiles shows them on top of its whole image. Zoomed out, the whole image
 * (a WebP) is sharp enough and only needs scaling; zoomed in, the SVG tiles in view stay sharp and redraw in
 * about 30 ms, where one SVG of the whole map took 200 ms or more. Leaflet rounds the zoom for this check.
 */
export const TILES_MIN_ZOOM = -0.5;

/**
 * How far the map can be moved past its edges, as a part of its size. Popups and panels
 * need this room, or markers near an edge could not be seen in full.
 */
export const PAN_MARGIN = 0.5;

/** Darker settings dim only the map image, for playing at night. Values are in global.css. */
export const MAP_BRIGHTNESSES = Object.values(MapBrightness);

/**
 * Room that Leaflet keeps free when it moves an open popup into view, in screen pixels: the
 * search bar and difficulty tabs are along the top, the tool buttons down the right side.
 */
export const POPUP_PAN_PADDING_TOP_LEFT: [number, number] = [16, 130];
export const POPUP_PAN_PADDING_BOTTOM_RIGHT: [number, number] = [72, 16];
