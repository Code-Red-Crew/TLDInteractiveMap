import { AREA_POINTS, LINE_CLEARANCE, LINE_STEP } from '../constants/terrain';
import type { Circle, Point } from '../types/geometry';
import type { Land, Position3 } from '../types/space';
import { onLand } from './land';

/** A line of the map laid over the hills: with a point every few metres, a little over the land unless told otherwise. */
export function lineOnLand(
  points: readonly Point[],
  land: Land,
  clearance = LINE_CLEARANCE,
): Position3[] {
  const lifted = (point: Point) => {
    const position = onLand(land, point);
    return { ...position, y: position.y + clearance };
  };
  return points.flatMap((point, index) => {
    const next = points[index + 1];
    if (!next) return [lifted(point)];
    const metres = Math.hypot(next.x - point.x, next.y - point.y) * land.metresPerPixel;
    const steps = Math.max(1, Math.ceil(metres / LINE_STEP));
    return Array.from({ length: steps }, (_, step) =>
      lifted({
        x: point.x + ((next.x - point.x) * step) / steps,
        y: point.y + ((next.y - point.y) * step) / steps,
      }),
    );
  });
}

/** The edge of a circle, closed. */
export const circlePoints = ({ x, y, radius }: Circle): Point[] =>
  Array.from({ length: AREA_POINTS + 1 }, (_, index) => {
    const angle = (index / AREA_POINTS) * 2 * Math.PI;
    return { x: x + Math.cos(angle) * radius, y: y + Math.sin(angle) * radius };
  });
