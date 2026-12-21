import type { Edges, Point } from '../types/geometry';

/**
 * How far to move the view so that `inner` lies inside `outer` with the given room at its sides, in screen
 * pixels: positive moves the view right or down. When `inner` does not fit, its top-left corner wins.
 */
export function panIntoView(
  inner: Edges,
  outer: Edges,
  paddingTopLeft: Point,
  paddingBottomRight: Point,
): Point {
  const axis = (
    start: number,
    end: number,
    outerStart: number,
    outerEnd: number,
    before: number,
    after: number,
  ) => {
    let shift = Math.max(0, end + after - outerEnd);
    if (start - shift - before < outerStart) shift = start - before - outerStart;
    return shift;
  };
  return {
    x: axis(
      inner.left,
      inner.right,
      outer.left,
      outer.right,
      paddingTopLeft.x,
      paddingBottomRight.x,
    ),
    y: axis(
      inner.top,
      inner.bottom,
      outer.top,
      outer.bottom,
      paddingTopLeft.y,
      paddingBottomRight.y,
    ),
  };
}
