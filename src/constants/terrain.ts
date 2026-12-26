/** Metres and degrees unless another unit is named. */

/** Where a 3D map starts: seen from the south, all of the map in view. */
export const START_VIEW = { bearing: 0, tilt: 48 };

/** The start view keeps this part of the screen free on each side. */
export const START_MARGIN = 0.03;
/** How finely the start view looks for the nearest distance that shows the whole map. */
export const START_DISTANCE_STEP = 1.04;

/** `tilt` is how far the view looks down: 90 is straight from above. */
export const CAMERA_LIMITS = {
  minTilt: 8,
  maxTilt: 88,
  minDistance: 45,
  /** As a part of the map's longer side. */
  maxDistancePart: 4,
  /** The eye stays this far over the land. */
  clearance: 6,
};
/** Haze begins this far behind the middle of the view, and is thickest at the second. As parts of the map's longer side. */
export const HAZE_PARTS = { from: 0.35, to: 1.9 };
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

/** The view goes at least this near to a marker or place that is opened from elsewhere. */
export const SHOW_DISTANCE = 320;

/** A marker or place in this part of the screen is seen well. Further down, a phone shows the card of the marker. */
export const SHOWN_PART = { least: 0.15, most: 0.85, overCard: 0.5 };

/** The block of land below the edges of the map. */
export const EDGE_DEPTH = 40;

/** Phones have less memory, so there the longer side of the picture on the land gets no more pixels than this. */
export const SMALL_SURFACE_PIXELS = 2048;

/** Of the screen: more only costs time. */
export const MAX_PIXEL_RATIO = 2;

/** Colours of our own shapes, in the inks of the drawn map. */
export const SHAPE_COLORS = {
  edge: '#8d7a5f',
  trunk: '#5b4634',
  needles: '#5d7157',
  needlesTop: '#7f9079',
  wall: '#8b6a4b',
  roof: '#ece7da',
  gable: '#75573c',
  chimney: '#6d6660',
  block: '#a59d90',
  blockRoof: '#dcd6c8',
  vehicle: '#7f4b3c',
  vehicleTop: '#c9c4b7',
  log: '#7a5d40',
  logEnd: '#b39468',
  slab: '#a97a49',
  pole: '#4c3c2e',
} as const;

/** Sizes that the drawn map does not say. They are made up, and only have to look right. */
export const SHAPE_SIZES = {
  tree: { height: 9.5, radius: 2.7, sides: 7, trunk: 1.4, trunkRadius: 0.35 },
  /** Trees differ in size by up to this part. */
  treeVariation: 0.35,
  house: { wallPart: 0.38, minWall: 2.6, maxWall: 6, roofPart: 0.42, overhang: 0.5, chimney: 1 },
  block: { heightPart: 0.22, min: 2.8, max: 9 },
  vehicle: { body: 1, cabin: 0.75, cabinPart: 0.5, wagonLength: 8.5, wagon: 3.1 },
  log: { heightPart: 0.4, min: 0.6, max: 2.4, trunk: 1.4 },
  slab: { over: 0.5, thickness: 0.5, support: 0.45, supportFrom: 1.8 },
  pole: { height: 9, width: 0.35, bar: 2.6 },
} as const;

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
/** Of the way from the eye to a marker: land in the last part, such as the slope that it stands on, does not hide it. */
export const SIGHT_SLACK = 4;
/** Between the points of the land that are looked at to see whether it is in the way. */
export const SIGHT_STEP = 9;
/** Pixels around the screen in which markers are still drawn. */
export const SCREEN_MARGIN = 40;
