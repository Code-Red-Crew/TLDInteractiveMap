import { AXIS_COLORS } from '../../constants/axes';
import { HANDLES, WORKSHOP_COLORS } from '../../constants/workshop';
import type { Axis } from '../../enums/Axis';
import type { Point } from '../../types/geometry';
import type { Box3, Position3 } from '../../types/space';
import { alongAxis } from '../../utils/axes';
import { turned } from '../../utils/moveShapes';

/** What a press on the open thing does: moves it over the ground, turns it, or moves it along one axis. */
export type Grip = 'move' | 'turn' | Axis;

type Place = (position: Position3) => (Point & { away: number }) | undefined;

/** The open thing, for its handles. */
export interface Held {
  /** What it turns around. */
  spot: Position3;
  /** Where its arrows begin. */
  middle: Position3;
  turn: number;
  /** The room of its shape. Undefined for a marker or a dot. */
  box: Box3 | undefined;
  canTurn: boolean;
  /** Along these it can be moved. */
  axes: readonly Axis[];
}

interface Arrow {
  axis: Axis;
  from: Point;
  to: Point;
  /** The axis itself, past both ends of the arrow. */
  line: readonly Point[];
}

interface Handles {
  ring: readonly Point[];
  turn: Point | undefined;
  arrows: readonly Arrow[];
}

const cornersOf = ({ low, high }: Box3): Position3[] =>
  [low.y, high.y].flatMap((y) => [
    { x: low.x, y, z: low.z },
    { x: high.x, y, z: low.z },
    { x: high.x, y, z: high.z },
    { x: low.x, y, z: high.z },
  ]);

/** Where the handles are on the screen. `focal` is how many pixels a metre has that is a metre away. */
export function handlesOf(held: Held, place: Place, focal: number): Handles {
  const { spot, middle, turn, box, canTurn, axes } = held;
  const [atSpot, from] = [place(spot), place(middle)];
  if (!atSpot || !from) return { ring: [], turn: undefined, arrows: [] };

  const reach = box
    ? Math.max(...cornersOf(box).map((corner) => Math.hypot(corner.x - spot.x, corner.z - spot.z)))
    : 0;
  const radius = Math.max(reach, (HANDLES.leastRing * atSpot.away) / focal);
  const onRing = (degrees: number) => {
    // 0 is north, as for the turn of the map.
    const [x, z] = turned(0, -radius, degrees);
    return place({ x: spot.x + x, y: spot.y, z: spot.z + z });
  };
  const ring = canTurn
    ? Array.from({ length: HANDLES.ringPoints + 1 }, (_, i) =>
        onRing((i / HANDLES.ringPoints) * 360),
      )
    : [];

  // As long on the screen however far away it is.
  const metres = (HANDLES.arrow * from.away) / focal;
  const arrows = axes.flatMap((axis): Arrow[] => {
    const to = place(alongAxis(middle, axis, metres));
    if (!to || Math.hypot(to.x - from.x, to.y - from.y) < HANDLES.leastArrow) return [];
    const line = Array.from({ length: 2 * HANDLES.axisReach + 1 }, (_, i) =>
      place(alongAxis(middle, axis, (i - HANDLES.axisReach) * metres)),
    );
    return [{ axis, from, to, line: line.filter((point) => point !== undefined) }];
  });
  return {
    ring: ring.filter((point) => point !== undefined),
    turn: canTurn ? onRing(turn + HANDLES.turnAt) : undefined,
    arrows,
  };
}

const isNear = (a: Point | undefined, b: Point) =>
  a !== undefined && Math.hypot(a.x - b.x, a.y - b.y) <= HANDLES.reach;

/** How far a point is from the part of an arrow that can be taken. */
function distanceToArrow({ from, to }: Arrow, { x, y }: Point): number {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const part = ((x - from.x) * dx + (y - from.y) * dy) / (dx * dx + dy * dy);
  const on = Math.min(Math.max(part, HANDLES.arrowFrom), 1);
  return Math.hypot(x - from.x - dx * on, y - from.y - dy * on);
}

export function handleAt({ turn, arrows }: Handles, point: Point): Grip | undefined {
  const [nearest] = arrows
    .map((arrow) => ({ axis: arrow.axis, far: distanceToArrow(arrow, point) }))
    .filter(({ far }) => far <= HANDLES.reach)
    .sort((a, b) => a.far - b.far);
  if (isNear(turn, point) && !(nearest && nearest.far < HANDLES.reach / 3)) return 'turn';
  return nearest?.axis;
}

