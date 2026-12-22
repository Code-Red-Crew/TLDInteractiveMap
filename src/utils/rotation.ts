import { FULL_TURN } from '../constants/map';
import type { Point, Size } from '../types/geometry';

/** Turns a point around the origin, clockwise on screen (y points down), as CSS `rotate` does. */
export function rotatePoint({ x, y }: Point, degrees: number): Point {
  const radians = (degrees * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  return { x: x * cos - y * sin, y: x * sin + y * cos };
}

/**
 * Where a point on the screen lies in a box that is turned by `degrees` around its centre, in pixels
 * from the box's own top-left corner. Positions are measured from the same origin as `boxCenter`.
 */
export function pointInTurnedBox(
  point: Point,
  boxCenter: Point,
  box: Size,
  degrees: number,
): Point {
  const turned = rotatePoint({ x: point.x - boxCenter.x, y: point.y - boxCenter.y }, -degrees);
  return { x: turned.x + box.width / 2, y: turned.y + box.height / 2 };
}

/**
 * The nearest turn that puts north up again. Turns are not kept within a circle, so the map
 * always turns back the short way.
 */
export function northUp(degrees: number): number {
  return Math.round(degrees / FULL_TURN) * FULL_TURN;
}

export function isNorthUp(degrees: number): boolean {
  return degrees % FULL_TURN === 0;
}
