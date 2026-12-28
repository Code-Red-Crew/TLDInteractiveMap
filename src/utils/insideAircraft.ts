import { ROOM_COLORS as COLORS } from '../constants/rooms';
import { addHull, addSeat, wheels } from './insideParts';
import type { ShapeFrame, Span } from './shapeFrame';

/** Crashed, nose down in the drawing: its tail is torn off, and one wing is broken. */
export function addCrashedBushPlane(frame: ShapeFrame) {
  const color = COLORS.plane;
  const wall = 0.82;
  // Clockwise around the body, from the torn end.
  const body = [
    [0.02, -2.6],
    [0.3, -2.3],
    [0.74, -2.5],
    [0.96, -1.1],
    [0.92, 0.2],
    [0.72, 1.4],
    [0.64, 1.95],
    [-0.88, 1.95],
    [-0.8, 1.1],
    [-0.62, 0.3],
    [-0.4, -0.7],
    [-0.18, -1.75],
  ] as const;
  frame.prism(body, [-0.45, 0], color, COLORS.cover);
  // Before the feet of the pilot is the engine, and the end behind the seats is open.
  addHull(frame, body, [0, wall], { color, open: [0, 1, 6] });
  frame.box([-0.52, 0.86], [-1.76, -1.68], [0, wall], color, COLORS.wallTop);
  // The nose with the engine, and what turned before it.
  frame.prism(
    [
      [-0.88, 1.95],
      [0.64, 1.95],
      [0.62, 2.7],
      [0.4, 3.24],
      [-0.62, 3.24],
      [-0.86, 2.7],
    ],
    [-0.4, 0.6],
    color,
  );
  frame.box([-0.74, 0.5], [2.1, 3.05], [0.6, 0.66], color);
  frame.box([-0.82, 0.58], [1.62, 1.7], [0.45, 1.05], COLORS.glass);
  frame.box([-0.74, 0.58], [1.4, 1.62], [0, 0.5], COLORS.iron, COLORS.white);
  frame.box([-0.24, 0.02], [3.24, 3.6], [0.02, 0.28], COLORS.white, COLORS.white, 0.05);
  frame.box([-0.1, 1.28], [3.52, 3.66], [0.08, 0.22], COLORS.iron);
  frame.box([-1.26, -0.12], [3.36, 3.5], [0.08, 0.22], COLORS.iron);
  // Both wings, cut at the body.
  frame.prism(
    [
      [0.92, -0.12],
      [4.02, 0.24],
      [3.96, 0.8],
      [3.72, 1.45],
      [3.5, 1.62],
      [0.72, 1.34],
    ],
    [0.66, 0.82],
    color,
  );
  frame.prism(
    [
      [-0.5, -0.32],
      [-0.74, 1.08],
      [-1.28, 1.05],
      [-1.48, 0.84],
      [-1.32, 0.64],
      [-1.4, 0.4],
      [-1.3, 0.2],
      [-1.36, 0],
      [-1.2, -0.34],
    ],
    [0.66, 0.82],
    color,
  );
  for (const [u, v, turn] of [
    [0.34, 0.92, 0],
    [-0.28, 0.74, 4],
    [0.5, 0, 0],
    [-0.02, -0.26, 24],
  ] as const) {
    const seat = frame.moved(u, v).turned((turn * Math.PI) / 180);
    addSeat(seat, [-0.23, 0.23], [-0.26, 0.22], 'v0', -0.08);
  }
  // Two yokes.
  for (const u of [-0.34, 0.3]) {
    frame.box([u - 0.02, u + 0.02], [1.3, 1.44], [0.42, 0.47], COLORS.iron);
    frame.box([u - 0.12, u + 0.12], [1.27, 1.31], [0.4, 0.5], COLORS.iron);
  }
}

