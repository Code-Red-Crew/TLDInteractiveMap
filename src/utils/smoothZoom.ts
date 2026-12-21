import { WHEEL_LINE_PIXELS } from '../constants/map';
import type { Point, Size } from '../types/geometry';

/**
 * The zoom one frame later on the way to `target`: a fixed part of what is left for each `glideTime`
 * milliseconds, so it looks the same at every frame rate and can be given a new target at any moment.
 */
export function glide(zoom: number, target: number, elapsed: number, glideTime: number): number {
  return target + (zoom - target) * Math.exp(-elapsed / glideTime);
}

/**
 * The whole zoom step to stop at, inside the limits: the next one in the direction of the zoom. Going to the
 * nearest one would undo a small turn of the wheel or a short swipe on a trackpad.
 */
export function settledZoom(
  zoom: number,
  isZoomingIn: boolean,
  { step, min, max }: { step: number; min: number; max: number },
): number {
  // Rounded first, or 0.1 + 0.2 would count as past 0.3.
  const steps = Number((zoom / step).toFixed(6));
  const whole = isZoomingIn ? Math.ceil(steps) : Math.floor(steps);
  return Math.min(max, Math.max(min, whole * step));
}

/** How far a wheel was turned towards the player, in pixels. Some browsers count lines instead. */
export function wheelPixels({ deltaY, deltaMode }: Pick<WheelEvent, 'deltaY' | 'deltaMode'>) {
  return deltaMode === 0 ? deltaY : deltaY * WHEEL_LINE_PIXELS;
}

/**
 * Middle of the view that has a spot of the map at a place in the view. `spot` and the result are in the
 * map's pixels at the zoom of that view.
 */
export function centerWithSpotAt(spot: Point, place: Point, view: Size): Point {
  return { x: spot.x - place.x + view.width / 2, y: spot.y - place.y + view.height / 2 };
}
