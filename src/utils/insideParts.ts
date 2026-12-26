import { ROOM_COLORS as COLORS } from '../constants/rooms';
import type { ShapeFrame, Span } from './shapeFrame';

// Metres in the axes of our flat drawings, design/vehicles: u to the right and v down the drawing. What stands on them
// is where the drawing has it. Heights are over the floor, and everything is cut off at about that of a chest.

export const wheels = (
  frame: ShapeFrame,
  us: readonly number[],
  vs: readonly number[],
  size: number,
  bottom: number,
) => {
  for (const u of us) {
    for (const v of vs) {
      frame.box(
        [u - 0.13, u + 0.13],
        [v - size / 2, v + size / 2],
        [bottom, bottom + size],
        COLORS.tyre,
        COLORS.tyre,
        0.06,
      );
    }
  }
};

/** A seat or bench whose back is on one side of it. */
export function addSeat(
  frame: ShapeFrame,
  [u0, u1]: Span,
  [v0, v1]: Span,
  back: 'u0' | 'u1' | 'v0' | 'v1',
  floor = 0,
) {
  const seat = floor + 0.45;
  frame.box([u0, u1], [v0, v1], [floor, seat], COLORS.seatBack, COLORS.seat);
  const thick = 0.14;
  const backs: Record<typeof back, readonly [Span, Span]> = {
    u0: [
      [u0, u0 + thick],
      [v0, v1],
    ],
    u1: [
      [u1 - thick, u1],
      [v0, v1],
    ],
    v0: [
      [u0, u1],
      [v0, v0 + thick],
    ],
    v1: [
      [u0, u1],
      [v1 - thick, v1],
    ],
  };
  frame.box(...backs[back], [seat, floor + 0.98], COLORS.seatBack);
}

/** Walls along a closed line, clockwise as seen from above, without some of its sides. */
export function addHull(
  frame: ShapeFrame,
  line: readonly (readonly [u: number, v: number])[],
  heights: Span,
  { color, open = [], thick = 0.09 }: { color: string; open?: readonly number[]; thick?: number },
) {
  line.forEach((from, index) => {
    if (open.includes(index)) return;
    const to = line[(index + 1) % line.length] ?? from;
    const side = frame
      .moved((from[0] + to[0]) / 2, (from[1] + to[1]) / 2)
      .turned(Math.atan2(to[1] - from[1], to[0] - from[0]));
    const half = Math.hypot(to[0] - from[0], to[1] - from[1]) / 2 + 0.03;
    side.box([-half, half], [0, thick], heights, color, COLORS.wallTop);
  });
}

/** A steering wheel on its column, before a seat whose back is towards positive v. */
export function addSteeringWheel(frame: ShapeFrame, u: number, v: number, height: number) {
  frame.box([u - 0.03, u + 0.03], [v - 0.18, v], [height, height + 0.06], COLORS.iron);
  frame.box(
    [u - 0.21, u + 0.21],
    [v - 0.02, v + 0.02],
    [height - 0.13, height + 0.22],
    COLORS.iron,
  );
}
