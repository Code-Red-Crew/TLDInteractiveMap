import {
  along,
  beam,
  block,
  chance,
  COLORS,
  door,
  leaning,
  mid,
  mix,
  moved,
  onWall,
  pane,
  plate,
  rail,
  side,
  tube,
  wall,
} from './kit.mjs';

const wheel = ([x, y], z, radius, color, face, sides = 8) =>
  tube([x, y, z[0]], [x, y, z[1]], radius, radius, sides, color, { face });
/** A square pickup with a rack that runs on rails. The front is at +x. */
export function pickup(room) {
  const long = room.x[1] - room.x[0];
  const at = (part) => room.x[0] + part * long;
  const m = mid(room.z) - 0.02;
  const w = 0.98;
  const paint = 0x676b6d;
  const z = [m - w, m + w];
  const [belly, bonnet, sill, roof] = [0.62, 1.22, 1.3, 1.98];
  const X = (a, b) => [at(a), at(b)];
  const rack = room.y[1] - 0.03;
  const wheels = [0.215, 0.79];
  const pairs = (x, y, [a, b], color, more) => [
    ...block(x, y, [m + a, m + b], color, more),
    ...block(x, y, [m - b, m - a], color, more),
  ];
  return [
    ...block(X(0.03, 0.95), [belly - 0.2, belly], [m - 0.62, m + 0.62], COLORS.dark),
    ...block(X(0.66, 0.94), [belly, bonnet], z, paint, { top: { x: X(0.66, 0.925) } }),
    ...block(
      X(0.68, 0.91),
      [bonnet, bonnet + 0.09],
      [m - w * 0.86, m + w * 0.86],
      COLORS.snowBlue,
      { top: { x: X(0.7, 0.89), z: [m - w * 0.72, m + w * 0.72] } },
    ),
    ...block(X(0.42, 0.66), [belly, sill], z, paint),
    ...block(X(0.43, 0.67), [sill, roof], [m - w * 0.95, m + w * 0.95], 0x4d5c66, {
      top: { x: X(0.44, 0.59), z: [m - w * 0.82, m + w * 0.82] },
    }),
    ...pairs(X(0.425, 0.465), [sill, roof], [w * 0.8, w * 0.96], paint),
    ...pairs(X(0.555, 0.565), [belly + 0.05, sill], [w, w + 0.01], COLORS.dark),
    ...pairs(X(0.46, 0.49), [1.12, 1.17], [w, w + 0.03], COLORS.dark),
    ...block(X(0.43, 0.6), [roof, roof + 0.06], [m - w * 0.86, m + w * 0.86], paint),
    ...block(
      X(0.44, 0.58),
      [roof + 0.06, roof + 0.2],
      [m - w * 0.7, m + w * 0.7],
      COLORS.snowBlue,
      { top: { x: X(0.46, 0.56), z: [m - w * 0.5, m + w * 0.5] } },
    ),
    ...tube([at(0.5), roof + 0.18, m], [at(0.5), roof + 0.38, m], 0.1, 0.08, 8, 0xc56a1c),
    ...pairs(X(0.585, 0.6), [roof + 0.05, roof + 0.25], [0.35, 0.6], COLORS.dark),
    ...pairs(X(0.655, 0.675), [1.32, 1.5], [w, w + 0.14], COLORS.dark),
    // The bed with its rack.
    ...block(X(0.01, 0.4), [belly, belly + 0.12], z, 0x3f4346),
    ...pairs(X(0.01, 0.4), [belly + 0.12, 1.2], [w - 0.07, w], paint),
    ...[0.01, 0.388].flatMap((a) => block([at(a), at(a) + 0.07], [belly + 0.12, 1.2], z, paint)),
    ...[0.015, 0.2, 0.385].flatMap((a) =>
      pairs([at(a), at(a) + 0.06], [1.2, rack], [w - 0.07, w - 0.01], COLORS.dark),
    ),
    ...pairs(X(0.015, 0.43), [rack - 0.06, rack], [w - 0.07, w - 0.01], COLORS.dark),
    ...pairs(X(0.015, 0.39), [1.62, 1.67], [w - 0.06, w - 0.02], COLORS.dark),
    ...[0.015, 0.385].flatMap((a) =>
      block([at(a), at(a) + 0.06], [rack - 0.06, rack], [m - w + 0.07, m + w - 0.07], COLORS.dark),
    ),
    // Bumper, grille, lights, wheels with dark arches, and the small wheels that hold it on the rails.
    ...block(X(0.94, 0.965), [belly - 0.12, belly + 0.14], z, COLORS.dark),
    ...block(X(0.93, 0.942), [belly + 0.2, bonnet - 0.12], [m - 0.5, m + 0.5], COLORS.dark),
    ...pairs(X(0.93, 0.944), [belly + 0.24, bonnet - 0.14], [0.58, 0.88], 0xa9bcc4),
    ...rail(
      [at(0.955), belly + 0.1, m - 0.6],
      [at(0.955), belly + 0.1, m + 0.6],
      0.5,
      COLORS.dark,
      { every: 0.6, thick: 0.05 },
    ),
    ...wheels.flatMap((a) =>
      [-1, 1].flatMap((s) => [
        ...wheel(
          [at(a), 0.45],
          s > 0 ? [m + w - 0.2, m + w + 0.06] : [m - w - 0.06, m - w + 0.2],
          0.43,
          0x2f3234,
          0x777b7d,
        ),
        ...wheel(
          [at(a), 0.45],
          s > 0 ? [m + w + 0.06, m + w + 0.08] : [m - w - 0.08, m - w - 0.06],
          0.2,
          0x4a4e50,
          0x4a4e50,
        ),
        ...block(
          [at(a) - 0.52, at(a) + 0.52],
          [0.9, 1],
          s > 0 ? [m + w - 0.02, m + w + 0.05] : [m - w - 0.05, m - w + 0.02],
          COLORS.dark,
        ),
      ]),
    ),
    ...[0.06, 0.985].flatMap((a) => [
      ...[-0.72, 0.72].flatMap((d) => [
        ...wheel([at(a), 0.15], [m + d - 0.05, m + d + 0.05], 0.15, COLORS.dark, 0x55585a),
        ...beam([at(a), 0.15, m + d], [at(a < 0.5 ? 0.08 : 0.95), belly, m + d], 0.07, COLORS.dark),
      ]),
      ...beam([at(a), 0.15, m - 0.72], [at(a), 0.15, m + 0.72], 0.06, COLORS.dark),
    ]),
  ];
}
const RUST = 0x4b2a25;
const RUST_DARK = 0x3a211d;
/** The frame of a wagon with two bogies, couplings and buffers; it stands on rails along x. */
function chassis(room, floor) {
  const [x0, x1] = room.x;
  const bogies = [x0 + 2.4, x1 - 2.4];
  return [
    ...block([x0 + 0.45, x1 - 0.45], [floor - 0.35, floor], [-2.1, 2.1], RUST),
    ...block([x0 + 1, x1 - 1], [floor - 0.75, floor - 0.35], [-0.5, 0.5], RUST_DARK),
    ...[
      [x0, x0 + 0.5],
      [x1 - 0.5, x1],
    ].flatMap((x) => block(x, [floor - 0.75, floor - 0.35], [-0.35, 0.35], RUST_DARK)),
    ...bogies.flatMap((b) => [
      ...[-1.25, 1.25].flatMap((z) =>
        block([b - 1.35, b + 1.35], [0.55, 0.85], [z - 0.12, z + 0.12], RUST),
      ),
      ...block([b - 0.3, b + 0.3], [0.7, floor - 0.35], [-1.2, 1.2], RUST_DARK),
      ...[-0.85, 0.85].flatMap((d) => [
        ...[-1.05, 1.05].flatMap((z) =>
          wheel([b + d, 0.46], [z - 0.09, z + 0.09], 0.46, 0x40302e, 0x5d4541),
        ),
        ...tube([b + d, 0.46, -1], [b + d, 0.46, 1], 0.08, 0.08, 4, RUST_DARK),
      ]),
    ]),
  ];
}
/** What is left of a closed wagon: its floor and wheels, with a door that still stands at one side, and the ends of its walls if they are there too. */
export function bareWagon(room, { ends = false } = {}) {
  const floor = 1.95;
  const [x0, x1] = [room.x[0] + 0.75, room.x[1] - 0.75];
  const Z = 2.2;
  const door = [-1.9, 1.8];
  return [
    ...chassis(room, floor),
    ...block([x0, x1], [floor - 0.05, floor + 0.12], [-Z, Z], RUST_DARK),
    ...block(door, [floor, floor + 4.4], [Z - 0.12, Z], 0x5d4d4b),
    ...[-1.8, 0, 1.7].flatMap((x) =>
      block([x - 0.1, x + 0.1], [floor, floor + 4.4], [Z, Z + 0.1], RUST),
    ),
    ...(ends
      ? [
          [x0, door[0] - 0.3],
          [door[1] + 0.3, x1],
        ].flatMap((x) => block(x, [floor, floor + 4.6], [-Z, Z - 0.2], 0x554c4d))
      : []),
  ];
}
/** A closed wagon with a sliding door open on both sides. One that is `torn` has lost a half of its roof. */
export function boxcar(room, { torn = false } = {}) {
  const [x0, x1] = [room.x[0] + 0.75, room.x[1] - 0.75];
  const floor = 1.95;
  const high = 7;
  const Z = 2.2;
  const grey = 0x554c4d;
  const gap = [-2, 1.7];
  const xm = mid(room.x);
  const skin = [-Z, Z].flatMap((z) => {
    const deep = z > 0 ? [Z - 0.12, Z] : [-Z, -Z + 0.12];
    const face = { axis: 'z', at: z, way: Math.sign(z) };
    return [
      ...block([x0, xm + gap[0]], [floor, high], deep, grey),
      ...block([xm + gap[1], x1], [floor, high], deep, grey),
      ...block([xm + gap[0], xm + gap[1]], [high - 0.45, high], deep, grey),
      ...[x0 + 0.1, xm + gap[0] - 0.12, xm + gap[1] + 0.12, x1 - 0.1].flatMap((u) =>
        onWall(face, [u - 0.12, u + 0.12], [floor, high], 0.08, RUST),
      ),
      ...[floor + 0.1, high - 0.12].flatMap((y) =>
        onWall(face, [x0, x1], [y - 0.1, y + 0.1], 0.07, RUST),
      ),
      ...[
        [x0 + 0.2, xm + gap[0] - 0.2],
        [x1 - 0.2, xm + gap[1] + 0.2],
      ].flatMap(([a, b]) =>
        beam([a, high - 0.3, z * 1.015], [b, floor + 0.3, z * 1.015], 0.14, RUST),
      ),
    ];
  });
  const roofLine = [
    [-Z - 0.2, high],
    [Z + 0.2, high],
    [0, high + 0.65],
  ];
  return [
    ...chassis(room, floor),
    ...block([x0, x1], [floor - 0.05, floor + 0.08], [-Z, Z], 0x594a45),
    ...skin,
    ...[
      [x0, x0 + 0.12],
      [x1 - 0.12, x1],
    ].flatMap((x) => [
      ...wall(
        'x',
        x,
        [
          [-Z, floor],
          [Z, floor],
          [Z, high],
          [0, high + 0.55],
          [-Z, high],
        ],
        0x4d4546,
      ),
      ...[-1.2, 0, 1.2].flatMap((z) =>
        block([x[0] - 0.05, x[1] + 0.05], [floor, high], [z - 0.07, z + 0.07], RUST),
      ),
    ]),
    ...(torn ? [1] : [1, -1]).flatMap((s) =>
      plate([x0 - 0.2, x1 + 0.2], [0, roofLine[2][1]], [s * (Z + 0.2), high - 0.02], 0.1, RUST),
    ),
    ...Array.from({ length: 9 }, (_, i) => x0 + ((x1 - x0) * i) / 8).flatMap((x) =>
      [1, -1].flatMap((s) =>
        beam([x, high + 0.77, 0], [x, high + 0.12, s * (Z + 0.2)], 0.1, RUST_DARK),
      ),
    ),
    ...block([x0, x1], [high + 0.72, high + 0.82], [-0.35, 0.35], RUST),
    ...[x0 - 0.1, x1 + 0.1].flatMap((x) =>
      Array.from({ length: 7 }, (_, i) =>
        beam([x, floor + 0.4 + i * 0.7, 1.3], [x, floor + 0.4 + i * 0.7, 2], 0.06, RUST_DARK),
      ).flat(),
    ),
  ];
}
/** The floor and the wheels of a wagon that lies on its side, with a door hanging off it. */
export function wreckedWagon(room) {
  const W = room.x;
  const lean = 0.3;
  const flat = (list) => moved(leaning(list, 'x', Math.PI / 2 + lean), [0, 2.5, -0.6]);
  const under = [
    ...block([W[0] + 0.45, W[1] - 0.45], [-0.2, 0.2], [-2.45, 2.45], RUST_DARK),
    ...[-2.3, -1, 1, 2.3].flatMap((z) =>
      block([W[0] + 0.45, W[1] - 0.45], [-0.5, -0.2], [z - 0.13, z + 0.13], RUST),
    ),
    ...[-6, -2, 2, 6].flatMap((x) => block([x - 0.13, x + 0.13], [-0.5, -0.2], [-2.4, 2.4], RUST)),
    ...[-5, 5].flatMap((b) => [
      ...block([b - 0.35, b + 0.35], [-1, -0.4], [-1.3, 1.3], RUST_DARK),
      ...[-0.85, 0.85].flatMap((d) => [
        ...[-1.05, 1.05].flatMap((z) =>
          wheel([b + d, -1.3], [z - 0.09, z + 0.09], 0.46, 0x40302e, 0x6b514c),
        ),
        ...tube([b + d, -1.3, -1], [b + d, -1.3, 1], 0.08, 0.08, 4, RUST_DARK),
      ]),
    ]),
    ...[W[0], W[1] - 0.5].flatMap((x) =>
      block([x, x + 0.5], [-0.7, -0.25], [-0.35, 0.35], RUST_DARK),
    ),
  ];
  const leaf = [
    ...block([-1.9, 1.8], [0, 0.12], [-2.1, 2.1], 0x5d4d4b),
    ...[-1.8, 0, 1.7].flatMap((x) => block([x - 0.1, x + 0.1], [0.12, 0.22], [-2.1, 2.1], RUST)),
    ...[-2, 0, 2].flatMap((z) => block([-1.9, 1.8], [0.12, 0.2], [z - 0.1, z + 0.1], RUST)),
  ];
  return [...flat(under), ...moved(leaning(leaf, 'x', -0.32), [0, 5.3, 1.7])];
}
/** Trunks that lie along x, as [y, z] rows, with snow on the upper ones. */
function load(x, rows, thick, seed) {
  const next = chance(seed);
  return rows.flatMap(([y, z], i) => {
    const a = [x[0] + next() * 0.7, y + (next() - 0.5) * 0.15, z];
    const b = [x[1] - next() * 0.7, y + (next() - 0.5) * 0.15, z + (next() - 0.5) * 0.3];
    const r = thick * (0.88 + 0.2 * next());
    return [
      ...tube(a, b, r, r * 0.86, 7, mix(COLORS.log, 0x3f4754, next()), { face: 0x857468 }),
      ...(i % 3 === 1
        ? beam(
            [a[0] + 0.8, y + r * 0.95, z],
            [b[0] - 1.2, y + r * 0.9, z],
            r,
            COLORS.snowBlue,
            0.12,
          )
        : []),
    ];
  });
}
/** A flat wagon with stakes and a load of trunks. */
export function logWagon(room, { seed = 1, few = false } = {}) {
  const floor = 1.75;
  const x = [room.x[0] + 0.75, room.x[1] - 0.75];
  const rows = [
    [2.2, -1.45],
    [2.2, -0.5],
    [2.2, 0.45],
    [2.2, 1.4],
    [3, -1.3],
    [3, -0.35],
    [3, 0.6],
    [3, 1.45],
    [3.75, -0.9],
    [3.75, 0.05],
    [3.75, 1],
    [4.4, -0.4],
    [4.4, 0.5],
  ];
  const lying = few
    ? [
        [2.05, -0.95],
        [2.05, 0],
        [2.05, 0.95],
        [2.75, -0.5],
        [2.75, 0.45],
        [3.4, 0],
      ]
    : rows;
  return [
    ...chassis(room, floor),
    ...load([x[0] + 0.3, x[1] - 0.3], lying, few ? 0.4 : 0.46, seed),
    ...Array.from({ length: 6 }, (_, i) => x[0] + 0.4 + ((x[1] - x[0] - 0.8) * i) / 5).flatMap(
      (at, i) =>
        [-2.05, 2.05].flatMap((z) =>
          block(
            [at - 0.13, at + 0.13],
            [floor - 0.2, i === 0 || i === 5 || few ? room.y[1] : 4.6],
            [z - 0.13, z + 0.13],
            RUST_DARK,
          ),
        ),
    ),
    ...[x[0] - 0.05, x[1] + 0.05].flatMap((at) =>
      rail([at, floor, -1.7], [at, floor, 1.7], 1.5, RUST_DARK, { every: 1.7, thick: 0.1 }),
    ),
  ];
}
/** The same load after it came off the rails. */
export function spiltLogs(room, { seed = 5 } = {}) {
  const x = [room.x[0] + 0.9, room.x[1] - 0.9];
  const rows = [
    [1.1, -0.8],
    [1.1, 0.15],
    [1.1, 1.1],
    [1.15, 2.1],
    [1.95, -0.3],
    [2, 0.7],
    [2, 1.7],
    [2.8, 0.2],
    [2.85, 1.2],
    [3.6, 0.7],
    [3.65, 1.7],
    [4.4, 1.2],
  ];
  const T = (a, b, r) =>
    tube(a, b, r, r * 0.88, 7, mix(COLORS.log, 0x3f4754, 0.4), { face: 0x857468 });
  return [
    ...load(x, rows, 0.47, seed),
    ...T([-1.4, 0.5, room.z[0] + 0.4], [4.2, room.y[1] - 0.6, 0.2], 0.45),
    ...T([-1, 5.1, 2.3], [room.x[1] - 0.6, 2.6, room.z[1] - 0.8], 0.42),
    ...T([-6.4, 2.2, -0.2], [3.8, 4.9, 0.2], 0.4),
    ...beam(
      [-0.6, 1.3, room.z[0] + 0.75],
      [3.6, room.y[1] - 0.45, -0.2],
      0.4,
      COLORS.snowBlue,
      0.12,
    ),
    ...[-5.6, -2.6, 0.4, 3.4, 6].flatMap((at, i) =>
      beam([at, 0.35, -2.2 - (i % 2) * 0.6], [at + 0.7, 0.75, 1.5], 0.24, RUST_DARK),
    ),
  ];
}
/** A railcar for the crew: an orange body with windows all round and a raised seat for the driver. */
export function railcar(room) {
  const [x0, x1] = [room.x[0] + 1.1, room.x[1] - 1.1];
  const Z = 2.3;
  const paint = 0xb48646;
  const edge = 0x935f33;
  const seat = [-1.7, 1.6];
  const roof = 4.75;
  const doorX = -2.35;
  const sideFaces = [-Z, Z].flatMap((z) => {
    const face = { axis: 'z', at: z, way: Math.sign(z) };
    return [
      ...[-4.15, -0.75, 1.2, 3.15, 4.55].flatMap((u, i) =>
        pane(face, u, 3.55, [i === 4 ? 0.7 : 1.6, 1.15], {
          frame: 0x5b4227,
          glass: 0x5c6a72,
          cross: false,
        }),
      ),
      ...door(face, doorX, 1.25, { frame: 0x5b4227, leaf: 0x6b655a, wide: 1.2, high: 3 }),
      ...[1.9, 2.6, 3.3, 3.95].flatMap((y) =>
        onWall(face, [doorX - 0.6, doorX + 0.6], [y - 0.03, y + 0.03], 0.14, 0x3d342a),
      ),
      ...block(
        [doorX - 0.75, doorX + 0.75],
        [0.75, 0.9],
        z > 0 ? [Z, room.z[1]] : [room.z[0], -Z],
        0x4a4236,
      ),
      ...onWall(face, [x0, x1], [roof - 0.25, roof], 0.05, edge),
    ];
  });
  return [
    ...block([x0, x1], [1.2, roof], [-Z, Z], paint),
    ...block([x0 - 0.1, x1 + 0.1], [roof, roof + 0.14], [-Z - 0.08, Z + 0.08], 0xc6995f),
    ...[x0, x1].flatMap((x) =>
      [-Z, Z].flatMap((z) => block([x - 0.09, x + 0.09], [1.2, roof], [z - 0.09, z + 0.09], edge)),
    ),
    ...sideFaces,
    ...[
      { axis: 'x', at: x0, way: -1 },
      { axis: 'x', at: x1, way: 1 },
    ].flatMap((face) => [
      ...[-1.15, 1.15].flatMap((u) =>
        pane(face, u, 3.75, [1.5, 0.95], { frame: 0x5b4227, glass: 0x5c6a72, cross: false }),
      ),
      ...onWall(face, [-0.75, 0.75], [1.7, 2.95], 0.35, 0x5b4a35),
      ...onWall(face, [-0.45, 0.45], [0.75, 1.25], 1, 0x4a4236),
      ...tube(
        [face.at + face.way * 0.02, roof + 0.4, 1.4],
        [face.at + face.way * 0.3, roof + 0.4, 1.4],
        0.22,
        0.22,
        8,
        0x7a4e2c,
      ),
    ]),
    ...block([seat[0], seat[1]], [roof + 0.1, 6], [-2, 2], paint),
    ...block([seat[0] - 0.2, seat[1] + 0.2], [6, room.y[1]], [-2.2, 2.2], 0xc6995f),
    ...[
      { axis: 'z', at: 2, way: 1 },
      { axis: 'z', at: -2, way: -1 },
    ].flatMap((face) =>
      [-0.85, 0.75].flatMap((u) =>
        pane(face, u, 5.45, [1.35, 0.85], { frame: 0x5b4227, glass: 0x5c6a72, cross: false }),
      ),
    ),
    ...[
      { axis: 'x', at: seat[0], way: -1 },
      { axis: 'x', at: seat[1], way: 1 },
    ].flatMap((face) =>
      [-1, 1].flatMap((u) =>
        pane(face, u, 5.45, [1.5, 0.85], { frame: 0x5b4227, glass: 0x5c6a72, cross: false }),
      ),
    ),
    ...block([x0 + 0.3, x1 - 0.3], [0.8, 1.2], [-1.5, 1.5], 0x36312c),
    ...[x0 + 1.4, x1 - 1.4].flatMap((b) =>
      [-0.75, 0.75].flatMap((d) => [
        ...[-1.05, 1.05].flatMap((z) =>
          wheel([b + d, 0.45], [z - 0.1, z + 0.1], 0.45, 0x3f3830, 0x6a5d4d),
        ),
        ...tube([b + d, 0.45, -1], [b + d, 0.45, 1], 0.08, 0.08, 4, 0x36312c),
      ]),
    ),
    ...[-0.4, 0.4].flatMap((z) =>
      beam([x0 - 0.15, 1.5, z - 1.3], [x0 - 0.15, room.y[1] - 0.8, z - 1.3], 0.08, 0x4a4236),
    ),
    ...Array.from({ length: 8 }, (_, i) =>
      beam([x0 - 0.15, 1.9 + i * 0.45, -1.7], [x0 - 0.15, 1.9 + i * 0.45, -0.9], 0.06, 0x4a4236),
    ).flat(),
  ];
}
const WHITE = 0xc3c4c3;
const GREY = 0x9d9e9f;
/** A wing from its root to its tip; both are [x, y, z], and `deep` is how far it reaches from front to back. */
function wing(root, end, [deep0, deep1], way, thick, color = WHITE, tail = GREY) {
  const loop = (at, deep, t) =>
    [
      [0, 0],
      [0.12, 1],
      [0.4, 1.15],
      [1, 0.1],
      [0.4, -0.35],
    ].map(([d, u]) => at.map((v, k) => v + way[k] * d * deep + (k === 1 ? u * t : 0)));
  const [a, b] = [loop(root, deep0, thick), loop(end, deep1, thick * 0.6)];
  const inside = along(
    along(root, end, 0.5),
    along(root, end, 0.5).map((v, k) => v + way[k] * deep0),
    0.4,
  );
  return [
    ...a.flatMap((p, i) =>
      side(i === 2 || i === 3 ? tail : color, [p, a[(i + 1) % 5], b[(i + 1) % 5], b[i]], inside),
    ),
    ...side(0x2b2c2e, a, inside),
    ...side(color, b, inside),
  ];
}
export const planeWing = (room) => [
  ...wing(
    [room.x[1] - 0.15, 0.55, -0.1],
    [room.x[0] + 0.1, 2.65, 0.25],
    [1.4, 0.9],
    [0.1, 0.02, 1],
    0.17,
  ),
  ...beam([0.8, 1, 1.25], [-2, 1.75, 1.3], 0.35, 0xb0b1b1, 0.07),
];
/** The back of the fuselage, broken off, with its three fins. */
export const planeTail = (room) => [
  ...tube([0.6, 1.75, 1.7], [-1, 1.05, 0.6], 0.72, 0.28, 8, WHITE, { face: 0x232426 }),
  ...tube([0.66, 1.78, 1.74], [0.55, 1.73, 1.66], 0.76, 0.76, 8, GREY, { face: 0x1b1c1e }),
  ...tube([-1, 1.05, 0.6], [-1.5, 0.85, 0.25], 0.28, 0.1, 6, GREY),
  ...wing(
    [-0.7, 1.05, 0.9],
    [room.x[0] + 0.1, 0.55, room.z[1] - 0.3],
    [0.95, 0.6],
    [-0.75, -0.1, -0.6],
    0.07,
  ),
  ...wing([-0.6, 1.15, 0.3], [0.7, 1.45, room.z[0] + 0.1], [0.95, 0.6], [-0.8, -0.15, -0.4], 0.07),
  ...wing([-0.9, 1.35, 0.5], [-1.4, room.y[1] - 0.05, 0.3], [0.9, 0.55], [-0.75, 0.1, -0.5], 0.08),
  ...beam([room.x[0] + 0.25, 0.05, 2.05], [room.x[0] + 0.3, 1.1, 2.05], 0.5, GREY, 0.06),
];
/** The nose: an engine with a propeller, the cabin with empty windows, one wing with its strut and the stump of the other. */
export function planeNose(room) {
  const nose = [-0.7, 1.1, 2.35];
  const cabin = [-1, 1.35, 0.6];
  const back = [-1.6, 1.0, -1.7];
  const open = 0x232426;
  return [
    ...tube(nose, along(nose, cabin, 0.55), 0.78, 0.82, 8, WHITE, { face: open }),
    ...tube(
      [nose[0] + 0.02, nose[1], nose[2] + 0.02],
      [nose[0] - 0.03, nose[1], nose[2] - 0.12],
      0.84,
      0.84,
      8,
      GREY,
      { face: open },
    ),
    ...tube(along(nose, cabin, -0.18), along(nose, cabin, 0.1), 0.16, 0.24, 8, 0x8b8c8d),
    ...[0.4, 2.5, 4.6].flatMap((a) =>
      beam(
        [nose[0], nose[1], nose[2] + 0.2],
        [nose[0] + Math.cos(a) * 1.25, nose[1] + Math.sin(a) * 1.15, nose[2] + 0.28],
        0.2,
        0x505254,
        0.05,
      ),
    ),
    ...tube(along(nose, cabin, 0.55), cabin, 0.82, 0.95, 8, WHITE),
    ...tube(cabin, back, 0.95, 0.62, 8, WHITE, { face: open }),
    ...tube(back, [back[0] - 0.12, back[1] - 0.03, back[2] - 0.35], 0.66, 0.6, 7, 0x2f3032, {
      face: open,
    }),
    ...block([cabin[0] - 0.62, cabin[0] + 0.62], [2, 2.55], [-0.4, 0.95], 0x4c5458, {
      top: { x: [cabin[0] - 0.5, cabin[0] + 0.5], z: [-0.4, 0.5] },
    }),
    ...block([cabin[0] - 0.68, cabin[0] + 0.68], [2.5, 2.7], [-0.8, 0.6], WHITE),
    ...wing(
      [cabin[0] + 0.6, 2.35, 0.5],
      [room.x[1] - 0.1, 1.75, -1.6],
      [1.35, 1.2],
      [-0.45, -0.05, -0.9],
      0.13,
    ),
    ...beam([cabin[0] + 0.75, 0.75, 0], [room.x[1] - 0.6, 1.7, -1.6], 0.12, GREY, 0.06),
    ...wing([cabin[0] - 0.6, 2.35, 0.4], [-3.1, 2.5, 1], [1.35, 1.25], [-0.2, -0.05, -0.95], 0.13),
    ...[-0.2, 0.25].flatMap((d) =>
      beam([cabin[0] + d, 2.65, -0.1], [cabin[0] + d + 0.05, room.y[1] - 0.05, -0.25], 0.05, GREY),
    ),
    ...beam([-1.6, 0.5, 0.8], [-3, 0.35, -2], 0.3, GREY, 0.06),
    ...beam([-3, 0.1, -2], [-3.5, 1.4, -2.2], 0.4, 0x2f3032, 0.06),
    ...wing([-3, 0.6, -1.8], [room.x[0] + 0.1, 0.9, -2.3], [0.7, 0.5], [0, 0, 1], 0.06),
    ...tube([-0.4, 0.5, 1.2], [-0.2, 0.05, 1.3], 0.1, 0.1, 5, GREY),
  ];
}
/** A car with its front at +x, as wide as its room: a saloon, or with a `bed` a pickup. Snow lies on it unless `snow` is false. */
export function car(room, { paint = 0x46607c, bed = false, snow = true } = {}) {
  const long = room.x[1] - room.x[0];
  const at = (part) => room.x[0] + part * long;
  const X = (a, b) => [at(a), at(b)];
  const m = mid(room.z);
  const w = (room.z[1] - room.z[0]) / 2 - 0.05;
  const low = room.y[0];
  const tall = room.y[1] - low - (snow ? 0.16 : 0.02);
  const Y = (part) => low + tall * part;
  const [belly, belt, roof] = [Y(0.2), Y(bed ? 0.6 : 0.58), Y(1)];
  const glass = mix(paint, 0x5d666c, 0.8);
  const shade = mix(paint, 0, 0.18);
  const cab = bed ? [0.42, 0.68] : [0.2, 0.7];
  const top = bed ? [0.44, 0.58] : [0.33, 0.56];
  const wide = (k) => [m - w * k, m + w * k];
  const both = (x, y, a, b, color, more) => [
    ...block(x, y, [m + w * a, m + w * b], color, more),
    ...block(x, y, [m - w * b, m - w * a], color, more),
  ];
  const cover = (x, y, k) =>
    snow
      ? block(X(...x), [y, y + 0.12], wide(k), COLORS.snowBlue, {
          top: { x: X(x[0] + 0.02, x[1] - 0.02), z: wide(k * 0.82) },
        })
      : [];
  return [
    ...block(X(0.03, 0.97), [belly - 0.12, belly], wide(0.8), COLORS.dark),
    // The body in one line, lower at the bonnet, with the glass of the cabin on it.
    ...block(X(cab[1] - 0.02, 0.97), [belly, belt - 0.02], wide(1), paint, {
      top: { x: X(cab[1] - 0.02, 0.95), z: wide(0.92) },
    }),
    ...block(X(cab[0], cab[1]), [belly, belt], wide(1), paint, { top: { z: wide(0.95) } }),
    ...block(X(cab[0] + 0.005, cab[1] - 0.005), [belt, roof - 0.05], wide(0.93), glass, {
      top: { x: X(top[0], top[1]), z: wide(0.78) },
    }),
    ...block(X(top[0] - 0.01, top[1] + 0.01), [roof - 0.05, roof], wide(0.8), paint),
    ...[bed ? cab[0] + 0.03 : 0.42].flatMap((a) =>
      both(X(a, a + 0.025), [belt, roof - 0.04], 0.84, 0.92, paint),
    ),
    ...(bed
      ? [
          ...block(X(0.02, cab[0]), [belly, belly + 0.12], wide(1), shade),
          ...both(X(0.02, cab[0]), [belly + 0.12, belt - 0.02], 0.93, 1, paint),
          ...block(X(0.02, 0.035), [belly + 0.12, belt - 0.02], wide(1), paint),
          ...(snow
            ? block(X(0.04, cab[0] - 0.01), [belly + 0.12, belly + 0.24], wide(0.92), COLORS.snow)
            : []),
        ]
      : [
          ...block(X(0.03, cab[0]), [belly, belt - 0.03], wide(1), paint, {
            top: { x: X(0.045, cab[0]), z: wide(0.92) },
          }),
          ...cover([0.06, cab[0] - 0.01], belt - 0.03, 0.8),
        ]),
    ...cover([cab[1] + 0.03, 0.93], belt - 0.02, 0.8),
    ...cover([top[0], top[1]], roof, 0.74),
    ...[0.18, 0.8].flatMap((a) =>
      [-1, 1].flatMap((s) => [
        ...wheel(
          [at(a), low + 0.34],
          s > 0 ? [m + w - 0.2, m + w + 0.03] : [m - w - 0.03, m - w + 0.2],
          0.34,
          0x2f3234,
          0x8b8f90,
        ),
        ...block(
          [at(a) - 0.42, at(a) + 0.42],
          [belly - 0.02, belly + 0.36],
          s > 0 ? [m + w - 0.02, m + w + 0.012] : [m - w - 0.012, m - w + 0.02],
          COLORS.dark,
        ),
      ]),
    ),
    ...[0.015, 0.97].flatMap((a) =>
      block([at(a) - 0.06, at(a) + 0.06], [belly - 0.02, belly + 0.2], wide(1.02), COLORS.dark),
    ),
    ...both(X(0.967, 0.976), [belly + 0.26, belly + 0.42], 0.55, 0.9, 0xb9c4c6),
    ...both(X(0.022, 0.032), [belly + 0.26, belly + 0.42], 0.6, 0.92, 0x8a3a34),
  ];
}
/** A rowing boat along x: a floor, sides that lean out, a pointed bow at +x, and benches. */
export function rowBoat(room, { paint = 0xb06f4a, snow = false } = {}) {
  const inside = 0x9a5f40;
  const m = mid(room.z);
  const long = room.x[1] - room.x[0];
  const half = (room.z[1] - room.z[0]) / 2;
  const [low, rim] = room.y;
  /** Along the boat: how wide it is at the rim and at the floor, and how high the rim. */
  const ribs = [
    [0, 0.66, 0.42, 0.9],
    [0.3, 0.98, 0.62, 0.82],
    [0.62, 0.92, 0.56, 0.84],
    [0.85, 0.55, 0.28, 0.93],
    [1, 0.04, 0.02, 1],
  ].map(([at, top, floor, high]) => {
    const x = room.x[0] + at * long;
    const y = low + (rim - low) * high;
    return [-1, 1].map((s) => ({
      top: [x, y, m + s * half * top],
      floor: [x - at * 0.1 * long * 0.6, low + 0.06 + at ** 4 * 0.2, m + s * half * floor],
    }));
  });
  const board = (...corners) => {
    const x = corners.reduce((sum, c) => sum + c[0], 0) / corners.length;
    return [
      ...side(paint, corners, [x, rim, m]),
      ...side(paint, corners, [x, rim, m]).map(({ p }) => ({ color: inside, p: [...p].reverse() })),
    ];
  };
  return [
    ...ribs.slice(1).flatMap(([left, right], i) => {
      const [l, r] = ribs[i];
      return [
        ...board(l.floor, left.floor, left.top, l.top),
        ...board(right.floor, r.floor, r.top, right.top),
        ...board(r.floor, right.floor, left.floor, l.floor),
        ...beam(l.top, left.top, 0.06, paint),
        ...beam(r.top, right.top, 0.06, paint),
      ];
    }),
    ...board(ribs[0][1].floor, ribs[0][0].floor, ribs[0][0].top, ribs[0][1].top),
    ...(snow
      ? [
          ...block(
            [room.x[0] + long * 0.06, room.x[0] + long * 0.4],
            [low + 0.1, low + (rim - low) * 0.62],
            [m - half * 0.42, m + half * 0.42],
            COLORS.snowBlue,
            {
              top: {
                x: [room.x[0] + long * 0.12, room.x[0] + long * 0.34],
                z: [m - half * 0.5, m + half * 0.55],
              },
            },
          ),
          ...block(
            [room.x[0] + long * 0.55, room.x[0] + long * 0.78],
            [low + 0.16, low + (rim - low) * 0.7],
            [m - half * 0.26, m + half * 0.26],
            COLORS.snowBlue,
            {
              top: {
                x: [room.x[0] + long * 0.6, room.x[0] + long * 0.82],
                z: [m - half * 0.3, m + half * 0.2],
              },
            },
          ),
        ]
      : []),
    ...[0.12, 0.42, 0.7].flatMap((at) =>
      block(
        [room.x[0] + at * long, room.x[0] + at * long + 0.28],
        [low + (rim - low) * 0.55, low + (rim - low) * 0.6],
        [m - half * 0.78, m + half * 0.78],
        inside,
      ),
    ),
  ];
}
/** A wagon with nothing but a floor, and a low rail at both ends. */
export function flatWagon(room) {
  const floor = 1.5;
  const [x0, x1] = [room.x[0] + 0.4, room.x[1] - 0.4];
  const Z = room.z[1] - 0.2;
  return [
    ...chassis(room, floor),
    ...block([x0, x1], [floor - 0.1, floor + 0.12], [-Z, Z], RUST_DARK, { lid: 0x4d4543 }),
    ...[-Z, Z].flatMap((z) =>
      block([x0, x1], [floor + 0.1, floor + 0.32], [z - 0.07, z + 0.07], RUST),
    ),
    ...[x0, x1].flatMap((x) => [
      ...block([x - 0.08, x + 0.08], [floor + 0.1, floor + 1], [-Z, Z], RUST_DARK),
      ...beam([x, floor + 1, -Z + 0.2], [x, room.y[1] - 0.1, -Z + 0.2], 0.08, RUST),
      ...beam([x, floor + 1, Z - 0.2], [x, room.y[1] - 0.1, Z - 0.2], 0.08, RUST),
      ...beam([x, room.y[1] - 0.1, -Z + 0.2], [x, room.y[1] - 0.1, Z - 0.2], 0.08, RUST),
    ]),
  ];
}
/** An open wagon for ore: its ends slope down to the hatches under it, and snow lies in a half of it. */
export function hopperWagon(room) {
  const floor = 1.6;
  const top = room.y[1];
  const x = [room.x[0] + 0.9, room.x[1] - 0.9];
  const Z = 1.85;
  const low = 1.75;
  const side = [
    [x[0], top],
    [x[0], top - 1.3],
    [x[0] + 2.1, low],
    [x[1] - 2.1, low],
    [x[1], top - 1.3],
    [x[1], top],
  ];
  const within = 0x241817;
  return [
    ...chassis(room, floor),
    ...[
      [-Z, -Z + 0.1],
      [Z - 0.1, Z],
    ].flatMap((z) => wall('z', z, side, RUST, within)),
    ...[x[0], x[1] - 0.1].flatMap((at) => block([at, at + 0.1], [top - 1.3, top], [-Z, Z], RUST)),
    ...[
      [x[0], x[0] + 2.1],
      [x[1], x[1] - 2.1],
    ].flatMap(([a, b]) => beam([a, top - 1.3, 0], [b, low, 0], Z * 2 - 0.1, within, 0.1)),
    ...block([x[0] + 2, x[1] - 2], [low - 0.05, low + 0.05], [-Z, Z], within),
    ...[-2.6, 0, 2.6].flatMap((at) =>
      block([at - 0.7, at + 0.7], [1, low], [-1.2, 1.2], RUST_DARK, {
        top: { x: [at - 1.25, at + 1.25] },
      }),
    ),
    ...Array.from({ length: 9 }, (_, i) => x[0] + 0.15 + ((x[1] - x[0] - 0.3) * i) / 8).flatMap(
      (at, i) =>
        [-Z, Z].flatMap((z) =>
          block(
            [at - 0.07, at + 0.07],
            [i === 0 || i === 8 ? top - 1.3 : low, top],
            [z - 0.06, z + 0.06],
            RUST_DARK,
          ),
        ),
    ),
    ...[-Z, Z].flatMap((z) =>
      block([x[0] - 0.05, x[1] + 0.05], [top - 0.14, top], [z - 0.09, z + 0.09], RUST_DARK),
    ),
    ...[room.x[0] + 0.5, room.x[1] - 0.5].flatMap((at) =>
      [-Z + 0.1, Z - 0.1].flatMap((z) =>
        block([at - 0.06, at + 0.06], [floor, top - 0.6], [z - 0.06, z + 0.06], RUST_DARK),
      ),
    ),
    ...block([0, x[1] - 0.6], [low + 0.05, top - 2.2], [-Z + 0.12, Z - 0.12], COLORS.snowBlue, {
      top: { x: [2.6, x[1] - 0.4] },
    }),
  ];
}
