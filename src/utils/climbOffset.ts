import { CLIMB_FAR, CLIMB_MIN_DIRECTION_PIXELS, CLIMB_NEAR } from '../constants/markers';
import type { Point } from '../types/geometry';

/**
 * Where to draw the bottom of a climb, in screen pixels from its top. A cliff is so steep that both ends are
 * nearly one spot of the map, so the bottom is kept `minDistance` away, downhill, until the map is zoomed in
 * so far that its true spot is further than that. Straight down when the ends give no direction.
 *
 * `top` and `bottom` are in image pixels, and `scale` is the number of screen pixels for each of those.
 */
export function climbOffset(top: Point, bottom: Point, scale: number, minDistance: number): Point {
  const x = bottom.x - top.x;
  const y = bottom.y - top.y;
  const length = Math.hypot(x, y);
  if (length < CLIMB_MIN_DIRECTION_PIXELS) return { x: 0, y: minDistance };
  const distance = Math.max(length * scale, minDistance);
  return { x: (x / length) * distance, y: (y / length) * distance };
}

interface ClimbSize {
  /** Least distance between the two badges, in screen pixels. */
  minLength: number;
  /** Parts of the full size. */
  bottom: number;
  rope: number;
}

/** How big a climb is drawn at a zoom level, next to icons of `iconPixels`. */
export function climbSize(zoom: number, iconPixels: number): ClimbSize {
  const way = (zoom - CLIMB_FAR.zoom) / (CLIMB_NEAR.zoom - CLIMB_FAR.zoom);
  const part = Math.min(Math.max(way, 0), 1);
  const between = (far: number, near: number) => far + (near - far) * part;
  return {
    minLength: between(CLIMB_FAR.length, CLIMB_NEAR.length) * iconPixels,
    bottom: between(CLIMB_FAR.bottom, CLIMB_NEAR.bottom),
    rope: between(CLIMB_FAR.rope, CLIMB_NEAR.rope),
  };
}