/** The same plane in one piece, nose down in the drawing. */
export function addBushPlane(frame: ShapeFrame) {
  const color = COLORS.plane;
  const wall = 0.82;
  const cabin = [
    [-0.46, -1.8],
    [0.46, -1.8],
    [0.64, -0.4],
    [0.7, 0.8],
    [0.7, 1.95],
    [-0.7, 1.95],
    [-0.7, 0.8],
    [-0.64, -0.4],
  ] as const;
  frame.prism(cabin, [-0.45, 0], color, COLORS.cover);
  addHull(frame, cabin, [0, wall], { color, open: [4] });
  // The tail, which gets thinner, with its fins.
  frame.prism(
    [
      [-0.13, -6],
      [0.13, -6],
      [0.37, -3.5],
      [0.52, -1.85],
      [-0.52, -1.85],
      [-0.37, -3.5],
    ],
    [-0.3, 0.55],
    color,
  );
  for (const side of [-1, 1]) {
    const across: Span = side < 0 ? [-2.47, -0.2] : [0.2, 2.47];
    frame.box(across, [-6.1, -4.78], [0.35, 0.47], color);
    // High over the cabin in truth: drawn beside it, so that the seats can be seen.
    frame.box(
      side < 0 ? [-8.35, -0.75] : [0.75, 8.35],
      [-0.8, 1.06],
      [wall - 0.1, wall + 0.06],
      color,
    );
  }
  frame.box([-0.05, 0.05], [-6, -4.8], [0.5, 1.5], color);
  frame.prism(
    [
      [-0.7, 1.95],
      [0.7, 1.95],
      [0.66, 3],
      [0.4, 3.52],
      [-0.4, 3.52],
      [-0.66, 3],
    ],
    [-0.4, 0.6],
    color,
  );
  frame.box([-0.62, 0.62], [1.96, 2.04], [0.45, 1.05], COLORS.glass);
  frame.box([-0.6, 0.6], [1.68, 1.94], [0, 0.5], COLORS.iron, COLORS.white);
  frame.box([-1.2, 1.2], [3.6, 3.7], [0.05, 0.22], COLORS.iron);
  frame.box([-0.13, 0.13], [3.5, 3.76], [0, 0.26], COLORS.white, COLORS.white, 0.04);
  for (const u of [-0.31, 0.31]) {
    addSeat(frame, [u - 0.21, u + 0.21], [0.74, 1.3], 'v0', -0.08);
    frame.box([u - 0.12, u + 0.12], [1.55, 1.59], [0.4, 0.5], COLORS.iron);
  }
  addSeat(frame, [-0.5, 0.5], [-0.16, 0.38], 'v0', -0.08);
  wheels(frame, [-1.1, 1.1], [1.4], 0.6, -1.15);
}

