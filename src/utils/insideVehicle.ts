import { ROOM_COLORS as COLORS } from '../constants/rooms';
import type { InsideVehicle } from '../data/roomsSchema';
import { VehicleInside } from '../enums/VehicleInside';
import type { Land } from '../types/space';
import { ShapeFrame, type Span } from './shapeFrame';
import { ShapeMesh } from './shapeMesh';

// Metres in the axes of our flat drawings, design/vehicles: u to the right and v down the drawing. What stands on them
// is where the drawing has it. Heights are over the floor, and everything is cut off at about that of a chest.

const wheels = (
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
function addSeat(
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

/** What a railway car stands on, seen from the side: a frame, two sets of wheels and the couplers. */
function addUnderneath(frame: ShapeFrame, halfWidth: number, halfLength: number) {
  frame.box([-halfWidth, halfWidth], [-halfLength, halfLength], [-0.3, -0.02], COLORS.iron);
  for (const end of [-1, 1]) {
    const middle = end * halfLength * 0.66;
    wheels(
      frame,
      [-halfWidth + 0.45, halfWidth - 0.45],
      [middle - 0.75, middle + 0.75],
      0.85,
      -1.1,
    );
    frame.box(
      [-0.14, 0.14],
      end < 0 ? [-halfLength - 1.1, -halfLength] : [halfLength, halfLength + 1.1],
      [-0.3, -0.06],
      COLORS.iron,
    );
  }
}

/** Closed, for goods. One of its doors is shut, the other stands open. */
function addWagon(frame: ShapeFrame) {
  const [half, end, wall] = [2.22, 7.16, 1.5];
  addUnderneath(frame, half, end);
  for (let board = 0; board < 32; board++) {
    const v = -6.96 + board * 0.435;
    frame.box([-2, 2], [v, v + 0.415], [-0.02, 0.03], board % 2 ? COLORS.board : COLORS.boardOther);
  }
  const color = COLORS.wagon;
  for (const side of [-1, 1]) {
    const across: Span = side < 0 ? [-half, -2] : [2, half];
    const out: Span = side < 0 ? [-half - 0.08, -half] : [half, half + 0.08];
    frame.box(across, [-end, -1.9], [0, wall], color, COLORS.wallTop);
    frame.box(across, [1.98, end], [0, wall], color, COLORS.wallTop);
    frame.box(
      [-half, half],
      side < 0 ? [-end, -end + 0.2] : [end - 0.2, end],
      [0, wall],
      color,
      COLORS.wallTop,
    );
    for (const v of [-7.1, -5.3, -3.6, -1.95, 2.02, 3.7, 5.4, 7]) {
      frame.box(out, [v - 0.06, v + 0.06], [-0.05, wall], COLORS.woodDark);
      frame.box(
        side < 0 ? [-2, -1.94] : [1.94, 2],
        [v - 0.05, v + 0.05],
        [0.03, wall],
        COLORS.woodDark,
      );
    }
  }
  for (const [across, along] of [
    [
      [2.26, 2.46],
      [-1.84, 1.96],
    ],
    [
      [-2.48, -2.28],
      [1.04, 4.84],
    ],
  ] satisfies [Span, Span][]) {
    frame.box(across, along, [0, wall], COLORS.woodDark, COLORS.wallTop);
    for (const y of [0.4, 1])
      frame.box([across[0] - 0.02, across[1] + 0.02], along, [y, y + 0.09], color);
  }
}

/** For people: benches at both ends and along the sides, and the cover of its engine. */
function addRailSpeeder(frame: ShapeFrame) {
  const [half, end, sill, wall] = [2.22, 5.22, 0.95, 1.55];
  addUnderneath(frame, half - 0.2, end - 0.1);
  frame.box([-2.04, 2.04], [-5.04, 5.04], [-0.02, 0.03], COLORS.cover, COLORS.board);
  for (let line = -4.5; line <= 4.5; line += 0.5) {
    frame.box([-2, 2], [line - 0.012, line + 0.012], [0.03, 0.035], COLORS.woodDark);
  }
  const color = COLORS.speeder;
  // The doorways are at different places of the two sides. Windows are where only the wall under them is.
  const left: readonly Span[] = [
    [-end, -0.86],
    [0.86, end],
  ];
  const right: readonly Span[] = [
    [-end, 1.04],
    [2.8, end],
  ];
  const leftWindows: readonly Span[] = [
    [-4.74, -3],
    [-2.8, -1.06],
    [1.06, 2.8],
    [3, 4.74],
  ];
  const rightWindows: readonly Span[] = [
    [-4.74, -3],
    [-2.8, -1.06],
    [3, 4.74],
  ];
  for (const [across, walls, windows] of [
    [[-half, -2.06], left, leftWindows],
    [[2.06, half], right, rightWindows],
  ] satisfies [Span, readonly Span[], readonly Span[]][]) {
    const glass: Span = [across[0] + 0.05, across[1] - 0.05];
    for (const [from, to] of walls) {
      frame.box(across, [from, to], [-0.2, sill], color, COLORS.wallTop);
      const inside = windows.filter(([a, b]) => a >= from && b <= to);
      let at = from;
      for (const [a, b] of [...inside, [to, to] as const]) {
        if (a > at) frame.box(across, [at, a], [sill, wall], color, COLORS.wallTop);
        if (b > a) frame.box(glass, [a, b], [sill, wall - 0.05], COLORS.glass);
        at = b;
      }
    }
  }
  for (const side of [-1, 1]) {
    const along: Span = side < 0 ? [-end, -end + 0.16] : [end - 0.16, end];
    frame.box([-half, half], along, [-0.2, sill], color, COLORS.wallTop);
    for (const u of [-half + 0.24, 0, half - 0.24]) {
      frame.box([u - 0.24, u + 0.24], along, [sill, wall], color, COLORS.wallTop);
    }
    for (const [a, b] of [
      [-1.74, -0.24],
      [0.24, 1.74],
    ] satisfies Span[]) {
      frame.box([a, b], [along[0] + 0.04, along[1] - 0.04], [sill, wall - 0.05], COLORS.glass);
    }
  }
  addSeat(frame, [-1.7, -0.1], [-5.02, -4.2], 'v0');
  addSeat(frame, [0.1, 1.7], [-5.02, -4.2], 'v0');
  addSeat(frame, [-1.7, -0.1], [4.2, 5.02], 'v1');
  addSeat(frame, [0.1, 1.7], [4.2, 5.02], 'v1');
  addSeat(frame, [-2.03, -1.16], [-2.86, -1.24], 'u0');
  addSeat(frame, [-2.03, -1.16], [1.24, 2.86], 'u0');
  addSeat(frame, [1.16, 2.03], [-3.76, -2.14], 'u1');
  // The driver sits before this, with a wheel to turn.
  frame.box([0.4, 2.04], [-1.08, 0.88], [0, 0.95], COLORS.cover, COLORS.speeder);
  frame.box([0.52, 1.6], [-0.92, 0.74], [0.95, 1], COLORS.cover);
  for (const v of [-0.6, -0.4, -0.2, 0])
    frame.box([0.7, 1.42], [v - 0.03, v + 0.03], [1, 1.02], COLORS.woodDark);
  frame.box([0.21, 0.27], [-0.19, -0.13], [0, 1.05], COLORS.iron);
  frame.box([0.08, 0.4], [-0.32, 0], [1.05, 1.09], COLORS.iron);
  // Steps under the doors.
  frame.box([-2.64, -half], [-0.86, 0.86], [-0.55, -0.45], COLORS.iron);
  frame.box([half, 2.64], [1.08, 2.84], [-0.55, -0.45], COLORS.iron);
}

/** A pickup, front up in the drawing. */
function addTruck(frame: ShapeFrame) {
  const color = COLORS.truck;
  const under = -0.35;
  wheels(frame, [-0.98, 0.98], [-2.03, 1.51], 0.78, -0.75);
  // The front with its engine and lamps.
  frame.box([-1, 1], [-2.82, -1.45], [under, 0.62], color, COLORS.truck, 0.05);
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
  frame.box([-0.55, -0.49], [-1.06, -0.86], [0.55, 0.61], COLORS.iron);
  frame.box([-0.73, -0.31], [-0.9, -0.86], [0.42, 0.78], COLORS.iron);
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

/** Crashed, nose down in the drawing: its tail is torn off, and one wing is broken. */
function addBushPlane(frame: ShapeFrame) {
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
  body.forEach((from, index) => {
    const to = body[(index + 1) % body.length] ?? from;
    // Before the feet of the pilot is the engine, and the end behind the seats is open.
    if (index < 2 || index === 6) return;
    const middle = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2] as const;
    const side = frame.moved(...middle).turned(Math.atan2(to[1] - from[1], to[0] - from[0]));
    const half = Math.hypot(to[0] - from[0], to[1] - from[1]) / 2 + 0.03;
    side.box([-half, half], [0, 0.09], [0, wall], color, COLORS.wallTop);
  });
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

const vehicles: Record<VehicleInside, (frame: ShapeFrame) => void> = {
  [VehicleInside.Wagon]: addWagon,
  [VehicleInside.RailSpeeder]: addRailSpeeder,
  [VehicleInside.Truck]: addTruck,
  [VehicleInside.BushPlane]: addBushPlane,
};

/** A vehicle with its roof off. */
export function insideVehicle({ vehicle, middle, turn }: InsideVehicle, land: Land): Float32Array {
  const mesh = new ShapeMesh();
  const [x, y] = middle;
  vehicles[vehicle](
    new ShapeFrame(mesh, { x: x * land.metresPerPixel, z: y * land.metresPerPixel, angle: turn }),
  );
  return mesh.data();
}
