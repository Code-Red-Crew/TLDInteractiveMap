import { MapBrightness } from '../enums/MapBrightness';
import type { Point } from '../types/geometry';

/** Largest image of a map or building. Larger ones take too long on a phone's connection. */
export const MAX_IMAGE_FILE_BYTES = 5_000_000;

export const MIN_ZOOM = -3;
export const MAX_ZOOM = 3;
/** A place that was searched for is shown at least this close. */
export const PLACE_ZOOM = -0.5;
export const ZOOM_SNAP = 0.25;

/** Zoom levels for each pixel of the wheel: half a level for the usual notch of 100 pixels. */
export const ZOOM_PER_WHEEL_PIXEL = 0.005;
/** A pointer that moved less than this between two turns of the wheel still points at the same spot. */
export const POINTER_REST_PIXELS = 3;
/** Pixels for a line, in browsers that count wheel turns in lines: three of them make a notch. */
export const WHEEL_LINE_PIXELS = 33;
/** Milliseconds in which a zoom covers about two thirds of the way that is left. */
export const ZOOM_GLIDE_TIME = 70;
/**
 * After this many milliseconds without zooming further, the zoom settles on a whole `ZOOM_SNAP` step and ends
 * there. Only then are the markers and tiles drawn for it, which is too slow on the way.
 */
export const ZOOM_IDLE_TIME = 50;
/** A zoom with less than this part of a level left goes there at once: the rest is hard to see but takes as long again. */
export const ZOOM_REST = 0.02;

/** The same as Leaflet's own zoom animation (leaflet.css), so the markers stay on their spots of the map. */
export const ZOOM_ANIMATION = { duration: 250, easing: 'cubic-bezier(0, 0, 0.25, 1)' };

/**
 * From this zoom on, a map that has tiles shows them on top of its whole image. Zoomed out, the whole image
 * (a WebP) is sharp enough and only needs scaling; zoomed in, the SVG tiles in view stay sharp and redraw in
 * about 30 ms, where one SVG of the whole map took 200 ms or more. Leaflet rounds the zoom for this check.
 */
export const TILES_MIN_ZOOM = -0.5;
/**
 * After this many milliseconds without moving or zooming the map, the tiles load and are drawn sharply, one every
 * `TILE_STEP_TIME`. All at once would keep the graphics card busy for many frames.
 */
export const TILES_REST_DELAY = 300;
export const TILE_STEP_TIME = 25;
/** After this many, the tiles that are not in view load as well. */
export const TILES_AHEAD_DELAY = 2 * TILES_REST_DELAY;

/**
 * How far the map can be moved past its edges, as a part of its size. Popups and panels
 * need this room, or markers near an edge could not be seen in full.
 */
export const PAN_MARGIN = 0.5;
/** The least of that room while a popup is open, in screen pixels: zoomed out, a map can be smaller than its card. */
export const POPUP_ROOM_PIXELS = 700;

/** Darker settings dim only the map image, for playing at night. Values are in global.css. */
export const MAP_BRIGHTNESSES = Object.values(MapBrightness);

/**
 * Room that is kept free when an open popup moves the map into view, in screen pixels: the
 * search bar and difficulty tabs are along the top, the tool buttons down the right side.
 */
export const POPUP_PAN_PADDING_TOP_LEFT: Point = { x: 16, y: 130 };
export const POPUP_PAN_PADDING_BOTTOM_RIGHT: Point = { x: 72, y: 16 };
/** The right side of a plan with a list of floors over its corner. */
export const FLOORS_PAN_PADDING_RIGHT = 184;

/** Degrees the map turns for each press of a turn button. */
export const ROTATION_STEP = 45;

export const FULL_TURN = 360;
