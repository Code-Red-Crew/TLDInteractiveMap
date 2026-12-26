import { ROOM_COLORS as COLORS } from '../constants/rooms';
import { addSeat, addSteeringWheel, wheels } from './insideParts';
import type { ShapeFrame, Span } from './shapeFrame';

/** A pickup, front up in the drawing. The front of a wreck is pushed in on one side. */
export function addTruck(frame: ShapeFrame, color: string, isWreck = false) {
  const under = -0.35;
  wheels(frame, [-0.98, 0.98], [-2.03, 1.51], 0.78, -0.75);
  // The front with its engine and lamps.
  frame.box([-1, 1], [-2.82, -1.45], [under, 0.62], color, color, 0.05);
  if (isWreck) frame.box([0.25, 1.06], [-2.9, -2.3], [0.1, 0.7], COLORS.iron, COLORS.iron, 0.18);
  frame.box([-0.78, 0.78], [-2.7, -1.6], [0.62, 0.66], color);
  frame.box([-0.55, 0.55], [-2.86, -2.78], [0.05, 0.45], COLORS.iron);
  for (const side of [-1, 1]) {
    frame.box([side * 0.8 - 0.14, side * 0.8 + 0.14], [-2.86, -2.78], [0.2, 0.45], COLORS.white);
    // Doors up to their windows, posts beside the windscreen and at the back.
    const wall: Span = side < 0 ? [-1.04, -0.92] : [0.92, 1.04];
    frame.box(wall, [-1.45, 0.3], [under, 0.72], color, COLORS.wallTop);
    frame.box(wall, [-1.42, -1.3], [0.72, 1.2], color, COLORS.wallTop);
    frame.box(wall, [0.16, 0.3], [0.72, 1.2], color, COLORS.wallTop);
    frame.box([side * 1.13 - 0.1, side * 1.13 + 0.1], [-1.12, -1.02], [0.75, 0.98], color);
  }
  frame.box([-0.92, 0.92], [-1.4, 0.3], [under, 0], COLORS.iron, COLORS.cover);
  frame.box([-0.92, 0.92], [-1.45, -1.38], [0.62, 1.12], COLORS.glass);
  frame.box([-0.92, 0.92], [0.2, 0.3], [0, 0.72], color, COLORS.wallTop);
  frame.box([-0.7, 0.7], [0.22, 0.28], [0.72, 1.12], COLORS.glass);
  frame.box([-0.92, 0.92], [-1.38, -1.02], [0.2, 0.62], COLORS.iron, COLORS.white);
  for (const u of [-0.52, 0.52]) {
    addSeat(frame, [u - 0.36, u + 0.36], [-0.74, 0.12], 'v1', -0.1);
    frame.box([u - 0.17, u + 0.17], [0, 0.1], [0.88, 1.08], COLORS.seatBack);
  }
  // The steering wheel, and the lever between the seats.
  addSteeringWheel(frame, -0.52, -0.86, 0.55);
  frame.box([-0.03, 0.03], [-0.86, -0.8], [0, 0.42], COLORS.iron);
  // The bed.
  frame.box([-1, 1], [0.4, 2.84], [under, 0.08], color, COLORS.board);
  for (let u = -0.72; u <= 0.72; u += 0.18)
    frame.box([u - 0.012, u + 0.012], [0.5, 2.72], [0.08, 0.09], COLORS.woodDark);
  for (const side of [-1, 1]) {
    frame.box(side < 0 ? [-1, -0.9] : [0.9, 1], [0.4, 2.84], [0.08, 0.6], color, COLORS.wallTop);
    frame.box(side < 0 ? [-0.9, -0.67] : [0.67, 0.9], [1.12, 1.86], [0.08, 0.36], color);
    frame.box([side * 0.92 - 0.06, side * 0.92 + 0.06], [2.82, 2.88], [0.1, 0.4], COLORS.lampRed);
  }
  frame.box([-0.9, 0.9], [0.4, 0.5], [0.08, 0.6], color, COLORS.wallTop);
  frame.box([-0.9, 0.9], [2.74, 2.84], [0.08, 0.6], color, COLORS.wallTop);
}

