import type { Point } from './geometry';
import type { OrbitView } from './space';

/** Where a map on the page looks: a flat one, or one in 3D. */
export type PageView =
  | {
      /** What is in the middle, in map pixels. */
      middle: Point;
      zoom: number;
      /** Degrees the map is turned clockwise. */
      rotation: number;
    }
  | { orbit: OrbitView };