/** Nose down in the drawing, on skids. */
export function addHelicopter(frame: ShapeFrame) {
  const color = COLORS.helicopter;
  const wall = 0.85;
  const cabin = [
    [-0.62, -1.4],
    [0.62, -1.4],
    [0.84, -0.4],
    [0.9, 0.6],
    [0.88, 2.1],
    [0.68, 2.72],
    [-0.68, 2.72],
    [-0.88, 2.1],
    [-0.9, 0.6],
    [-0.84, -0.4],
  ] as const;
  frame.prism(cabin, [-0.35, 0], color, COLORS.cover);
  addHull(frame, cabin, [0, wall], { color, open: [1, 5, 9] });
  frame.box([-0.62, 0.62], [2.62, 2.72], [0, 0.4], color, COLORS.wallTop);
  frame.box([-0.6, 0.6], [2.66, 2.7], [0.4, wall], COLORS.glass);
  frame.box([-0.66, 0.66], [2.28, 2.6], [0, 0.5], COLORS.iron, COLORS.white);
  // The engine behind the cabin, the tail and its fins.
  frame.prism(
    [
      [-0.2, -3.06],
      [0.2, -3.06],
      [0.62, -1.45],
      [-0.62, -1.45],
    ],
    [-0.3, 1.1],
    color,
  );
  frame.prism(
    [
      [-0.05, -10.4],
      [0.05, -10.4],
      [0.16, -3],
      [-0.16, -3],
    ],
    [0.35, 0.75],
    color,
  );
  for (const v of [-7.13, -6.36]) frame.box([-1.46, 1.46], [v - 0.3, v + 0.3], [0.5, 0.6], color);
  frame.box([-0.05, 0.05], [-10.4, -9], [0.7, 1.9], color);
  frame.box([0.12, 0.18], [-9.5, -6.9], [0.95, 1.1], COLORS.iron);
  for (const side of [-1.24, 1.24]) {
    frame.box([side - 0.05, side + 0.05], [-1.94, 2.62], [-0.85, -0.75], COLORS.iron);
    for (const v of [-1.04, 1.3]) {
      frame.beam(frame.at(side, v, -0.8), frame.at(side * 0.6, v, -0.3), 0.09, COLORS.iron);
    }
  }
  frame.box([0.98, 1.42], [-0.95, -0.04], [-0.1, 0.12], COLORS.iron);
  // Its blades lie as they stopped.
  for (const [u, v] of [
    [3.27, -6.14],
    [-3.46, -1.32],
    [6.72, 2.56],
    [-1.8, 6.36],
  ] as const) {
    frame.beam(frame.at(u * 0.14, v * 0.14, 1.35), frame.at(u, v, 1.1), 0.12, COLORS.iron);
  }
  for (const [u, v, back] of [
    [-0.42, -0.86, 'v0'],
    [0.42, -0.86, 'v0'],
    [-0.44, 0.62, 'v1'],
    [0.44, 0.62, 'v1'],
    [-0.46, 1.48, 'v0'],
    [0.46, 1.48, 'v0'],
  ] as const) {
    addSeat(frame, [u - 0.24, u + 0.24], [v - 0.3, v + 0.3], back, -0.08);
  }
}

/** Three seats beside each other, whose backs are towards the tail. */
function addRow(frame: ShapeFrame, u: number, v: number) {
  addSeat(frame, [u, u + 1.92], [v, v + 0.82], 'v0', -0.05);
  for (const part of [0.63, 1.29]) {
    frame.box([u + part - 0.03, u + part + 0.03], [v + 0.1, v + 0.8], [0.4, 0.62], COLORS.iron);
  }
}

