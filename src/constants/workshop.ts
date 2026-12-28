import { EditLayer } from '../enums/EditLayer';

/** Where the development server answers the workshop, under the address of the site. */
export const WORKSHOP_PATH = '__workshop/';

/** A marker this near to the ground, in metres, is on it: its height is not written down. */
export const GROUND_SLACK = 0.05;

/** What can be done with the things of a layer, apart from moving and removing them. */
export interface LayerAbilities {
  turn: boolean;
  lift: boolean;
  scale: boolean;
  copy: boolean;
}

export const LAYER_ABILITIES: Record<EditLayer, LayerAbilities> = {
  [EditLayer.Markers]: { turn: false, lift: true, scale: false, copy: true },
  // The names are the keys of their translations.
  [EditLayer.Names]: { turn: false, lift: false, scale: false, copy: false },
  [EditLayer.Stairs]: { turn: false, lift: false, scale: false, copy: false },
  [EditLayer.Buildings]: { turn: true, lift: true, scale: false, copy: true },
  // Belongs to one marker.
  [EditLayer.Burnable]: { turn: true, lift: true, scale: false, copy: false },
  [EditLayer.Things]: { turn: true, lift: true, scale: true, copy: true },
  [EditLayer.Walls]: { turn: true, lift: true, scale: true, copy: true },
  [EditLayer.Trees]: { turn: true, lift: true, scale: true, copy: true },
  // Lines: their points are moved.
  [EditLayer.Trails]: { turn: false, lift: false, scale: false, copy: false },
};

/** Layers whose positions are whole pixels, as in the exported files. The others have hundredths. */
export const WHOLE_PIXEL_LAYERS: ReadonlySet<EditLayer> = new Set([
  EditLayer.Markers,
  EditLayer.Names,
  EditLayer.Stairs,
]);

/** Of route points, which have a spot only. */
export const POINT_ABILITIES: LayerAbilities = {
  turn: false,
  lift: false,
  scale: false,
  copy: false,
};

/** Layers with shapes to choose from for a new thing. */
export const SHAPE_LAYERS = [
  EditLayer.Things,
  EditLayer.Buildings,
  EditLayer.Trees,
  EditLayer.Walls,
] as const;

/** Shapes on one page of the list to choose from. */
export const SHAPES_PER_PAGE = 18;
/** Screen pixels of the picture of a shape. */
export const SHAPE_PICTURE = 88;

/** Metres that an arrow key moves a thing, or Page Up lifts it: the second while Shift is held. */
export const NUDGE = { small: 0.1, large: 1 };
/** Degrees that a key turns a thing. */
export const TURN_NUDGE = { small: 1, large: 15 };
/** While Shift is held, a turned thing stops at each of these degrees. */
export const TURN_SNAP = 15;
/** How far from the first one a copy stands, in metres. */
export const COPY_DISTANCE = 1;

/** The handles around the open thing, in screen pixels unless another unit is named. */
export const HANDLES = {
  radius: 7,
  /** How near a press has to be. */
  reach: 13,
  dot: 6,
  /** The ring to turn it is at least this large. */
  leastRing: 46,
  /** Of the handle to lift it over its top. */
  lift: 34,
  /** The same for a marker, over its badge. */
  liftMarker: 62,
  ringPoints: 48,
};
/** Pixels that a press may move and still be a click. */
export const PRESS_SLACK = 4;

export const WORKSHOP_COLORS = {
  handle: '#ffd447',
  handleEdge: '#1c1915',
  name: '#8fd3ff',
  stairs: '#c6f08c',
  /** Where a new point of a route can be pulled out. */
  between: '#ffffff',
};

/** Milliseconds without a change after which the map is drawn with its present trails. */
export const TRAIL_PREVIEW_DELAY = 300;
/** Behind the open trail, so many pixels wider than it. */
export const TRAIL_GLOW = { color: 'rgb(255 212 71 / 40%)', width: 7 };
/** Pictures of the ground that the graphics card keeps, to go back to one at once. */
export const KEPT_SURFACES = 3;

/** The longest side of the picture of a floor plan, in pixels. */
export const PLAN_PICTURE = 3072;
/** Metres for a map pixel when a region has no 3D map to say it. */
export const USUAL_METRES_PER_PIXEL = 0.6;
/** So many steps can be undone. */
export const HISTORY_STEPS = 200;
/** So many found things are listed. */
export const MOST_FOUND = 8;