/** A car, front up in the drawing. The front of a wreck is pushed in. */
export function addSedan(frame: ShapeFrame, color: string, isWreck = false) {
  const under = -0.3;
  wheels(frame, [-0.98, 0.98], [-2.01, 1.31], 0.68, -0.62);
  frame.box([-0.98, 0.98], [-2.86, -1.5], [under, 0.48], color, color, 0.06);
  frame.box([-0.8, 0.8], [-2.66, -1.68], [0.48, 0.52], color, color, 0.04);
  if (isWreck) frame.box([-0.45, 0.45], [-2.94, -2.2], [0.1, 0.62], COLORS.iron, COLORS.iron, 0.2);
  frame.box([-1, 1], [1.72, 2.6], [under, 0.5], color, color, 0.06);
  for (const side of [-1, 1]) {
    const wall: Span = side < 0 ? [-1.06, -0.94] : [0.94, 1.06];
    frame.box(wall, [-1.5, 1.74], [under, 0.56], color, COLORS.wallTop);
    for (const v of [-1.36, 0, 1.36])
      frame.box(wall, [v - 0.05, v + 0.05], [0.56, 0.98], color, COLORS.wallTop);
    frame.box([side * 0.8 - 0.16, side * 0.8 + 0.16], [-2.9, -2.8], [0.12, 0.36], COLORS.white);
    frame.box([side * 0.8 - 0.14, side * 0.8 + 0.14], [2.56, 2.63], [0.12, 0.36], COLORS.lampRed);
    frame.box([side * 1.13 - 0.09, side * 1.13 + 0.09], [-1.16, -1.06], [0.6, 0.78], color);
  }
  frame.box([-0.94, 0.94], [-1.45, 1.3], [under, 0], COLORS.iron, COLORS.cover);
  frame.box([-0.9, 0.9], [-1.5, -1.43], [0.48, 0.94], COLORS.glass);
  frame.box([-0.86, 0.86], [1.4, 1.47], [0.48, 0.9], COLORS.glass);
  frame.box([-0.92, 0.92], [-1.4, -1.05], [0.16, 0.5], COLORS.iron, COLORS.white);
  for (const u of [-0.52, 0.52]) addSeat(frame, [u - 0.36, u + 0.36], [-0.7, 0.14], 'v1', -0.14);
  addSeat(frame, [-0.86, 0.86], [0.49, 1.22], 'v1', -0.14);
  frame.box([-0.1, 0.1], [-0.88, 0.04], [0, 0.26], COLORS.iron);
  frame.box([-0.03, 0.03], [-0.67, -0.61], [0.26, 0.42], COLORS.iron);
  addSteeringWheel(frame, -0.52, -0.88, 0.45);
}

/** A tractor, front up in the drawing. */
export function addTractor(frame: ShapeFrame) {
  const color = COLORS.tractor;
  wheels(frame, [-0.83, 0.83], [-1.74], 0.95, -0.95);
  for (const side of [-1, 1]) {
    const across: Span = side < 0 ? [-1.46, -0.92] : [0.92, 1.46];
    frame.box(across, [0.2, 2.1], [-0.95, 0.75], COLORS.tyre, COLORS.tyre, 0.14);
    frame.box(side < 0 ? [-1.2, -0.86] : [0.86, 1.2], [0.34, 1.36], [0.75, 0.86], color);
    // Posts of its cabin, and its low sides.
    const wall: Span = side < 0 ? [-0.86, -0.76] : [0.76, 0.86];
    frame.box(wall, [-0.42, 1.4], [-0.1, 0.35], color, COLORS.wallTop);
    for (const v of [-0.38, 1.36])
      frame.box(wall, [v - 0.05, v + 0.05], [0.35, 1.45], color, COLORS.wallTop);
    frame.box([side * 0.24 - 0.06, side * 0.24 + 0.06], [-2.24, -2.16], [0.35, 0.5], COLORS.white);
  }
  frame.box([-1, 1], [-1.8, -1.68], [-0.55, -0.42], COLORS.iron);
  frame.box([-0.34, 0.34], [-2.2, -0.4], [-0.4, 0.62], color, color, 0.05);
  frame.box([-0.2, 0.2], [-1.9, -0.5], [0.62, 0.66], COLORS.iron);
  frame.box([0.42, 0.52], [-1.35, -1.25], [0, 1.4], COLORS.iron);
  frame.box([-0.86, 0.86], [-0.42, 1.42], [-0.45, 0], COLORS.iron, COLORS.cover);
  frame.box([-0.74, 0.74], [-0.38, -0.32], [0.35, 1.3], COLORS.glass);
  frame.box([-0.74, 0.74], [1.32, 1.4], [0, 0.45], color, COLORS.wallTop);
  frame.box([-0.28, 0.28], [-0.3, 0.06], [0, 0.55], COLORS.iron, COLORS.white);
  addSteeringWheel(frame, 0, 0.24, 0.62);
  addSeat(frame, [-0.34, 0.34], [0.4, 1], 'v1', -0.05);
  for (const [u, v] of [
    [0.56, 0.44],
    [0.66, 0.5],
  ] as const)
    frame.box([u - 0.02, u + 0.02], [v - 0.02, v + 0.02], [0, 0.5], COLORS.iron);
  frame.box([-0.3, 0.3], [1.42, 1.9], [-0.5, -0.2], COLORS.iron);
}