/** The front of an airliner with one wing, nose down in the drawing. */
export function addAirlinerFront(frame: ShapeFrame) {
  const color = COLORS.airliner;
  const wall = 1.25;
  frame.box([-3.45, 3.45], [-2, 21.4], [-0.5, 0], color, COLORS.cover);
  for (const side of [-1, 1]) {
    const across: Span = side < 0 ? [-3.45, -3.2] : [3.2, 3.45];
    frame.box(across, [-2.3, 21.9], [0, 0.8], color, COLORS.wallTop);
    // Small windows in a row.
    for (let v = -2.1; v < 21.5; v += 0.72) {
      frame.box(across, [v, v + 0.38], [0.8, wall], color, COLORS.wallTop);
      if (v < 20.9)
        frame.box(
          [across[0] + 0.08, across[1] - 0.08],
          [v + 0.38, v + 0.72],
          [0.8, 1.15],
          COLORS.glass,
        );
    }
    frame.box(
      side < 0 ? [-3.06, -0.8] : [0.8, 3.06],
      [23.95, 24.1],
      [0, wall],
      color,
      COLORS.wallTop,
    );
    frame.box(
      side < 0 ? [-3.2, -0.9] : [0.9, 3.2],
      [21.36, 21.46],
      [0, wall],
      color,
      COLORS.wallTop,
    );
  }
  const nose = [
    [-3.45, 21.4],
    [3.45, 21.4],
    [3.4, 24],
    [3, 26.6],
    [1.9, 29.3],
    [0.6, 30.9],
    [-0.6, 30.9],
    [-1.9, 29.3],
    [-3, 26.6],
    [-3.4, 24],
  ] as const;
  frame.prism(nose, [-0.5, 0], color, COLORS.cover);
  addHull(frame, nose, [0, 0.8], { color, open: [0, 1, 9], thick: 0.2 });
  addHull(
    frame,
    nose.map(([u, v]) => [u * 0.96, v - 0.1] as const),
    [0.8, wall],
    { color: COLORS.glass, open: [0, 1, 2, 5, 8, 9], thick: 0.05 },
  );
  frame.box([-1.9, 1.9], [27.3, 28], [0, 0.75], COLORS.iron, COLORS.white);
  for (const u of [-0.95, 0.95]) addSeat(frame, [u - 0.35, u + 0.35], [25.7, 26.5], 'v0');
  // The wing with its engine, and what is left of the other.
  frame.prism(
    [
      [-3.5, 2.3],
      [-3.5, 15.7],
      [-10.5, 10.6],
      [-17.3, 7.3],
      [-27.2, 2],
      [-28, 0.5],
      [-27, -1],
      [-23.2, -0.9],
      [-18.5, 0.6],
      [-14.7, 3],
      [-11.9, 2.2],
    ],
    [-0.1, 0.35],
    color,
  );
  frame.prism(
    [
      [3.5, 2],
      [5.1, 5.2],
      [5, 10.3],
      [6.9, 12.1],
      [5.2, 13.6],
      [3.5, 16],
    ],
    [-0.1, 0.35],
    color,
  );
  frame.box([-12.9, -9], [9.4, 15.4], [-1.6, 0.3], COLORS.glass, color, 0.5);
  const left = [
    -0.49, 0.81, 2.26, 3.86, 5.36, 6.76, 8.16, 9.61, 11.11, 12.56, 14.06, 15.56, 17.01, 18.66,
  ];
  const right = [0.96, 2.46, 3.86, 5.36, 6.76, 8.16, 9.66, 11.16, 12.36, 13.66];
  for (const v of left) addRow(frame, -3.08, v);
  for (const v of right) addRow(frame, 1.06, v);
  // Some were torn from the floor.
  for (const [u, v, turn] of [
    [-0.6, 16.4, 38],
    [1.9, 19.9, -66],
    [-0.1, 20.55, 14],
    [1.7, 22.1, 64],
  ] as const) {
    addRow(frame.moved(u, v).turned((turn * Math.PI) / 180), -0.96, -0.41);
  }
}

/** A piece from the middle of an airliner, torn off at both ends. */
export function addAirlinerMiddle(frame: ShapeFrame) {
  const color = COLORS.airliner;
  const floor = [
    [-3.2, -7],
    [-2.3, -6.7],
    [-0.6, -6.2],
    [1.3, -6.6],
    [2.4, -8.4],
    [3.1, -6.5],
    [3.45, 1.7],
    [1.2, 1.85],
    [-0.4, 0.9],
    [-1.4, 2.2],
    [-3.6, 3.1],
    [-3.3, -3],
  ] as const;
  frame.prism(floor, [-0.5, 0], color, COLORS.cover);
  for (const side of [-1, 1]) {
    const across: Span = side < 0 ? [-3.4, -3.15] : [3.15, 3.4];
    for (let v = side < 0 ? -6.9 : -6.4; v < (side < 0 ? 2.4 : 1.2); v += 0.72) {
      frame.box(across, [v, v + 0.72], [-0.5, 0.8], color, COLORS.wallTop);
      // Broken off lower towards the ends.
      if (Math.abs(v + 2.4) < 3.2)
        frame.box(across, [v, v + 0.38], [0.8, 1.25], color, COLORS.wallTop);
    }
  }
  for (const v of [-3.14, -1.74, -0.34]) addRow(frame, -2.92, v);
  for (const v of [-6.34, -4.99, -3.19, -1.59]) addRow(frame, 0.96, v);
  for (const [u, v, turn] of [
    [-0.6, 2.35, 40],
    [1.3, 2.62, -32],
  ] as const) {
    addRow(frame.moved(u, v).turned((turn * Math.PI) / 180), -0.96, -0.44);
  }
}
