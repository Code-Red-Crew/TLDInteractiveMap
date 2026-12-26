/** Metres: x to the east, y up, z to the south. The north-west corner of the map is at 0, 0. */
export interface Position3 {
  x: number;
  y: number;
  z: number;
}

/** Four columns of four numbers, as WebGL reads them. */
export type Matrix = Float32Array;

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
