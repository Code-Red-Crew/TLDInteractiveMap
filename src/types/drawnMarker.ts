import type { Marker } from '../data/schema';
import type { Point } from './geometry';

/** Everything that decides how a marker looks. Markers with equal looks share one drawing. */
export interface MarkerLook {
  /** SVG path on a 24 by 24 grid. */
  icon: string;
  color: string;
  /** Width and height on the screen, in pixels. */
  size: number;
  isOwn: boolean;
  isRandom: boolean;
  isSelected: boolean;
}

/** One badge on the marker canvas. */
export interface DrawnMarker {
  marker: Marker;
  /** Shown when the pointer rests on it. */
  name: string;
  /** Its spot on the map, in image pixels. */
  spot: Point;
  look: MarkerLook;
  isFound: boolean;
  /** Other markers are highlighted. */
  isFaded: boolean;
  /** For the bottom of a rope climb: the rope goes up from it to `top`, in image pixels. */
  rope?: {
    top: Point;
    isMissing: boolean;
  };
}