/** An arrow with its axis. The one that is used stands out, and shows how far its axis goes. */
function paintArrow(
  context: CanvasRenderingContext2D,
  { axis, from, to, line: whole }: Arrow,
  isUsed: boolean,
) {
  const color = AXIS_COLORS[axis];
  context.save();
  context.strokeStyle = color;
  context.globalAlpha = isUsed ? 0.9 : 0.35;
  context.lineWidth = isUsed ? 2 : 1.5;
  context.beginPath();
  whole.forEach(({ x, y }, index) => (index === 0 ? context.moveTo(x, y) : context.lineTo(x, y)));
  context.stroke();

  context.globalAlpha = 1;
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const at = (back: number, side: number): Point => ({
    x: to.x - Math.cos(angle) * back - Math.sin(angle) * side,
    y: to.y - Math.sin(angle) * back + Math.cos(angle) * side,
  });
  const neck = at(HANDLES.head, 0);
  // Dark under bright, so it shows on snow and on dark walls.
  for (const [stroke, width] of [
    [WORKSHOP_COLORS.handleEdge, isUsed ? 8 : 6],
    [color, isUsed ? 5 : 3],
  ] as const) {
    context.strokeStyle = stroke;
    context.lineWidth = width;
    context.beginPath();
    context.moveTo(from.x, from.y);
    context.lineTo(neck.x, neck.y);
    context.stroke();
  }
  const half = HANDLES.head * (isUsed ? 0.62 : 0.5);
  const [left, right] = [at(HANDLES.head, half), at(HANDLES.head, -half)];
  context.beginPath();
  context.moveTo(to.x, to.y);
  context.lineTo(left.x, left.y);
  context.lineTo(right.x, right.y);
  context.closePath();
  context.fillStyle = color;
  context.strokeStyle = WORKSHOP_COLORS.handleEdge;
  context.lineWidth = 3;
  context.lineJoin = 'round';
  context.stroke();
  context.fill();

  const name = at(-HANDLES.head, 0);
  context.font = '700 14px sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.strokeText(axis.toUpperCase(), name.x, name.y);
  context.fillText(axis.toUpperCase(), name.x, name.y);
  context.restore();
}

function line(context: CanvasRenderingContext2D, points: readonly Point[], bright: string) {
  context.beginPath();
  points.forEach(({ x, y }, index) => (index === 0 ? context.moveTo(x, y) : context.lineTo(x, y)));
  // Dark under bright, so it shows on snow and on dark walls.
  for (const [color, width] of [
    [WORKSHOP_COLORS.handleEdge, 4],
    [bright, 2],
  ] as const) {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.stroke();
  }
}

export function paintDot(
  context: CanvasRenderingContext2D,
  { x, y }: Point,
  color: string,
  radius: number = HANDLES.radius,
) {
  context.beginPath();
  context.arc(x, y, radius, 0, 2 * Math.PI);
  context.fillStyle = color;
  context.fill();
  context.strokeStyle = WORKSHOP_COLORS.handleEdge;
  context.lineWidth = 2;
  context.stroke();
}

export function paintHandles(
  context: CanvasRenderingContext2D,
  { box }: Held,
  { ring, turn, arrows }: Handles,
  place: Place,
  /** The handle that is held, or that the pointer is on. */
  used: Grip | undefined,
) {
  if (box) {
    const corners = cornersOf(box).map(place);
    for (let i = 0; i < 4; i++) {
      const next = (i + 1) % 4;
      for (const [from, to] of [
        [i, next],
        [i + 4, next + 4],
        [i, i + 4],
      ] as const) {
        const [a, b] = [corners[from], corners[to]];
        if (a && b) line(context, [a, b], WORKSHOP_COLORS.box);
      }
    }
  }
  line(context, ring, WORKSHOP_COLORS.ring);
  if (turn) {
    const radius = HANDLES.radius * (used === 'turn' ? 1.4 : 1);
    paintDot(context, turn, WORKSHOP_COLORS.ring, radius);
  }
  for (const arrow of arrows) paintArrow(context, arrow, arrow.axis === used);
  const [start] = arrows;
  if (!start) return;
  context.beginPath();
  context.arc(start.from.x, start.from.y, HANDLES.radius, 0, 2 * Math.PI);
  context.strokeStyle = WORKSHOP_COLORS.between;
  context.lineWidth = 2;
  context.stroke();
}
