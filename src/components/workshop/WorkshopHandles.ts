import { HANDLES, WORKSHOP_COLORS } from '../../constants/workshop';
import type { Point } from '../../types/geometry';
import type { Box3, Position3 } from '../../types/space';
import { turned } from '../../utils/moveShapes';

/** What a press on the open thing does. */
export type Grip = 'move' | 'turn' | 'lift';

type Place = (position: Position3) => (Point & { away: number }) | undefined;

/** The open thing, for its handles. */
export interface Held {
  /** What it turns around. */
  spot: Position3;
  turn: number;
  /** The room of its shape. Undefined for a marker or a dot. */
  box: Box3 | undefined;
  canTurn: boolean;
  canLift: boolean;
}

interface Handles {
  ring: readonly Point[];
  turn: Point | undefined;
  lift: { from: Point; to: Point } | undefined;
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
  const { spot, turn, box, canTurn, canLift } = held;
  const middle = place(spot);
  if (!middle) return { ring: [], turn: undefined, lift: undefined };

  const reach = box
    ? Math.max(...cornersOf(box).map((corner) => Math.hypot(corner.x - spot.x, corner.z - spot.z)))
    : 0;
  const radius = Math.max(reach, (HANDLES.leastRing * middle.away) / focal);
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
  const top = box ? place({ x: spot.x, y: box.high.y, z: spot.z }) : middle;
  return {
    ring: ring.filter((point) => point !== undefined),
    turn: canTurn ? onRing(turn) : undefined,
    lift:
      canLift && top
        ? { from: top, to: { x: top.x, y: top.y - (box ? HANDLES.lift : HANDLES.liftMarker) } }
        : undefined,
  };
}

const isNear = (a: Point | undefined, b: Point) =>
  a !== undefined && Math.hypot(a.x - b.x, a.y - b.y) <= HANDLES.reach;

export function handleAt({ turn, lift }: Handles, point: Point): Grip | undefined {
  if (isNear(lift?.to, point)) return 'lift';
  if (isNear(turn, point)) return 'turn';
  return undefined;
}

function line(context: CanvasRenderingContext2D, points: readonly Point[]) {
  context.beginPath();
  points.forEach(({ x, y }, index) => (index === 0 ? context.moveTo(x, y) : context.lineTo(x, y)));
  // Dark under bright, so it shows on snow and on dark walls.
  for (const [color, width] of [
    [WORKSHOP_COLORS.handleEdge, 4],
    [WORKSHOP_COLORS.handle, 2],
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
  { ring, turn, lift }: Handles,
  place: Place,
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
        if (a && b) line(context, [a, b]);
      }
    }
  }
  line(context, ring);
  if (turn) paintDot(context, turn, WORKSHOP_COLORS.handle);
  if (lift) {
    line(context, [lift.from, lift.to]);
    paintDot(context, lift.to, WORKSHOP_COLORS.handle);
  }
}
