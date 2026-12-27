/** Metres: x to the east, y up, z to the south. The north-west corner of the map is at 0, 0. */
export interface Position3 {
  x: number;
  y: number;
  z: number;
}

/** Four columns of four numbers, as WebGL reads them. */
export type Matrix = Float32Array;

/** How near the view goes, which differs between a region and a room. Metres. */
export interface ViewScale {
  minDistance: number;
  /** The eye stays this far over the land. */
  clearance: number;
  /** The view goes at least this near to a marker or place that is opened from elsewhere. */
  showDistance: number;
  /** How far the view looks down at the start, in degrees. */
  startTilt: number;
}

/** The land of a 3D map: heights in metres on an even grid. */
export interface Land {
  columns: number;
  rows: number;
  /** Metres between two columns and two rows. */
  stepX: number;
  stepZ: number;
  /** Metres. */
  width: number;
  depth: number;
  metresPerPixel: number;
  /** Row by row from the north-west. NaN where there is no land. */
  heights: Float32Array;
  lowest: number;
  highest: number;
  scale: ViewScale;
}

/** The room that something takes up, along the axes. */
export interface Box3 {
  low: Position3;
  high: Position3;
}

/** Trees of one shape. The lists of shapes are as `ShapeMesh` makes them, with the foot of the tree at 0. */
export interface TreeKind {
  near: () => Float32Array;
  /** The same tree with few sides, for one that is some pixels high. */
  far: () => Float32Array;
  /** Six numbers for each tree: x, y, z, its size, its turn in radians, and how wide it is for its size. */
  places: Float32Array;
}

/** What a 3D picture is made of. */
export interface SceneModel {
  land: Land;
  /** Lies on the land. Where it is see-through, there is no land. */
  surface: TexImageSource;
  /**
   * Makes the list of what stands there, as `ShapeMesh` does. It is long, and only needed until the graphics card has
   * it.
   */
  shapes: () => Float32Array;
  /**
   * Places of which one state is there at a time, such as a cabin that stands or has burnt down. Each makes its own list.
   * With a state that is not in the list, nothing is there.
   */
  states: readonly (readonly (() => Float32Array)[])[];
  trees: readonly TreeKind[];
  /** Far things fade into the background. */
  hasHaze: boolean;
}

/** Where the two badges of a rope climb are, when that is not on the land: on a rock. */
export interface ClimbEnds {
  top: Position3;
  bottom: Position3;
}

/** Looks at `target` from a point around it. Angles are in degrees. */
export interface OrbitView {
  target: Position3;
  distance: number;
  /** The direction it looks in, clockwise from north. */
  bearing: number;
  /** How far it looks down: 90 is straight from above. */
  tilt: number;
}
