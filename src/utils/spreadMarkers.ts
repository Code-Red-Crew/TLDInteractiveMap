import { GOLDEN_ANGLE, NEIGHBOURS, SPREAD_GAP, SPREAD_ROUNDS } from '../constants/markerGroups';
import type { DrawnMarker } from '../types/drawnMarker';
import type { Point } from '../types/geometry';

interface Body {
  drawn: DrawnMarker;
  home: Point;
  at: Point;
  /** A climb stays on its rope; the others make room for it. */
  isFixed: boolean;
}

/** How to move two badges apart that overlap, the short way. */
function pushApart(one: Body, other: Body): [Body, Point][] | undefined {
  const room = ((one.drawn.look.size + other.drawn.look.size) / 2) * SPREAD_GAP;
  const across = other.at.x - one.at.x;
  const down = other.at.y - one.at.y;
  const overlap = { x: room - Math.abs(across), y: room - Math.abs(down) };
  if (overlap.x <= 0.5 || overlap.y <= 0.5 || (one.isFixed && other.isFixed)) return undefined;
  const by = (part: number): Point =>
    overlap.x < overlap.y
      ? { x: overlap.x * part * (across < 0 ? -1 : 1), y: 0 }
      : { x: 0, y: overlap.y * part * (down < 0 ? -1 : 1) };
  if (one.isFixed) return [[other, by(1)]];
  if (other.isFixed) return [[one, by(-1)]];
  return [
    [one, by(-0.5)],
    [other, by(0.5)],
  ];
}

/** Finds the badges around one, without comparing it with all of them. */
class Squares {
  private readonly side: number;
  private readonly rows = new Map<number, Map<number, Set<Body>>>();

  constructor(side: number) {
    this.side = side;
  }

  private at({ at: { x, y } }: Body, across = 0, down = 0): Set<Body> | undefined {
    return this.rows.get(Math.floor(y / this.side) + down)?.get(Math.floor(x / this.side) + across);
  }

  add(body: Body) {
    const [column, row] = [Math.floor(body.at.x / this.side), Math.floor(body.at.y / this.side)];
    const squares = this.rows.get(row) ?? new Map<number, Set<Body>>();
    this.rows.set(row, squares);
    squares.set(column, (squares.get(column) ?? new Set()).add(body));
  }

  remove(body: Body) {
    this.at(body)?.delete(body);
  }

  around(body: Body): Body[] {
    return NEIGHBOURS.flatMap(([across, down]) => [...(this.at(body, across, down) ?? [])]);
  }
}

/**
 * How far to move the badges that lie over each other at a zoom level, in screen pixels, so that each can be seen
 * and opened. Badges with room are not in the result. The same markers always end up on the same places, whichever
 * is open.
 */
export function spreadMarkers(
  drawn: readonly DrawnMarker[],
  zoom: number,
): ReadonlyMap<DrawnMarker, Point> {
  const scale = 2 ** zoom;
  const inOrder = drawn.toSorted((a, b) => (a.marker.id < b.marker.id ? -1 : 1));
  const bodies = inOrder.map((marker, index): Body => {
    const home = { x: marker.spot.x * scale, y: marker.spot.y * scale };
    const isFixed = marker.marker.climb !== undefined;
    const angle = index * GOLDEN_ANGLE;
    const nudge = isFixed ? { x: 0, y: 0 } : { x: Math.cos(angle), y: Math.sin(angle) };
    return { drawn: marker, home, at: { x: home.x + nudge.x, y: home.y + nudge.y }, isFixed };
  });
  const squares = new Squares(Math.max(1, ...drawn.map(({ look }) => look.size)) * SPREAD_GAP);
  bodies.forEach((body) => squares.add(body));

  const moved = new Set<Body>();
  // Only a badge that moved can lie over another one again.
  let waiting: ReadonlySet<Body> = new Set(bodies);
  for (let round = 0; round < SPREAD_ROUNDS && waiting.size > 0; round++) {
    const next = new Set<Body>();
    for (const body of waiting) {
      for (const other of squares.around(body)) {
        if (other === body) continue;
        const push = pushApart(body, other);
        if (!push) continue;
        for (const [one, by] of push) {
          squares.remove(one);
          one.at.x += by.x;
          one.at.y += by.y;
          squares.add(one);
          next.add(one);
        }
      }
    }
    next.forEach((body) => moved.add(body));
    waiting = next;
  }
  return new Map(
    [...moved]
      .filter(({ isFixed }) => !isFixed)
      .map(({ drawn: marker, at, home }) => [marker, { x: at.x - home.x, y: at.y - home.y }]),
  );
}
