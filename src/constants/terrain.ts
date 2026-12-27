import type { ClimbEnds, ViewScale } from '../types/space';

/** Metres and degrees unless another unit is named. */

/** Of a region. It starts seen from the south, with all of the map in view. */
export const LAND_SCALE: ViewScale = {
  // Near enough to see a backpack in the snow.
  minDistance: 7,
  clearance: 1.5,
  showDistance: 320,
  startTilt: 48,
};
/** Of a floor of a building. */
export const ROOM_SCALE: ViewScale = {
  minDistance: 2.5,
  clearance: 0.4,
  showDistance: 7,
  startTilt: 56,
};

/** The start view keeps this part of the screen free on each side. */
export const START_MARGIN = 0.03;
/** How finely the start view looks for the nearest distance that shows the whole map. */
export const START_DISTANCE_STEP = 1.04;

/** `tilt` is how far the view looks down: 90 is straight from above. */
export const CAMERA_LIMITS = {
  minTilt: 8,
  maxTilt: 88,
  /** As a part of the map's longer side. */
  maxDistancePart: 4,
};
/** Spots between an eye beside the map and its target that are looked at to find the edge of the map. */
export const EDGE_STEPS = 60;
/** Haze begins this far behind the middle of the view, and is thickest at the second. As parts of the map's longer side. */
export const HAZE_PARTS = { from: 0.35, to: 1.9 };
/** Of a cave: larger than a room, with ground that is not level. */
export const CAVE_SCALE: ViewScale = {
  minDistance: 4,
  clearance: 1,
  showDistance: 16,
  startTilt: 58,
};
/** Metres over the land from which on a spot is on something, such as a rock. */
export const RAISED_LEAST = 1;
/** Height of the picture as an angle. */
export const FIELD_OF_VIEW = 42;

/** The tilt of the button that looks straight down. */
export const TOP_TILT = CAMERA_LIMITS.maxTilt;

/** Of the buttons and keys. */
export const TILT_STEP = 12;
export const TURN_STEP = 45;
export const ZOOM_STEP = 1.6;
/** How far an arrow key moves the map, as a part of the distance. */
export const KEY_MOVE_PART = 0.15;

/** Of dragging, for each pixel. */
export const TURN_PER_PIXEL = 0.3;
export const TILT_PER_PIXEL = 0.25;
/** The distance grows by this power of two for each pixel of the wheel. */
export const ZOOM_PER_WHEEL = 0.0025;
/** Pixels that a pointer moves before it drags instead of clicks. */
export const DRAG_SLACK = 5;
/** Two fingers have to move up or down together by this many pixels, or turn by this many degrees, before that counts. */
export const FINGER_TILT_SLACK = 14;
export const FINGER_TURN_SLACK = 8;

/** Milliseconds in which the view covers about two thirds of the way to where it goes. */
export const GLIDE_TIME = 110;
/** A view this near its goal is there. As a part of the distance. */
export const GLIDE_REST = 0.0005;

/** A marker or place in this part of the screen is seen well. Further down, a phone shows the card of the marker. */
export const SHOWN_PART = { least: 0.15, most: 0.85, overCard: 0.5 };

/** The block of land below the edges of the map. */
export const EDGE_DEPTH = 40;

/** Phones have less memory, so there the longer side of the picture on the land gets no more pixels than this. */
export const SMALL_SURFACE_PIXELS = 2048;

/** Of the screen: more only costs time. */
export const MAX_PIXEL_RATIO = 2;

/** How far over the land routes and areas are drawn, so that it does not hide them. */
export const LINE_CLEARANCE = 1.5;
/** Between two points of such a line. */
export const LINE_STEP = 12;
/** Points around an area. */
export const AREA_POINTS = 48;

/** Badges float over their spots, with a line down to them. As a part of the badge's size. */
export const BADGE_LIFT = 0.95;
/**
 * Seen from the side, far land has less room than on the flat map: markers are grouped as there when it is zoomed out
 * this many levels further.
 */
export const GROUP_ZOOM_SHIFT = -1;
/** Size of the place names in screen pixels: from far away, and close up. */
export const NAME_PIXELS = { far: 20, near: 30, nearDistance: 700 };

/** Far badges are smaller, down to this part. */
export const FAR_BADGE_PART = 0.62;
/**
 * A marker with land in front of it is drawn faintly and smaller, not left out: a player who misses one could not tell
 * whether a hill hides it or something is wrong.
 */
export const COVERED_BADGE = { opacity: 0.5, part: 0.75 };
/** Of the way from the eye to a marker: land in the last part, such as the slope that it stands on, does not hide it. */
export const SIGHT_SLACK = 4;
/** Heights are rounded: a marker may be this many metres under the land before something is wrong. */
export const LAND_ROUNDING = 0.5;
/** Points on each side of the grid of a level floor. */
export const FLAT_POINTS = 17;
/** Between the points of the land that are looked at to see whether it is in the way. */
export const SIGHT_STEP = 9;
/** Pixels around the screen in which markers are still drawn. */
export const SCREEN_MARGIN = 40;

/** The land is drawn in square tiles with so many squares of its grid along each side. */
export const TILE_CELLS = 64;
/** A far tile leaves out points: it draws every one, or every second, fourth and so on. */
export const TILE_STEPS = [1, 2, 4, 8, 16] as const;
/** Pixels: a tile leaves out points only while its squares stay smaller, and no point is further from where it should be. */
export const FAR_LAND = { square: 4, error: 1 };
/** Metres along the sides of a tile of trees. */
export const TREE_TILE = 120;
/** Pixels: lower trees get the simple shape. */
export const FAR_TREE = 40;

/** For a 3D picture without them. Always the same ones, or it would be drawn again and again. */
export const NO_STATES: readonly number[] = [];
export const NO_HEIGHTS: ReadonlyMap<string, number> = new Map();
export const NO_CLIMBS: ReadonlyMap<string, ClimbEnds> = new Map();
