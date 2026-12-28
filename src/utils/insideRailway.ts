import { ROOM_COLORS as COLORS } from '../constants/rooms';
import { addSeat, wheels } from './insideParts';
import type { ShapeFrame, Span } from './shapeFrame';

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
export function addWagon(frame: ShapeFrame) {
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
export function addRailSpeeder(frame: ShapeFrame) {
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
