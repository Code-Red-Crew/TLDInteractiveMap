import {
  beam,
  between,
  block,
  COLORS,
  facing,
  fitted,
  mid,
  mix,
  pane,
  size,
  steps,
  tube,
} from './kit.mjs';

// Vehicles that the player looks into: the same as in vehicles.mjs, but hollow, and with their front at -x. Doors are things of their own.

const wheel = ([x, y], z, r, color, face) =>
  tube([x, y, z[0]], [x, y, z[1]], r, r, 8, color, { face });
const box = (x, y, z, thick, color, { floor = color, inner = mix(color, 0, 0.2) } = {}) => [
  ...block(x, [y[0], y[0] + thick], z, floor),
  ...z.flatMap((at, i) => block(x, y, i ? [at - thick, at] : [at, at + thick], color)),
  ...x.flatMap((at, i) =>
    block(
      i ? [at - thick, at] : [at, at + thick],
      y,
      [z[0] + thick, z[1] - thick],
      i ? color : inner,
    ),
  ),
];

export function openPickup(room) {
  const at = (part) => room.x[0] + size(room.x) * part;
  const z = [room.z[0] + 0.07, room.z[1] - 0.07];
  const paint = 0x676b6d;
  const seat = 0x8d9093;
  const [belly, bonnet, sill] = [0.62, 1.3, 1.36];
  const m = mid(z);
  return [
    ...block([at(0.05), at(0.97)], [belly - 0.2, belly], [z[0] + 0.35, z[1] - 0.35], COLORS.dark),
    ...block([at(0.06), at(0.31)], [belly, bonnet - 0.02], z, paint),
    ...block([at(0.04), at(0.06)], [belly - 0.1, belly + 0.2], z, COLORS.dark),
    ...block(
      [at(0.05), at(0.062)],
      [belly + 0.28, bonnet - 0.14],
      [z[0] + 0.4, z[1] - 0.4],
      COLORS.dark,
    ),
    ...[
      [z[0] + 0.08, z[0] + 0.36],
      [z[1] - 0.36, z[1] - 0.08],
    ].flatMap((s) => block([at(0.048), at(0.062)], [belly + 0.3, bonnet - 0.16], s, 0xa9bcc4)),
    // The cab: floor, dashboard with a wheel, two seats, a wall behind them.
    ...block([at(0.31), at(0.57)], [belly, belly + 0.1], z, 0x3b3f42),
    ...block([at(0.31), at(0.36)], [belly + 0.1, sill], [z[0] + 0.05, z[1] - 0.05], 0x3f4346),
    ...tube(
      [at(0.365), 1.22, z[1] - 0.55],
      [at(0.38), 1.26, z[1] - 0.55],
      0.17,
      0.17,
      8,
      COLORS.dark,
    ),
    ...[
      [z[0] + 0.16, z[0] + 0.76],
      [z[1] - 0.82, z[1] - 0.22],
    ].flatMap((s) => [
      ...block([at(0.43), at(0.53)], [belly + 0.1, belly + 0.36], s, seat),
      ...block([at(0.52), at(0.555)], [belly + 0.3, belly + 0.95], s, mix(seat, 0xffffff, 0.08)),
    ]),
    ...block([at(0.56), at(0.575)], [belly, sill + 0.05], z, paint),
    ...z.flatMap((s, i) => {
      const side = i ? [s - 0.05, s] : [s, s + 0.05];
      return [
        ...block([at(0.31), at(0.575)], [belly, belly + 0.16], side, paint),
        ...block([at(0.31), at(0.325)], [belly, 2], side, paint),
        ...block([at(0.555), at(0.575)], [belly, 2], side, paint),
      ];
    }),
    ...block([at(0.33), at(0.575)], [1.98, 2.06], z, paint, { lid: COLORS.snowBlue }),
    ...block([at(0.325), at(0.335)], [sill, 1.98], z, COLORS.glass),
    // The bed and its rack.
    ...box([at(0.585), at(0.99)], [belly, 1.22], z, 0.07, paint, { floor: 0x4a4f52, inner: paint }),
    ...block([at(0.74), at(0.85)], [belly + 0.07, belly + 0.32], [m - 0.25, m + 0.25], 0x55625f),
    ...[0.6, 0.79, 0.975].flatMap((p) =>
      z.flatMap((s, i) =>
        block(
          [at(p), at(p) + 0.06],
          [1.22, room.y[1] - 0.05],
          i ? [s - 0.06, s] : [s, s + 0.06],
          COLORS.dark,
        ),
      ),
    ),
    ...z.flatMap((s, i) =>
      block(
        [at(0.6), at(0.985)],
        [room.y[1] - 0.06, room.y[1]],
        i ? [s - 0.06, s] : [s, s + 0.06],
        COLORS.dark,
      ),
    ),
    ...[0.6, 0.975].flatMap((p) =>
      block([at(p), at(p) + 0.06], [room.y[1] - 0.06, room.y[1]], z, COLORS.dark),
    ),
    ...[0.2, 0.79].flatMap((p) =>
      z.flatMap((s, i) => [
        ...wheel(
          [at(p), 0.43],
          i ? [s - 0.18, s + 0.06] : [s - 0.06, s + 0.18],
          0.42,
          0x2f3234,
          0x777b7d,
        ),
        ...block(
          [at(p) - 0.5, at(p) + 0.5],
          [0.88, 0.95],
          i ? [s - 0.02, s + 0.05] : [s - 0.05, s + 0.02],
          COLORS.dark,
        ),
      ]),
    ),
    ...[0.03, 0.95].flatMap((p) => [
      ...[z[0] + 0.25, z[1] - 0.25].flatMap((s) => [
        ...wheel([at(p), 0.15], [s - 0.05, s + 0.05], 0.15, COLORS.dark, 0x55585a),
        ...beam([at(p), 0.15, s], [at(p + (p < 0.5 ? 0.03 : -0.03)), belly, s], 0.06, COLORS.dark),
      ]),
      ...beam([at(p), 0.15, z[0] + 0.25], [at(p), 0.15, z[1] - 0.25], 0.05, COLORS.dark),
    ]),
  ];
}
/** The crew's railcar: benches at both ends, and the raised seat of the driver on its cabinet. */
export function openRailcar(room) {
  const x = [room.x[0] + 1.15, room.x[1] - 1.15];
  const z = [room.z[0] + 0.42, room.z[1] - 0.42];
  const paint = 0xb48646;
  const edge = 0x935f33;
  const grey = 0x6d675c;
  const floor = 1.3;
  const top = 4.8;
  const m = mid(z);
  /** The doors are not across from each other. */
  const doors = [mid(x) + 1.9, mid(x)];
  const wallOf = (from, to, s, i) =>
    block([from, to], [floor - 0.1, 2.95], i ? [s - 0.08, s] : [s, s + 0.08], paint);
  return [
    ...block(x, [floor - 0.12, floor], z, 0x57524a, { lid: 0x6a655c }),
    ...z.flatMap((s, i) => [
      ...wallOf(x[0], doors[i] - 0.65, s, i),
      ...wallOf(doors[i] + 0.65, x[1], s, i),
      ...block(
        [doors[i] - 0.75, doors[i] + 0.75],
        [0.8, 0.92],
        i ? [s, room.z[1]] : [room.z[0], s],
        0x4a4236,
      ),
      ...[doors[i] - 0.65, doors[i] + 0.65].flatMap((d) =>
        block(
          [d - 0.05, d + 0.05],
          [floor, top],
          i ? [s - 0.1, s + 0.02] : [s - 0.02, s + 0.1],
          edge,
        ),
      ),
      ...block(x, [2.95, 3.03], i ? [s - 0.12, s + 0.03] : [s - 0.03, s + 0.12], edge),
      ...[...steps(x[0], doors[i] - 0.65, 1.7), ...steps(doors[i] + 0.65, x[1], 1.7)].flatMap(
        ([a, b]) =>
          pane({ axis: 'z', at: s, way: i ? 1 : -1 }, (a + b) / 2, 3.7, [b - a - 0.2, 1.2], {
            frame: 0x5b4227,
            glass: 0x5c6a72,
            cross: false,
          }),
      ),
    ]),
    ...x.flatMap((at, i) => [
      ...block(i ? [at - 0.08, at] : [at, at + 0.08], [floor - 0.1, 2.95], z, paint),
      ...block(
        i ? [at - 0.6, at - 0.08] : [at + 0.08, at + 0.6],
        [floor, floor + 0.45],
        [z[0] + 0.12, z[1] - 0.12],
        grey,
      ),
      ...block(
        i ? [at - 0.2, at - 0.08] : [at + 0.08, at + 0.2],
        [floor + 0.45, floor + 1.05],
        [z[0] + 0.12, z[1] - 0.12],
        mix(grey, 0xffffff, 0.08),
      ),
      ...block(i ? [at, at + 0.4] : [at - 0.4, at], [1.75, 3], [m - 0.75, m + 0.75], 0x5b4a35),
      ...block(i ? [at, room.x[1]] : [room.x[0], at], [0.75, 1.2], [m - 0.4, m + 0.4], 0x4a4236),
      ...z.flatMap((s) =>
        block([at - 0.09, at + 0.09], [floor - 0.1, top], [s - 0.09, s + 0.09], edge),
      ),
    ]),
    ...block(
      [mid(x) - 1.1, mid(x) + 0.4],
      [floor, floor + 1.45],
      [z[0] + 0.15, z[0] + 1.95],
      0x8a857b,
    ),
    ...block(
      [mid(x) + 0.4, mid(x) + 0.42],
      [floor + 0.15, floor + 1.2],
      [z[0] + 0.3, z[0] + 1.8],
      0x55524b,
    ),
    ...block([x[0] - 0.1, x[1] + 0.1], [top, top + 0.14], [z[0] - 0.08, z[1] + 0.08], 0xc6995f),
    ...block([mid(x) - 1.7, mid(x) + 1.6], [top + 0.14, room.y[1]], [m - 2, m + 2], paint, {
      lid: 0xc6995f,
    }),
    ...[-1, 1].flatMap((way) => {
      const end = { axis: 'x', at: way < 0 ? x[0] : x[1], way };
      const seat = { axis: 'x', at: mid(x) + (way < 0 ? -1.7 : 1.6), way };
      const flank = { axis: 'z', at: m + way * 2, way };
      const look = { frame: 0x5b4227, glass: 0x5c6a72, cross: false };
      return [
        ...[-1.1, 1.1].flatMap((u) => pane(end, m + u, 3.75, [1.7, 1.2], look)),
        ...[-1, 1].flatMap((u) => pane(seat, m + u, 5.5, [1.5, 0.8], look)),
        ...[-0.85, 0.75].flatMap((u) => pane(flank, mid(x) + u, 5.5, [1.35, 0.8], look)),
      ];
    }),
    ...block([x[0] + 0.3, x[1] - 0.3], [0.8, floor - 0.1], [m - 1.5, m + 1.5], 0x36312c),
    ...[x[0] + 1.4, x[1] - 1.4].flatMap((b) =>
      [-0.75, 0.75].flatMap((d) =>
        [-1.05, 1.05].flatMap((s) =>
          wheel([b + d, 0.45], [m + s - 0.1, m + s + 0.1], 0.45, 0x3f3830, 0x6a5d4d),
        ),
      ),
    ),
  ];
}
/** A goods wagon along z, open at the doors; wheels, frames and couplings are things of their own. */
export function openWagon(room, { deck = 0.9 } = {}) {
  const rust = 0x4b2a25;
  const grey = 0x554c4d;
  const x = [room.x[0] + 0.3, room.x[1] - 0.3];
  const z = [room.z[0] + 0.25, room.z[1] - 0.25];
  const eaves = room.y[1] - 0.65;
  const gap = [mid(z) - 1.95, mid(z) + 1.95];
  return [
    ...block([x[0] - 0.12, x[1] + 0.12], [room.y[0], deck], [z[0] - 0.12, z[1] + 0.12], rust, {
      lid: 0x5a4a4a,
    }),
    ...steps(z[0], z[1], 2)
      .slice(1)
      .flatMap(([at]) => block(x, [deck, deck + 0.02], [at - 0.06, at + 0.06], rust)),
    ...x.flatMap((s, i) => {
      const skin = i ? [s - 0.1, s] : [s, s + 0.1];
      const out = i ? [s, s + 0.07] : [s - 0.07, s];
      const line = i ? s + 0.04 : s - 0.04;
      return [
        ...[
          [z[0], gap[0]],
          [gap[1], z[1]],
        ].flatMap((span) => [
          ...block(skin, [deck, eaves], span, grey),
          ...span.flatMap((at) => block(out, [deck, eaves], [at - 0.1, at + 0.1], rust)),
          ...beam([line, deck + 0.2, span[0]], [line, eaves - 0.2, span[1]], 0.12, rust),
        ]),
        ...block(skin, [eaves - 0.4, eaves], gap, grey),
        ...block(out, [eaves - 0.1, eaves + 0.1], z, rust),
      ];
    }),
    ...z.flatMap((s, i) => {
      const skin = i ? [s - 0.1, s] : [s, s + 0.1];
      const out = i ? [s, s + 0.08] : [s - 0.08, s];
      return [
        ...block(x, [deck, eaves + 0.2], skin, 0x4d4546),
        ...[0.03, 0.35, 0.65, 0.97].flatMap((p) =>
          block([x[0] + size(x) * p - 0.07, x[0] + size(x) * p + 0.07], [deck, eaves], out, rust),
        ),
      ];
    }),
    ...[-1, 1].flatMap((s) => {
      const m = mid(x);
      const edge = s < 0 ? x[0] - 0.15 : x[1] + 0.15;
      const loop = (up) => [
        [m, room.y[1] - 0.1 + up, z[0] - 0.15],
        [m, room.y[1] - 0.1 + up, z[1] + 0.15],
        [edge, eaves + up, z[1] + 0.15],
        [edge, eaves + up, z[0] - 0.15],
      ];
      return between(loop(0), loop(0.09), { sides: rust });
    }),
  ];
}
/** The front of a crashed plane, level: engine at -x, an open cabin, one wing at +z. Doors and propeller are things of their own. */
export function openPlane(room) {
  const white = 0xb4b5b4;
  const grey = 0x8f9091;
  const dark = 0x2b2c2e;
  const m = 1.88;
  const X = (v) => room.x[0] + v;
  const floor = 0.8;
  const hoop = (x, r, y) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = ((i + 0.5) / 8) * 2 * Math.PI;
      return [X(x), y + Math.sin(a) * r, m + Math.cos(a) * r];
    });
  const rib = (a, b, open) =>
    a.flatMap((p, i) => {
      const j = (i + 1) % 8;
      if (open && Math.min(p[1], a[j][1]) > 1.55) return [];
      const out = (c, k) => [c[0], c[1] + (c[1] - 1.35) * k, c[2] + (c[2] - m) * k];
      return between(
        [p, a[j], b[j], b[i]],
        [out(p, 0.05), out(a[j], 0.05), out(b[j], 0.05), out(b[i], 0.05)],
        { sides: i % 2 ? white : mix(white, 0, 0.1) },
      );
    });
  const rings = [
    hoop(1.85, 0.8, 1.35),
    hoop(2.7, 0.92, 1.45),
    hoop(4.4, 0.86, 1.4),
    hoop(5.9, 0.62, 1.45),
    hoop(6.5, 0.5, 1.5),
  ];
  return [
    ...tube([X(0.15), 1.25, m], [X(0.55), 1.25, m], 0.55, 0.78, 8, white, { face: dark }),
    ...tube([X(0.55), 1.25, m], [X(1.35), 1.28, m], 0.78, 0.76, 8, white, { face: dark }),
    ...tube([X(1.35), 1.28, m], [X(1.85), 1.35, m], 0.5, 0.6, 8, dark),
    ...tube([X(0.05), 1.25, m], [X(0.2), 1.25, m], 0.14, 0.2, 8, grey),
    ...rings.slice(1).flatMap((b, i) => rib(rings[i], b, true)),
    ...block([X(1.85), X(5.9)], [floor - 0.08, floor], [m - 0.6, m + 0.6], 0x3b3d40),
    ...block([X(1.85), X(2.05)], [floor, 1.75], [m - 0.62, m + 0.62], dark),
    ...[-0.36, 0.36].flatMap((s) => [
      ...block([X(2.55), X(3)], [floor, floor + 0.36], [m + s - 0.22, m + s + 0.22], 0x4a4c50),
      ...block(
        [X(2.95), X(3.08)],
        [floor + 0.3, floor + 1],
        [m + s - 0.22, m + s + 0.22],
        0x55575b,
      ),
      ...tube([X(2.2), 1.5, m + s], [X(2.25), 1.5, m + s], 0.13, 0.13, 8, dark),
    ]),
    ...block([X(3.9), X(4.2)], [floor, floor + 0.38], [m - 0.5, m + 0.5], 0x4a4c50),
    ...[2.05, 3.05, 4.1].flatMap((x) =>
      [-1, 1].flatMap((s) =>
        block(
          [X(x) - 0.03, X(x) + 0.03],
          [1.5, 2.35],
          s > 0 ? [m + 0.72, m + 0.78] : [m - 0.78, m - 0.72],
          grey,
        ),
      ),
    ),
    ...block([X(1.95), X(4.2)], [2.35, 2.47], [m - 0.8, m + 0.8], white),
    // The wing starts over the cabin and comes down to the snow, held by a strut.
    ...[[X(2.1), X(3.75)]].flatMap((c) =>
      between(
        [
          [c[0], 2.2, m + 0.8],
          [c[1], 2.15, m + 0.8],
          [c[1], 2.4, m + 0.8],
          [c[0], 2.45, m + 0.8],
        ],
        [
          [c[0] + 0.05, 1.05, room.z[1]],
          [c[1] - 0.15, 1, room.z[1]],
          [c[1] - 0.15, 1.12, room.z[1]],
          [c[0] + 0.05, 1.2, room.z[1]],
        ],
        { sides: white, lid: dark },
      ),
    ),
    ...beam([X(2.9), 0.75, m + 0.85], [X(2.9), 1.25, room.z[1] - 1], 0.12, grey, 0.06),
    ...between(
      [
        [X(2.1), 2.3, m - 0.8],
        [X(3.75), 2.25, m - 0.8],
        [X(3.75), 2.45, m - 0.8],
        [X(2.1), 2.5, m - 0.8],
      ],
      [
        [X(2.15), 2.25, room.z[0]],
        [X(3.6), 2.2, room.z[0]],
        [X(3.6), 2.36, room.z[0]],
        [X(2.15), 2.42, room.z[0]],
      ],
      { sides: grey, lid: dark },
    ),
    ...tube([X(2.3), 0.62, m + 0.5], [X(2.2), 0.1, m + 0.6], 0.09, 0.09, 6, grey),
  ];
}
/** A car that the player looks into, with its front at -x: a saloon, or with a `bed` a pickup. */
export function openCar(room, { paint = 0x46607c, bed = false } = {}) {
  const long = size(room.x);
  const at = (part) => room.x[0] + part * long;
  const X = (a, b) => [at(a), at(b)];
  const m = mid(room.z);
  const w = size(room.z) / 2 - 0.08;
  const tall = size(room.y) - 0.02;
  const Y = (part) => room.y[0] + tall * part;
  const [belly, belt, roof] = [Y(0.2), Y(bed ? 0.62 : 0.59), Y(1)];
  const [seat, trim, floor] = [0x9a9b9c, 0x3f4346, belly + 0.07];
  const wide = (k) => [m - w * k, m + w * k];
  /** Where the cabin begins and ends, and where its roof does. */
  const cab = bed ? [0.3, 0.58] : [0.3, 0.81];
  const top = bed ? [0.4, 0.57] : [0.41, 0.69];
  const both = (x, y, a, b, color, more) => [
    ...block(x, y, [m + w * a, m + w * b], color, more),
    ...block(x, y, [m - w * b, m - w * a], color, more),
  ];
  const seats = (x, z) => [
    ...block([at(x), at(x) + 0.5], [floor, floor + 0.26], z, seat),
    ...block(
      [at(x) + 0.44, at(x) + 0.58],
      [floor + 0.2, belt + 0.12],
      z,
      mix(seat, 0xffffff, 0.08),
    ),
  ];
  const post = (from, to, thick) =>
    [-1, 1].flatMap((s) =>
      beam(
        [at(from), belt, m + s * w * 0.94],
        [at(to), roof - 0.04, m + s * w * 0.78],
        thick,
        paint,
      ),
    );
  return [
    ...block(X(0.04, 0.97), [belly - 0.1, belly], wide(0.8), COLORS.dark),
    // The bonnet, with bumper and lamps.
    ...block(X(0.03, cab[0]), [belly, belt - 0.03], wide(1), paint, {
      top: { x: X(0.05, cab[0]), z: wide(0.92) },
    }),
    ...block(X(0.07, cab[0] - 0.02), [belt - 0.04, belt + 0.02], wide(0.78), COLORS.snowBlue),
    ...both(X(0.022, 0.034), [belly + 0.24, belly + 0.4], 0.55, 0.9, 0xb9c4c6),
    ...[0.03, 0.975].flatMap((a) =>
      block([at(a) - 0.07, at(a) + 0.07], [belly - 0.02, belly + 0.18], wide(1.02), COLORS.dark),
    ),
    // The cabin is hollow: a floor, sides, the dashboard with the wheel, and seats.
    ...block(X(...cab), [belly, floor], wide(0.98), trim),
    ...both(X(...cab), [belly, belt], 0.94, 1, paint),
    ...block(X(cab[0], cab[0] + 0.05), [floor, belt - 0.02], wide(0.93), trim),
    ...tube(
      [at(cab[0] + 0.06), belt - 0.02, m + w * 0.45],
      [at(cab[0] + 0.068), belt, m + w * 0.45],
      0.18,
      0.18,
      8,
      COLORS.dark,
    ),
    ...[wide(0.45)[0], wide(0.45)[1]].flatMap((z) =>
      seats(bed ? 0.43 : 0.44, [z - w * 0.3, z + w * 0.3]),
    ),
    ...(bed ? [] : seats(0.67, wide(0.82))),
    ...block([at(cab[1]) - 0.05, at(cab[1])], [belly, belt], wide(0.95), paint),
    // Behind it a boot, or the open bed.
    ...(bed
      ? box(X(cab[1], 0.985), [belly, belt - 0.02], wide(1), 0.07, paint, { inner: paint })
      : block(X(cab[1], 0.97), [belly, belt - 0.02], wide(1), paint, {
          top: { x: X(cab[1], 0.96), z: wide(0.92) },
        })),
    ...both(X(0.968, 0.98), [belly + 0.24, belly + 0.4], 0.62, 0.92, 0x8a3a34),
    // The roof and the posts that carry it.
    ...block(X(...top), [roof - 0.06, roof], wide(0.82), paint),
    ...post(cab[0] + 0.01, top[0], 0.07),
    ...post(cab[1] - 0.01, top[1], bed ? 0.14 : 0.08),
    ...(bed ? [] : post(0.555, 0.55, 0.07)),
    ...[0.18, 0.82].flatMap((a) =>
      [-1, 1].flatMap((s) => [
        ...wheel(
          [at(a), room.y[0] + 0.34],
          s > 0 ? [m + w - 0.2, m + w + 0.03] : [m - w - 0.03, m - w + 0.2],
          0.34,
          0x2f3234,
          0x8b8f90,
        ),
        ...block(
          [at(a) - 0.42, at(a) + 0.42],
          [belly - 0.02, belly + 0.34],
          s > 0 ? [m + w - 0.02, m + w + 0.012] : [m - w - 0.012, m - w + 0.02],
          COLORS.dark,
        ),
      ]),
    ),
  ];
}
/** A tractor whose cab has lost its roof, nose at +z: the seat, the wheel and the mudguards beside it. */
export function openTractor(room) {
  if (size(room.x) > size(room.z)) return facing(1, room, openTractor);
  const orange = 0xb0733a;
  const dark = 0x26272a;
  const grey = 0x6a6d66;
  const wheel = (x, y, z, r, w) =>
    tube([x - w / 2, y, z], [x + w / 2, y, z], r, r, 10, dark, { face: 0x5d4636 });
  const made = [
    ...block([-0.4, 0.4], [0.95, 1.75], [0.5, 2.3], orange),
    ...block([-0.36, 0.36], [0.7, 0.95], [0.4, 2.35], dark),
    ...block([-0.32, 0.32], [1, 1.6], [2.3, 2.34], dark),
    ...tube([0.3, 1.75, 1.1], [0.3, 2.35, 1.1], 0.07, 0.07, 7, dark),
    ...block([-0.75, 0.75], [0.8, 0.95], [-1.5, 0.45], grey),
    ...[-1, 1].flatMap((s) => [
      ...block([s * 0.76 - 0.05, s * 0.76 + 0.05], [0.95, 1.35], [-1.5, 0.45], orange),
      ...block([s * 1.02 - 0.27, s * 1.02 + 0.27], [1.62, 1.78], [-1.75, -0.2], orange),
      ...block([s * 0.72 - 0.05, s * 0.72 + 0.05], [1.35, 2.2], [0.36, 0.46], orange),
      ...block([s * 0.72 - 0.05, s * 0.72 + 0.05], [1.35, 2.2], [-1.5, -1.4], orange),
      ...wheel(s * 1.02, 0.82, -0.95, 0.82, 0.46),
      ...wheel(s * 0.82, 0.48, 1.75, 0.48, 0.32),
    ]),
    ...block([-0.77, 0.77], [2.12, 2.2], [0.36, 0.46], orange),
    ...block([-0.77, 0.77], [2.12, 2.2], [-1.5, -1.4], orange),
    ...block([-0.26, 0.26], [0.95, 1.3], [-0.95, -0.45], 0x4b3f38),
    ...block([-0.26, 0.26], [1.3, 1.75], [-1.05, -0.92], 0x4b3f38),
    ...block([-0.2, 0.2], [0.95, 1.5], [0.2, 0.42], dark),
    ...tube([0, 1.55, 0.12], [0, 1.6, 0.08], 0.22, 0.22, 10, dark),
  ];
  return fitted(made, room);
}
