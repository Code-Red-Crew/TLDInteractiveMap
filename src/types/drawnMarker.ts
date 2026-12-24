import type { Marker } from '../data/schema';
import type { Point } from './geometry';

/** Everything that decides how a marker looks. Markers with equal looks share one drawing. */
export interface MarkerLook {
  /** SVG path on a 24 by 24 grid. Empty for the bottom of a climb, whose arrow turns. */
  icon: string;
  color: string;
  /** Width and height on the screen, in pixels. */
  size: number;
  isOwn: boolean;
  /** A run can be without it: a "?" on the badge. */
  mayBeMissing: boolean;
  /** What is there differs between runs: a die on the badge. */
  hasRandomLoot: boolean;
  /** A container that is empty in the player's save, while those are marked: grey, with a cross. */
  isEmpty: boolean;
  isSelected: boolean;
  /** How many markers a group stands for. */
  count?: number;
}

/** One badge on the marker canvas: a marker, or a group of them that lie close together. */
export interface DrawnMarker {
  /** The first one of a group. */
  marker: Marker;
  /** The markers of a group. */
  members?: readonly DrawnMarker[];
  /** Shown when the pointer rests on it. */
  name: string;
  /** Its spot on the map, in image pixels. */
  spot: Point;
  look: MarkerLook;
  isFound: boolean;
  /** Other markers are highlighted. */
  isFaded: boolean;
  /** For the bottom of a rope climb: the spot of its top, in image pixels. */
  climbTop?: Point;
}
