import { FULL_TURN, MAX_ZOOM, MIN_ZOOM, ZOOM_SNAP } from '../constants/map';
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

/** The room that a turned box takes up on the screen. */
export function turnedSize({ width, height }: Size, degrees: number): Size {
  const corners = [
    { x: width, y: height },
    { x: width, y: -height },
  ].map((corner) => rotatePoint(corner, degrees));
  return {
    width: Math.max(...corners.map(({ x }) => Math.abs(x))),
    height: Math.max(...corners.map(({ y }) => Math.abs(y))),
  };
}

/** Where a point of a turned box is across the room it takes up on the screen: 0 at the left, 1 at the right. */
export function acrossTurned(point: Point, box: Size, degrees: number): number {
  const { x } = rotatePoint({ x: point.x - box.width / 2, y: point.y - box.height / 2 }, degrees);
  return 0.5 + x / turnedSize(box, degrees).width;
}

/** The largest zoom, in whole steps, at which all of a turned image is seen in the frame. */
export function wholeImageZoom(image: Size, frame: Size, degrees: number): number {
  const { width, height } = turnedSize(image, degrees);
  const zoom = Math.log2(Math.min(frame.width / width, frame.height / height));
  // A little more than nothing, so that an exact fit is not rounded down a step.
  const step = Math.floor(zoom / ZOOM_SNAP + 1e-6) * ZOOM_SNAP;
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, step));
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

/** How far to turn something that points up, in degrees clockwise, so that it points from the origin to `target`. */
export function turnTowards({ x, y }: Point): number {
  return (Math.atan2(x, -y) * 180) / Math.PI;
}
