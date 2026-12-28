import { MAX_ROUTE_POINTS, MIN_ROUTE_POINTS } from '../constants/routes';
import type { Point } from '../types/geometry';

export const wholePoint = ({ x, y }: Point): Point => ({ x: Math.round(x), y: Math.round(y) });

export const withPointMoved = (points: readonly Point[], index: number, to: Point): Point[] =>
  points.map((point, i) => (i === index ? to : point));

/** Puts a new point before the one with this index, or at the end. A line that is full stays as it is. */
export const withPointAdded = (points: readonly Point[], index: number, point: Point): Point[] =>
  points.length >= MAX_ROUTE_POINTS
    ? [...points]
    : [...points.slice(0, index), point, ...points.slice(index)];

export const withoutPoint = (points: readonly Point[], index: number): Point[] =>
  points.filter((_, i) => i !== index);

/**
 * The parts of a line that are left after a cut: at the point with this index, where both parts then end, or without the
 * piece that leads to it. What would be a single point is no part.
 */
export const cutLine = (
  points: readonly Point[],
  { index, isBetween }: { index: number; isBetween: boolean },
): Point[][] =>
  [points.slice(0, isBetween ? index : index + 1), points.slice(index)].filter(
    (part) => part.length >= MIN_ROUTE_POINTS,
  );

/** The spots halfway between two points of a line. */
export const middlePoints = (points: readonly Point[]): Point[] =>
  points.slice(1).map((point, index) => {
    const before = points[index] ?? point;
    return { x: Math.round((before.x + point.x) / 2), y: Math.round((before.y + point.y) / 2) };
  });
