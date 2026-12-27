import {
  along,
  beam,
  between,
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
  ring,
  size,
  stairs,
  steps,
  swung,
  tip,
  tube,
  wall,
} from './kit.mjs';
import { drift } from './rocks.mjs';
import { front, left, rear, right, shell } from './houses.mjs';
import { crossed, post, ruin, saddle } from './buildings.mjs';

// The town of Milton, drawn by hand. A house stands around its own middle and is set on its place afterwards.

const SNOW = COLORS.snowBlue;
const flat = (x, z, y, high = 0.3) => block(x, [y, y + high], z, SNOW);
const legs = (list, y, thick, color) => list.flatMap(([x, z]) => post(x, z, y, thick, color));

/** Four walls, a ridge along x or z, and the roof with its snow. */
export function wing({
  x,
  z,
  y = [0, 5, 8.3],
  way = 'x',
  paint,
  trim = mix(paint, 0, 0.28),
  over = 0.45,
  deep = 0.28,
  snow = true,
  base = 1.2,
}) {
  const [u, v] = way === 'x' ? [x, z] : [z, x];
  const turn = way === 'x' ? (model) => model : crossed;
  const wide = [u[0] - over * 0.9, u[1] + over * 0.9];
  return turn([
    ...shell(u, v, y, paint, mix(paint, 0, 0.07)),
    ...saddle(wide, v, [y[1], y[2]], { color: mix(paint, 0, 0.3), over, deep, snow }),
    ...(base
      ? block([u[0] - 0.05, u[1] + 0.05], [y[0], y[0] + base], [v[0] - 0.05, v[1] + 0.05], trim)
      : []),
    ...u.flatMap((a) => v.flatMap((b) => post(a, b, [y[0], y[1]], 0.22, trim))),
  ]);
}
/** A window with snow on its ledge; `boards` nails planks over it, 2 closes it. */
function shut(face, u, y, [wide, high] = [1.05, 1.35], boards = 0, trim = 0x4f463f) {
  const plank = (a, b, up) => {
    const at = face.at + face.way * 0.14;
    const spot = (v, h) => (face.axis === 'x' ? [at, h, v] : [v, h, at]);
    return beam(spot(u + a, y + up), spot(u + b, y + up + 0.12 * Math.sign(a)), 0.09, trim, 0.22);
  };
  const w = wide / 2 + 0.25;
  return [
    ...pane(face, u, y, [wide, high], { frame: trim, glass: 0x5f8296, cross: true }),
    ...(boards === 2
      ? onWall(face, [u - w, u + w], [y - high * 0.42, y + high * 0.42], 0.13, mix(trim, 0, 0.1))
      : boards
        ? [...plank(-w, w, -0.35), ...plank(w, -w, 0.05), ...plank(-w, w, 0.35)]
        : []),
    ...onWall(face, [u - wide / 2, u + wide / 2], [y + high / 2, y + high / 2 + 0.13], 0.22, SNOW),
  ];
}
const windows = (list, trim) =>
  list.flatMap(([face, u, y, wide, boards]) => shut(face, u, y, wide, boards, trim));
const stack = (x, z, y, color, wide = 0.75) => [
  ...block([x - wide / 2, x + wide / 2], y, [z - wide / 2, z + wide / 2], color),
  ...flat(
    [x - wide / 2 - 0.05, x + wide / 2 + 0.05],
    [z - wide / 2 - 0.05, z + wide / 2 + 0.05],
    y[1],
    0.14,
  ),
];
/** A small gable roof on two struts over a door, with a ramp and its railings in front: it looks to +x. */
function entrance(x, z, paint, { ramp = 2.4, floor = 1 } = {}) {
  const trim = mix(paint, 0, 0.28);
  const out = x + 1.45;
  const half = 1.05;
  return [
    ...saddle([x, out], [z - half, z + half], [4.05, 4.95], { color: trim, over: 0.25, deep: 0.2 }),
    ...[-1, 1].flatMap((s) =>
      beam([x, 2.9, z + s * 0.95], [out - 0.2, 4, z + s * 0.95], 0.12, trim),
    ),
    ...block([x, out], [0, floor], [z - half, z + half], mix(paint, 0, 0.18)),
    ...between(
      [
        [out, 0, z - half],
        [out + ramp, 0, z - half],
        [out + ramp, 0, z + half],
        [out, 0, z + half],
      ],
      [
        [out, floor, z - half],
        [out + ramp, 0.25, z - half],
        [out + ramp, 0.25, z + half],
        [out, floor, z + half],
      ],
      { sides: trim, lid: mix(paint, 0xffffff, 0.12) },
    ),
    ...[-1, 1].flatMap((s) =>
      rail([out, floor, z + s * half], [out + ramp, 0.25, z + s * half], 1.05, trim, {
        snow: SNOW,
      }),
    ),
    ...door(right(x), z, floor, { frame: trim, leaf: mix(paint, 0, 0.15), wide: 1.05, high: 2.4 }),
  ];
}
const MILTON = 0x6d645c;

/** Two gables across each other, with a covered door at the back. */
export function crossHouse({ paint = MILTON } = {}) {
  const trim = mix(paint, 0, 0.28);
  return [
    ...wing({ x: [-2, 5.9], z: [-4, 5], y: [0, 5, 8.4], way: 'z', paint }),
    ...wing({ x: [-7.1, 1.5], z: [-3.4, 4.8], y: [0, 5, 8.3], paint }),
    ...wing({
      x: [0.6, 3],
      z: [-5.7, -3.9],
      y: [0, 4.2, 5.3],
      way: 'z',
      paint,
      over: 0.25,
      deep: 0.2,
      base: 1,
    }),
    ...between(
      [
        [0.8, 0, -8.4],
        [2.8, 0, -8.4],
        [2.8, 0, -5.7],
        [0.8, 0, -5.7],
      ],
      [
        [0.8, 0.12, -8.4],
        [2.8, 0.12, -8.4],
        [2.8, 0.95, -5.7],
        [0.8, 0.95, -5.7],
      ],
      { sides: trim, lid: trim },
    ),
    ...door(rear(-5.7), 1.8, 1, { frame: trim, leaf: mix(paint, 0, 0.2), wide: 1.1, high: 2.4 }),
    ...stack(-6.4, -0.6, [7, 9.1], trim),
    ...windows(
      [
        [front(5), 4, 3.3, undefined, 1],
        [right(5.9), -1.5, 3.3, undefined, 1],
        [rear(-4), 4.4, 3.3, undefined, 1],
        [rear(-4), 1.8, 6.4, [1, 0.8]],
        [rear(-3.4), -1.1, 3.4, undefined, 2],
        [rear(-3.4), -4.5, 3.4, undefined, 1],
        [left(-7.1), 2.6, 3.5, undefined, 2],
      ],
      trim,
    ),
  ];
}
/** A long roof with a dormer, a lean-to with a porch in front and a small entrance at the side. */
export function dormerHouse({ paint = MILTON } = {}) {
  const trim = mix(paint, 0, 0.28);
  const lean = (x) => [
    ...plate(x, [2.9, 5.05], [5.4, 3.25], 0.12, trim),
    ...plate([x[0] + 0.05, x[1] - 0.05], [2.9, 5.17], [5.35, 3.4], 0.26, SNOW),
  ];
  return [
    ...wing({ x: [-3.9, 6.9], z: [-5, 3], y: [0, 5, 8.5], paint }),
    ...lean([-2.4, 6.9]),
    ...block([2.5, 6.8], [0, 3.35], [3, 5.1], paint),
    ...legs(
      [
        [-2.2, 5],
        [0.1, 5],
      ],
      [0, 3.4],
      0.16,
      trim,
    ),
    ...block([-2.3, 2.5], [0, 0.35], [3, 5.1], trim, { lid: SNOW }),
    ...rail([-2.2, 0.35, 5], [2.4, 0.35, 5], 1, trim, { snow: SNOW }),
    ...wing({
      x: [-6, -3.8],
      z: [-2.9, 0.9],
      y: [0, 2.9, 4.3],
      paint: mix(paint, 0x4a5a58, 0.5),
      over: 0.3,
      deep: 0.24,
      base: 0,
    }),
    ...wing({
      x: [-1.3, 1],
      z: [-0.5, 2],
      y: [6, 7.1, 8],
      way: 'z',
      paint,
      over: 0.25,
      deep: 0.2,
      base: 0,
    }),
    ...pane(front(2), -0.15, 6.7, [1.2, 0.7], { frame: trim, cross: false }),
    ...stack(5.5, -2.9, [6.4, 9.4], trim),
    ...door(left(-6), 0, 0.1, { frame: trim, leaf: mix(paint, 0xffffff, 0.12) }),
    ...windows(
      [
        [left(-6), -1.8, 1.6, [0.8, 1]],
        [front(3), -0.8, 3.4, [2.6, 1.1], 1],
        [rear(-5), 3.8, 3.4, [2.6, 1.1], 1],
        [right(6.9), 0.8, 3.3, [1.5, 1.1], 2],
      ],
      trim,
    ),
  ];
}
/** One long roof over a high ground floor, the door under a small gable at its end. `shed` adds the lean-to at the front. */
export function gableHouse({ paint = MILTON, shed = false } = {}) {
  const trim = mix(paint, 0, 0.28);
  const green = 0x3a4635;
  return [
    ...wing({ x: [-5.8, 4.1], z: [-4.7, 3.5], y: [0, 5, 8.3], paint }),
    ...entrance(4.1, -0.6, paint),
    ...stack(-4.1, -2.8, [6.4, 9.4], trim),
    ...windows(
      [
        [front(3.5), 1.4, 3.3, undefined, shed ? 0 : 1],
        [rear(-4.7), 1.1, 3.8, [1, 0.8]],
        [rear(-4.7), -3, 3.3, undefined, 1],
        [right(4.1), 2, 3.3, undefined, 1],
        [right(4.1), -3.2, 3.3, undefined, 1],
        [right(4.1), -0.6, 6.5, [0.8, 1.2]],
        [left(-5.8), -3, 3.3, undefined, 2],
      ],
      trim,
    ),
    ...(shed
      ? [
          ...plate([-5.8, 4.1], [3.2, 5.05], [5.5, 4.1], 0.12, trim),
          ...plate([-5.7, 4], [3.2, 5.17], [5.45, 4.22], 0.26, SNOW),
          ...block([-5.4, 3.7], [0.4, 4.3], [4.9, 5.05], green, { lid: green }),
          ...legs(
            [
              [-5.5, 5],
              [3.8, 5],
            ],
            [0, 4.3],
            0.16,
            trim,
          ),
          ...windows(
            [
              [front(5.05), -2.6, 3.2, [1.3, 0.8]],
              [front(5.05), 1.1, 3.2, [1.3, 0.8]],
            ],
            trim,
          ),
        ]
      : []),
  ];
}
/** Two roofs side by side. `pole` is a line pole that fell against it. */
export function twinHouse({ paint = MILTON, pole = false } = {}) {
  const trim = mix(paint, 0, 0.28);
  return [
    ...wing({ x: [-5, 2.9], z: [-5.4, 4.2], y: [0.6, 5.3, 8.9], way: 'z', paint }),
    ...wing({ x: [-0.6, 6.3], z: [-4, 4.7], y: [0.6, 5.3, 8.1], way: 'z', paint }),
    ...windows(
      [
        [front(4.2), -2.9, 3.6, [0.9, 1.3], 1],
        [front(4.7), 4.5, 3.5, undefined, 2],
        [right(6.3), 2.2, 3.5, undefined, 1],
        [rear(-4), 4.5, 3.6, [0.9, 1.3], 1],
        [rear(-5.4), -3, 3.7, undefined, 2],
        [left(-5), 2.8, 3.7, undefined, 1],
      ],
      trim,
    ),
    ...(pole ? tube([3.7, 0, 9.8], [7.1, 12.1, 3.2], 0.24, 0.17, 6, 0x34343a) : []),
  ];
}
/** The house with the side entrance, a veranda in front and stairs at the back. */
export function sideHouse({ paint = MILTON } = {}) {
  const trim = mix(paint, 0, 0.28);
  return [
    ...wing({ x: [-4.9, 5], z: [-4, 4], y: [0, 5, 8.3], paint }),
    ...wing({
      x: [-6.2, -4.8],
      z: [-1.9, 1.9],
      y: [0, 2.9, 4.1],
      paint: mix(paint, 0x4a5a58, 0.5),
      over: 0.3,
      deep: 0.24,
      base: 0,
    }),
    ...door(left(-6.2), 0.8, 0.1, { frame: trim, leaf: mix(paint, 0xffffff, 0.12) }),
    ...block([-0.3, 5], [0, 0.35], [4, 5.5], trim, { lid: SNOW }),
    ...rail([-0.2, 0.35, 5.4], [4.9, 0.35, 5.4], 1, trim, { snow: SNOW }),
    ...block([-4.4, -2.6], [0, 1.1], [-5.3, -4], trim),
    ...stairs([-0.4, 0.1, -4.7], [-2.6, 1.1, -4.7], 1.2, trim),
    ...rail([-0.4, 0.1, -5.3], [-2.6, 1.1, -5.3], 1, trim, { snow: SNOW }),
    ...rail([-4.4, 1.1, -5.3], [-2.6, 1.1, -5.3], 1, trim, { snow: SNOW }),
    ...door(rear(-4), -3.5, 1.1, { frame: trim, leaf: mix(paint, 0, 0.2), high: 2.3 }),
    ...windows(
      [
        [left(-6.2), -0.9, 1.6, [0.7, 0.9]],
        [left(-4.9), 2.9, 3.3, undefined, 2],
        [front(4), -2.6, 3.4, undefined, 1],
        [right(5), 1.4, 3.3, undefined, 1],
        [rear(-4), -1.6, 3.8, [1, 0.8]],
        [rear(-4), 2.2, 3.4, undefined, 1],
      ],
      trim,
    ),
  ];
}

/** Grey Mother's house: two floors, red shutters and a veranda all around. */
export function verandaHouse({ paint = 0x8f8780 } = {}) {
  const trim = 0x5b5048;
  const white = 0xa7a09a;
  const red = 0x743237;
  const X = [-10.7, 8.5];
  const Z = [-5.8, 5.5];
  const x = [-6.7, 5];
  const z = [-5, 2.9];
  const upper = { frame: white, glass: 0x5f8296, shutters: red };
  const roof = (up) => {
    const low = [
      [X[0], 5.1 + up, Z[0]],
      [X[1], 5.1 + up, Z[0]],
      [X[1], 5.1 + up, Z[1]],
      [X[0], 5.1 + up, Z[1]],
    ];
    const high = [
      [x[0], 6.35 + up, z[0]],
      [x[1], 6.35 + up, z[0]],
      [x[1], 6.35 + up, z[1]],
      [x[0], 6.35 + up, z[1]],
    ];
    return [low, high];
  };
  const [low, high] = roof(0);
  const [lowSnow, highSnow] = roof(0.16);
  const edge = [
    [X[0] + 0.4, 5.3],
    [-7.4, 5.3],
    [-4.2, 5.3],
    [-2.3, 5.3],
    [0.3, 5.3],
    [2.2, 5.3],
    [5.4, 5.3],
    [X[1] - 0.4, 5.3],
    [X[0] + 0.4, 1.6],
    [X[0] + 0.4, -2],
    [X[0] + 0.4, -5.5],
    [X[1] - 0.4, 1.6],
    [X[1] - 0.4, -2],
    [X[1] - 0.4, -5.5],
  ];
  return [
    ...block([X[0] + 0.1, X[1] - 0.1], [0, 1], [Z[0] + 0.1, Z[1] - 0.05], trim),
    ...wing({ x, z, y: [1, 9.4, 12.1], paint, over: 0.6, deep: 0.3, base: 0 }),
    ...wing({
      x: [-2.8, 0.9],
      z: [0, 4.8],
      y: [6.2, 9.4, 11.4],
      way: 'z',
      paint,
      over: 0.35,
      deep: 0.24,
      base: 0,
    }),
    ...between(low, high, { sides: trim }),
    ...between(
      lowSnow.map(([a, y, b]) => [a * 0.97, y, b * 0.95]),
      highSnow,
      { sides: SNOW },
    ),
    ...legs(edge, [1, 5.2], 0.26, white),
    ...edge.flatMap(([a, b]) => block([a - 0.32, a + 0.32], [4.6, 5], [b - 0.2, b + 0.2], white)),
    ...[
      [
        [X[0] + 0.4, 5.3],
        [-2.3, 5.3],
      ],
      [
        [0.3, 5.3],
        [X[1] - 0.4, 5.3],
      ],
      [
        [X[0] + 0.4, -5.5],
        [X[0] + 0.4, 5.3],
      ],
      [
        [X[1] - 0.4, -5.5],
        [X[1] - 0.4, 5.3],
      ],
    ].flatMap(([[a, b], [c, d]]) => rail([a, 1, b], [c, 1, d], 1, white, { every: 3 })),
    ...stairs([-1, 0, 7], [-1, 1, 5.5], 2.6, trim),
    ...door(front(z[1]), -1, 1, { frame: white, leaf: 0x4b4039, wide: 1.2, high: 2.6 }),
    ...[-5, 2.9].flatMap((u) =>
      pane(front(z[1]), u, 3.2, [1.1, 2.1], { frame: white, glass: 0x5f8296 }),
    ),
    ...[-4.6, 2.6].flatMap((u) =>
      pane(rear(z[0]), u, 3.2, [1.1, 2.1], { frame: white, glass: 0x5f8296 }),
    ),
    ...pane(right(x[1]), 0.6, 3.2, [1.1, 2.1], { frame: white, glass: 0x5f8296 }),
    ...pane(left(x[0]), -3, 3.2, [1.1, 2.1], { frame: white, glass: 0x5f8296 }),
    ...[-5.1, 2.9].flatMap((u) => pane(front(z[1]), u, 7.8, [1.05, 1.5], upper)),
    ...pane(front(4.8), -0.95, 7.8, [1.05, 1.5], upper),
    ...[-4.6, 2.5].flatMap((u) => pane(rear(z[0]), u, 7.8, [1.05, 1.5], upper)),
    ...pane(right(x[1]), -3.4, 7.8, [1.05, 1.5], upper),
    ...pane(left(x[0]), 0.4, 7.8, [1.05, 1.5], upper),
    ...stack(-2.6, -1.1, [11, 13.9], trim, 0.8),
    ...stack(2.5, -1.1, [11, 13.5], trim, 0.8),
  ];
}

const pointed = (u, y, wide, high) => [
  [u - wide / 2, y],
  [u + wide / 2, y],
  [u + wide / 2, y + high * 0.78],
  [u, y + high],
  [u - wide / 2, y + high * 0.78],
];
const lancet = ({ axis, at, way }, u, y, wide, high, frame) => {
  const depth = (out) => (way > 0 ? [at - 0.02, at + out] : [at - out, at + 0.02]);
  return [
    ...wall(axis, depth(0.07), pointed(u, y, wide, high), frame),
    ...wall(axis, depth(0.11), pointed(u, y + 0.12, wide - 0.22, high - 0.28), 0x4f7083),
  ];
};
/** The church of Milton: a nave with a steep roof, and a tower with a spire over the door. */
export function townChurch({ paint = 0x6f625b } = {}) {
  const trim = 0x877970;
  return [
    ...wing({
      x: [-7.1, 6.7],
      z: [-4, 4],
      y: [0, 5.1, 8.8],
      paint,
      over: 0.5,
      deep: 0.3,
      base: 0.6,
    }),
    ...block([6.6, 9.4], [0, 10], [-1.35, 1.35], paint),
    ...block([6.45, 9.55], [9.9, 10.3], [-1.5, 1.5], trim),
    ...block([6.8, 9.2], [10.3, 13.4], [-1.15, 1.15], paint),
    ...block([6.4, 9.6], [13.4, 13.8], [-1.5, 1.5], mix(paint, 0, 0.3)),
    ...tip(ring(4, 13.8, 1.9, 0.5, [8, 0]), [8, 18.9, 0], mix(paint, 0, 0.25)),
    ...[front(1.15), rear(-1.15)].flatMap((face) => lancet(face, 8, 11, 0.7, 2, trim)),
    ...[left(6.8), right(9.2)].flatMap((face) => lancet(face, 0, 11, 0.7, 2, trim)),
    ...[-1.4, 0.8, 3].flatMap((u) =>
      [front(4), rear(-4)].flatMap((face) => lancet(face, u, 1.2, 0.85, 3.4, trim)),
    ),
    ...[-2.7, 2.7].flatMap((u) => lancet(right(6.7), u, 1.2, 0.85, 3.6, trim)),
    ...[-0.8, 0, 0.8].flatMap((u) => lancet(left(-7.1), u, 2.4, 0.6, u ? 1.6 : 2.3, trim)),
    ...wall(
      'x',
      [9.38, 9.5],
      ring(8, 0, 0.6).map(([a, , b]) => [a, b + 8]),
      0x2c2a29,
    ),
    ...door(right(9.4), 0, 0.3, { frame: trim, leaf: 0x3a2f2a, wide: 1.7, high: 2.7 }),
    ...steps(0, 0.45, 0.15).flatMap(([a, b], i) =>
      block([9.4, 10.6 - i * 0.35], [a, b], [-1.4, 1.4], 0x5c5a58),
    ),
  ];
}

const flatRoof = (x, z, y, color, band = 0.35) => [
  ...block([x[0] - 0.15, x[1] + 0.15], [y - band, y], [z[0] - 0.15, z[1] + 0.15], color),
  ...flat([x[0] + 0.05, x[1] - 0.05], [z[0] + 0.05, z[1] - 0.05], y, 0.35),
  ...drift({ x: [x[0] + 0.8, mid(x)], y: [y + 0.2, y + 0.75], z: [z[0] + 0.7, z[1] - 0.7] }, 3),
];
/** The post office: brick, a flat roof, and an entrance of stone with a flag pole. */
export function postOffice() {
  const wallColor = 0x594b43;
  const stone = 0x676667;
  const trim = 0x3f3732;
  const glass = [1.05, 2];
  return [
    ...block([-8.7, 7], [0, 6.7], [-6.8, 7], wallColor),
    ...block([-8.8, 7.1], [0, 1.4], [-6.9, 7.1], mix(wallColor, 0, 0.15)),
    ...flatRoof([-8.7, 7], [-6.8, 7], 6.9, trim),
    ...block([-13, -8.7], [0, 5.3], [-3.3, 5.9], wallColor),
    ...flatRoof([-13, -8.7], [-3.3, 5.9], 5.5, trim),
    ...onWall(rear(-3.3), [-12.4, -9.4], [1.1, 4.2], 0.08, 0x9a918a),
    ...block([7, 8.6], [0, 8.6], [-7, -2], stone),
    ...block([7.1, 8.5], [8.6, 9.5], [-6.6, -2.5], mix(stone, 0, 0.12), { lid: SNOW }),
    ...[-6.6, -2.4].flatMap((v) =>
      block([8.5, 8.85], [0, 8.4], [v - 0.45, v + 0.45], mix(stone, 0xffffff, 0.08)),
    ),
    ...onWall(right(8.6), [-5.8, -3.2], [1.5, 4], 0.1, 0x3b444d),
    ...[-5.1, -3.9].flatMap((u) =>
      pane(right(8.6), u, 2.7, [1.1, 2.3], { frame: 0x3b444d, glass: 0x7c98a8 }),
    ),
    ...wall(
      'x',
      [8.58, 8.72],
      ring(6, 0, 0.6).map(([a, , b]) => [a - 4.5, b + 6.5]),
      0xa29a94,
    ),
    ...block([8.6, 11.4], [0, 1.4], [-7, -1.4], stone, { lid: SNOW }),
    ...steps(0, 1.4, 0.28).flatMap(([a, b], i) =>
      block([8.6, 11], [a, b], [-1.4, 1.2 - i * 0.45], mix(stone, 0xffffff, 0.05)),
    ),
    ...stack(1, 7.4, [0, 8.5], mix(wallColor, 0, 0.12), 1.25),
    ...[
      [-6.6, 4.7],
      [-4.6, 4.7],
      [-2, -4.4],
    ].flatMap(([a, b]) =>
      block([a - 0.7, a + 0.7], [6.9, 7.9], [b - 1, b + 1], trim, { lid: SNOW }),
    ),
    ...tube([7.3, 6.5, 0.2], [7.3, 12.6, 0.2], 0.09, 0.05, 5, 0x3a3a3c),
    ...windows(
      [
        [front(7), -2.2, 3.6, glass],
        [front(7), 3.1, 3.6, glass, 1],
        [front(7), 4.9, 3.6, glass, 1],
        [right(7), 5.6, 3.6, glass],
        [right(7), 3.8, 3.6, glass, 1],
        [right(7), 2, 3.6, glass],
        [rear(-6.8), 5.5, 3.6, glass],
        [rear(-6.8), 2.7, 3.6, glass],
        [rear(-6.8), 0.9, 3.6, glass],
        [rear(-6.8), -2.4, 3.6, [2.6, 2], 1],
      ],
      trim,
    ),
  ];
}
/** A shop with a band of boards around its flat roof. */
export function shop() {
  const paint = 0x5d5247;
  const band = 0x6a5f55;
  const blue = 0x2c6b84;
  const part = (x, z) => [
    ...block(x, [0.2, 4], z, paint),
    ...block(
      [x[0] - 0.05, x[1] + 0.05],
      [0.2, 1.2],
      [z[0] - 0.05, z[1] + 0.05],
      mix(paint, 0, 0.2),
    ),
    ...block([x[0] - 0.3, x[1] + 0.3], [3.9, 5.1], [z[0] - 0.3, z[1] + 0.3], band, { lid: SNOW }),
    ...flat([x[0], x[1]], [z[0], z[1]], 5.1, 0.35),
  ];
  const sign = (face, u, color) => [
    ...onWall(face, [u - 1.5, u + 1.5], [4.1, 4.95], 0.12, 0x3c3a39),
    ...onWall(face, [u - 1.4, u + 1.4], [4.2, 4.85], 0.16, color),
  ];
  return [
    ...part([-1.8, 8.7], [-3.8, 4.7]),
    ...part([-7.5, -1.8], [-3.9, 1.2]),
    ...part([-6.2, -2.5], [1.2, 6.8]),
    ...sign(right(9), 2.4, blue),
    ...sign(right(9), -1.3, 0x5f7fc4),
    ...sign(front(5), 1.4, blue),
    ...sign(front(5), 5.4, 0x5f7fc4),
    ...sign(rear(-4.1), 1.2, blue),
    ...sign(rear(-4.1), 5.1, blue),
    ...shut(right(8.7), 2.4, 2.5, [4.4, 1.8], 1),
    ...shut(right(8.7), -2.6, 2.4, [1.6, 1.8]),
    ...door(right(8.7), -1, 0.3, { frame: 0x3c3a39, leaf: 0x7c98a8, wide: 1, high: 2.3 }),
    ...door(left(-6.2), 2.4, 0.3, { frame: 0x3c3a39, leaf: 0x2f8ba0, wide: 1, high: 2.4 }),
    ...[-4.4, 0.4].flatMap((u) =>
      pane(front(u < -1.8 ? 1.2 : 4.7), u, 3.4, [1.8, 0.45], { cross: false }),
    ),
    ...[1, 5].flatMap((u) => pane(rear(-3.8), u, 3.4, [2.6, 0.45], { cross: false })),
    ...block([-0.5, 1.8], [5.3, 6.1], [-3, -1.6], band, { lid: SNOW }),
    ...tube([-6.2, 1.4, -4.9], [-2.7, 1.4, -4.9], 0.6, 0.6, 8, 0x8b9094),
    ...[-5.4, -3.5].flatMap((u) => block([u - 0.15, u + 0.15], [0.2, 1], [-5.3, -4.5], 0x4c4a48)),
    ...block([4.8, 7.6], [0.2, 1.9], [4.7, 6], 0x3f3b37, { lid: SNOW }),
    ...Array.from({ length: 6 }, (_, i) =>
      beam(
        [-9.6 + i * 0.35, 0.15, 3 + i * 0.4],
        [-6.6, 0.9 + i * 0.04, 3.4 + i * 0.35],
        0.16,
        i % 2 ? SNOW : 0x4b4440,
      ),
    ).flat(),
  ];
}
/** The bank: red brick under a dark blue band with orange signs, and a front of glass. */
export function bank() {
  const wallColor = 0x6a453c;
  const band = 0x33435a;
  const orange = 0xb56a4d;
  const x = [-7.6, 7.4];
  const z = [-5.7, 5.2];
  const frame = 0x57585c;
  return [
    ...block(x, [0, 3.6], z, wallColor),
    ...block([x[0] - 0.1, x[1] + 0.1], [3.4, 4.9], [z[0] - 0.1, z[1] + 0.1], band),
    ...block([x[0] - 0.3, x[1] + 0.3], [4.8, 5], [z[0] - 0.3, z[1] + 0.3], mix(band, 0, 0.2), {
      lid: SNOW,
    }),
    ...flat([x[0] + 0.3, x[1] - 0.3], [z[0] + 0.3, z[1] - 0.3], 5, 0.5),
    ...onWall(left(x[0] - 0.1), [-2, 2], [3.65, 4.75], 0.12, orange),
    ...onWall(front(z[1] + 0.1), [-5.5, -1.8], [3.65, 4.75], 0.12, orange),
    ...onWall(rear(z[0] - 0.1), [-5.9, -2.2], [3.65, 4.75], 0.12, orange),
    ...onWall(left(x[0]), [-3.8, 3.7], [0, 3.2], 0.05, frame),
    ...[-2.6, 0, 2.6].flatMap((u, i) =>
      onWall(left(x[0]), [u - 1.05, u + 1.05], [0.1, 2.5], 0.09, i === 1 ? 0x67889a : 0x3a4046),
    ),
    ...[-2.6, 0, 2.6].flatMap((u) =>
      onWall(left(x[0]), [u - 1.05, u + 1.05], [2.6, 3.1], 0.09, 0x67889a),
    ),
    ...onWall(left(x[0]), [-0.04, 0.04], [0.1, 2.5], 0.14, frame),
    ...[1.2, -2.3].flatMap((u) =>
      onWall(rear(z[0]), [u - 1.25, u + 1.25], [1.2, 2.9], 0.1, 0x55585a),
    ),
    ...pane(rear(z[0]), 4.9, 2.9, [3, 0.5], { frame, cross: false }),
    ...pane(front(z[1]), 1.7, 2.9, [1, 0.5], { frame, cross: false }),
    ...onWall(right(x[1]), [-1.3, -0.4], [0.3, 1.6], 0.15, mix(wallColor, 0xffffff, 0.12)),
    ...onWall(right(x[1]), [0.1, 1.1], [0.6, 1.8], 0.2, mix(wallColor, 0xffffff, 0.2)),
    ...[
      [3.1, -2.5],
      [5, -2.5],
      [5.3, 3.4],
    ].flatMap(([a, b]) =>
      block([a - 0.8, a + 0.8], [5.2, 6.1], [b - 1.1, b + 1.1], 0x7c5147, { lid: SNOW }),
    ),
  ];
}
/** The burnt school: black walls with a chimney and the frame of its bell tower. */
export function schoolRuin() {
  const black = 0x2f282b;
  const next = chance(6);
  return [
    ...block([-7, 8.4], [0, 1.4], [-3.7, 5.6], 0x453c3e, { lid: 0x3a3335 }),
    ...ruin({ x: [-7, 8.4], z: [-3.7, 5.6], high: 3.4, floor: 1.4 }, black, 5),
    ...drift({ x: [-6, 1.5], y: [1.3, 2.6], z: [-2.6, 4.6] }, 2),
    ...drift({ x: [1, 7.8], y: [1.3, 3], z: [-2.4, 4.6] }, 5),
    ...Array.from({ length: 16 }, (_, i) => {
      const [a, b] = [-5.5 + next() * 12.5, -2.8 + next() * 7.6];
      const turn = next() * 3;
      return beam(
        [a, 1.7 + next() * 0.8, b],
        [a + Math.cos(turn) * 2.4, 2 + next() * 2.4, b + Math.sin(turn) * 1.8],
        0.2,
        i % 4 ? black : 0x4a4042,
      );
    }).flat(),
    ...legs(
      [
        [4.7, -0.1],
        [7.1, -0.1],
        [4.7, 2],
        [7.1, 2],
      ],
      [1.4, 9.1],
      0.2,
      black,
    ),
    ...[8, 9.1].flatMap((y) => [
      ...[-0.1, 2].flatMap((v) => beam([4.4, y, v], [7.4, y, v], 0.18, black)),
      ...[4.7, 7.1].flatMap((u) => beam([u, y, -0.4], [u, y, 2.3], 0.18, black)),
    ]),
    ...[4.4, 7.4].flatMap((u) =>
      [-0.4, 2.3].flatMap((v) => beam([u, 9.1, v], [5.9, 10.7, 0.95], 0.16, black)),
    ),
    ...stack(8.9, -2.3, [0, 7.7], 0x5a5453, 1.2),
    ...stairs([-9.8, 0.2, 0.4], [-7.1, 1.5, 0.4], 2.2, black),
    ...[-0.8, 1.6].flatMap((v) => rail([-9.8, 0.3, v], [-7.1, 1.5, v], 1, black)),
  ];
}
/** A round tower for grain, with a dome and a ladder. */
export function silo({ paint = 0x463a3d } = {}) {
  const dome = 0x7a666a;
  const at = (far, y) => ring(8, y, far);
  return [
    ...between(at(4.15, 0), at(4.1, 1.4), { sides: mix(paint, 0, 0.15) }),
    ...between(at(3.85, 1.4), at(3.85, 18), { sides: paint }),
    ...[4.2, 7.6, 11, 14.4].flatMap((y) =>
      between(at(3.93, y), at(3.93, y + 0.14), { sides: mix(paint, 0, 0.35) }),
    ),
    ...between(at(4, 18), at(3.3, 19.9), { sides: dome }),
    ...between(at(3.3, 19.9), at(1.5, 21.1), { sides: mix(dome, 0xffffff, 0.08) }),
    ...tip(at(1.5, 21.1), [0, 21.4, 0], mix(dome, 0xffffff, 0.12)),
    ...block([3.6, 4.3], [3, 18.6], [-0.5, 0.5], 0x59605c),
    ...[-0.25, 0.25].flatMap((v) => beam([1.1 + v, 4, 3.8], [1.1 + v, 19, 3.8], 0.08, 0x59605c)),
    ...steps(4.4, 18.6, 1).flatMap(([y]) => beam([0.85, y, 3.8], [1.35, y, 3.8], 0.06, 0x59605c)),
  ];
}
/** The snow on one side of the dome, along its edge and on the foot of the ladder. */
export const siloSnow = (room) => {
  const top = room.y[1];
  const at = (far, y) => ring(16, y, far, 0, [mid(room.x), mid(room.z)]);
  const band = (low, high, from, count) =>
    Array.from({ length: count }, (_, i) => (from + i) % 16).flatMap((i) => {
      const j = (i + 1) % 16;
      const inner = (p) => [p[0] * 0.93, p[1] - 0.12, p[2] * 0.93];
      return between(
        [low[i], low[j], high[j], high[i]].map(inner),
        [low[i], low[j], high[j], high[i]],
        { sides: SNOW },
      );
    });
  return [
    ...band(at(3.9, top - 3.6), at(3.2, top - 1.6), 13, 6),
    ...band(at(3.2, top - 1.6), at(1.5, top - 0.3), 12, 8),
    ...band(at(4.2, top - 3.8), at(3.9, top - 3.3), 2, 11),
    ...block([room.x[0] + 0.3, room.x[0] + 2], [room.y[0], room.y[0] + 0.25], [1, 2.8], SNOW),
  ];
};
/** The water tower of the town: a tank of boards on four high legs. */
export function tankTower({ paint = 0x5d5347 } = {}) {
  const wood = mix(paint, 0, 0.1);
  const leg = (sx, sz) => [
    [sx * 3, 0, sz * 3],
    [sx * 2.4, 18, sz * 2.4],
  ];
  const corners = [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ];
  const levels = [2.6, 11.6, 17.4];
  return [
    ...corners.flatMap(([a, b]) => beam(...leg(a, b), 0.45, wood)),
    ...corners.flatMap((c, i) => {
      const [p, q] = [leg(...c), leg(...corners[(i + 1) % 4])];
      return [
        ...levels.flatMap((y) => beam(along(...p, y / 18), along(...q, y / 18), 0.3, wood)),
        ...levels
          .slice(1)
          .flatMap((y, k) => [
            ...beam(along(...p, levels[k] / 18), along(...q, y / 18), 0.16, wood),
            ...beam(along(...q, levels[k] / 18), along(...p, y / 18), 0.16, wood),
          ]),
      ];
    }),
    ...block([-3, 3], [18, 18.5], [-3, 3], mix(paint, 0, 0.25), { lid: SNOW }),
    ...between(ring(10, 18.5, 2.7), ring(10, 25, 2.55), { sides: mix(paint, 0x7a5c44, 0.3) }),
    ...[19.6, 21.6, 23.6].flatMap((y) =>
      between(ring(10, y, 2.75), ring(10, y + 0.14, 2.75), { sides: 0x35302c }),
    ),
    ...tip(ring(10, 25, 3.1), [0, 26.6, 0], SNOW, 0x35302c),
    ...tube([0, 26.4, 0], [0, 27.5, 0], 0.4, 0.4, 6, 0x5e4a40),
    ...tube([0, 0, 0], [0, 18, 0], 0.25, 0.25, 6, 0x3d3a38),
    ...beam([3.6, 9, 0.4], [3.6, 25, 0.4], 0.1, 0x35302c),
    ...beam([3.6, 9, 0.9], [3.6, 25, 0.9], 0.1, 0x35302c),
    ...beam([2.4, 25, 0.65], [3.6, 25, 0.65], 0.1, 0x35302c),
  ];
}

/** A long bus along x that looks to +x. `rear` leaves only its back half, torn open at the front. */
export function prisonBus({ rear: isRear = false, paint = 0x34475e } = {}) {
  const x = isRear ? [-3.7, 3.7] : [-6, 6];
  const w = 1.3;
  const glass = 0x64808f;
  const body = isRear ? x : [x[0], x[1] - 1.7];
  const count = isRear ? 7 : 10;
  const wheel = (a, s) => [
    ...tube([a, 0.52, s * (w - 0.32)], [a, 0.52, s * (w + 0.06)], 0.52, 0.52, 9, 0x1f2022, {
      face: 0x73706d,
    }),
  ];
  return [
    ...block(body, [0.75, 1.95], [-w, w], paint),
    ...block([body[0], body[1]], [1.9, 2.75], [-w + 0.06, w - 0.06], isRear ? 0x1b1f24 : glass),
    ...Array.from({ length: count + 1 }, (_, i) => body[0] + (i * size(body)) / count).flatMap(
      (a) =>
        [-1, 1].flatMap((s) =>
          block([a - 0.08, a + 0.08], [1.9, 2.75], [s * w - 0.05, s * w + 0.05], paint),
        ),
    ),
    ...[-1, 1].flatMap((s) => block(body, [2.25, 2.32], [s * w - 0.03, s * w + 0.03], 0x24303f)),
    ...between(
      [
        [body[0], 2.72, -w],
        [body[1], 2.72, -w],
        [body[1], 2.72, w],
        [body[0], 2.72, w],
      ],
      [
        [body[0] + 0.1, 3.15, -w + 0.35],
        [body[1] - 0.1, 3.15, -w + 0.35],
        [body[1] - 0.1, 3.15, w - 0.35],
        [body[0] + 0.1, 3.15, w - 0.35],
      ],
      { sides: paint, lid: SNOW },
    ),
    ...[-1, 1].flatMap((s) => block(body, [1.2, 1.32], [s * w - 0.02, s * w + 0.05], 0x222a34)),
    ...block([body[0], body[1]], [0.55, 0.8], [-0.9, 0.9], 0x232527),
    ...[-1, 1].flatMap((s) => wheel(isRear ? 0 : -3.4, s)),
    ...(isRear
      ? [
          ...block([x[1] - 0.05, x[1] + 0.02], [0.9, 2.7], [-w + 0.2, w - 0.2], 0x17191c),
          ...[-0.75, 0.75].flatMap((v) =>
            [-2, -0.6, 0.8, 2.2].flatMap((a) =>
              block([a, a + 0.5], [0.8, 1.9], [v - 0.4, v + 0.4], 0x26282b),
            ),
          ),
        ]
      : [
          ...[-1, 1].flatMap((s) => wheel(4.2, s)),
          ...block([4.25, 5.9], [0.75, 1.75], [-1.05, 1.05], paint, { lid: SNOW }),
          ...block([5.85, 6.05], [0.8, 1.5], [-0.75, 0.75], 0x24282c),
          ...[-0.85, 0.85].flatMap((v) =>
            block([5.88, 6.02], [1.15, 1.4], [v - 0.14, v + 0.14], 0xc9c4b0),
          ),
          ...onWall(right(body[1]), [-1.1, 1.1], [1.95, 2.65], 0.05, glass),
          ...block([5.95, 6.15], [0.5, 0.75], [-1.2, 1.2], 0x2a2d30),
        ]),
    ...onWall(left(body[0]), [-0.5, 0.5], [0.9, 2.6], 0.06, mix(paint, 0, 0.15)),
    ...onWall(left(body[0]), [-0.35, 0.35], [1.95, 2.5], 0.09, glass),
  ];
}
/** The back half of the bus that lies over broken slabs of a road. */
export const busOnSlabs = () => {
  const slab = (corners, y, color) =>
    between(
      corners.map(([x, z], i) => [x, y[i] - 0.4, z]),
      corners.map(([x, z], i) => [x, y[i], z]),
      { sides: mix(color, 0, 0.2), lid: color },
    );
  return [
    ...moved(leaning(prisonBus({ rear: true }), 'x', 0.09), [-1.1, 2.9, 0.7]),
    ...slab(
      [
        [-7.6, -6],
        [1, -4],
        [0.6, 1],
        [-10, 0.5],
      ],
      [2.6, 0.9, 0.8, 2.7],
      0x6b6f78,
    ),
    ...slab(
      [
        [-12.4, 0.8],
        [-4.5, 0.6],
        [-0.8, 3],
        [-2.8, 6.8],
        [-10.5, 5.6],
      ],
      [2.9, 2.2, 1, 0.8, 2.6],
      0x646871,
    ),
    ...slab(
      [
        [-9.6, -2.8],
        [-7.2, -2.8],
        [-7.4, 0.4],
        [-11, 0.3],
      ],
      [2.8, 2.6, 2.7, 2.9],
      0x747882,
    ),
  ];
};
/** A roof on posts that falls to the back, open in front and behind, with boards at the sides. */
export function carport({ paint = 0x5b3f3a } = {}) {
  const dark = 0x4c443b;
  return [
    ...plate([-7.2, 5.3], [4.5, 5.35], [-3.7, 4.2], 0.2, paint),
    ...plate([-7.1, 5.2], [4.45, 5.55], [-3.65, 4.4], 0.42, SNOW),
    ...[-6.9, 5].flatMap((u) => [
      ...wall(
        'x',
        [u - 0.1, u + 0.1],
        [
          [-3.4, 0],
          [4.3, 0],
          [4.3, 5.3],
          [-3.4, 4.2],
        ],
        dark,
      ),
      ...legs(
        [
          [u, 4.3],
          [u, -3.4],
        ],
        [0, 4.3],
        0.34,
        paint,
      ),
    ]),
    ...post(-1.05, 4.3, [0, 4.2], 0.24, paint),
    ...post(-1.05, -3.4, [0, 4.2], 0.24, paint),
    ...[
      [4.3, 4],
      [4.3, 2.9],
      [-3.4, 4],
      [-3.4, 2.9],
    ].flatMap(([v, y]) => beam([-6.9, y, v], [5, y, v], 0.16, paint, 0.22)),
    ...[-6.9, 5].flatMap((u) =>
      beam([u, 4.2, 4.3], [u + (u < 0 ? 1.1 : -1.1), 5.1, 4.3], 0.14, paint),
    ),
  ];
}
/** A hipped roof on six posts over tables in a park. */
export function picnicRoof({ paint = 0x75655a } = {}) {
  const wood = 0x554c44;
  const low = (y, k = 1) => [
    [-5.6 * k, y, -4.2 * k],
    [5.6 * k, y, -4.2 * k],
    [5.6 * k, y, 4.2 * k],
    [-5.6 * k, y, 4.2 * k],
  ];
  const top = [
    [-2.1, 7, -0.08],
    [2.1, 7, -0.08],
    [2.1, 7, 0.08],
    [-2.1, 7, 0.08],
  ];
  return [
    ...block([-5.4, 5.4], [0, 0.2], [-3.9, 3.9], 0x565452),
    ...legs(
      [-4.8, 0, 4.8].flatMap((x) => [-3.5, 3.5].map((z) => [x, z])),
      [0.2, 4.2],
      0.26,
      wood,
    ),
    ...[-3.5, 3.5].flatMap((z) => beam([-5.1, 4.1, z], [5.1, 4.1, z], 0.24, wood)),
    ...[-4.8, 4.8].flatMap((x) => beam([x, 4.1, -3.7], [x, 4.1, 3.7], 0.24, wood)),
    ...[-4.8, 0, 4.8].flatMap((x) =>
      [-3.5, 3.5].flatMap((z) =>
        [-1, 1]
          .filter((s) => Math.abs(x + s * 0.8) < 4.8)
          .flatMap((s) => beam([x, 3.3, z], [x + s * 0.8, 4.1, z], 0.13, wood)),
      ),
    ),
    ...between(low(4.25), top, { sides: paint }),
  ];
}
/** Snow on both long sides of a hipped roof. */
export const picnicRoofSnow = (room) => {
  const [x, y, z] = [room.x, room.y, room.z].map((v) => v);
  return z.flatMap((at, i) => {
    const far = mid(z) + (at - mid(z)) * 0.3;
    const long = i ? [x[0] + 0.4, x[1] - 1.4] : [x[0] + 1.2, x[1] - 0.3];
    return plate(long, [far, y[1] - 0.35], [at, y[0]], 0.3, SNOW);
  });
};
/** The roof over the pumps of a petrol station. */
export function pumpRoof() {
  const steel = 0x5f6672;
  return [
    ...block([-5, 6.1], [4.45, 5.5], [-3.5, 4.5], 0x6f7580, { lid: SNOW }),
    ...flat([-4.8, 5.9], [-3.3, 4.3], 5.5, 0.55),
    ...drift({ x: [-4.5, 0.4], y: [5.8, 6.4], z: [-2.8, 3.8] }, 4),
    ...legs(
      [
        [-2.1, -2.4],
        [-2.1, 3.5],
        [3.1, -2.4],
        [3.1, 3.5],
      ],
      [0.1, 4.5],
      0.36,
      steel,
    ),
    ...[-2.1, 3.1].flatMap((x) => [
      ...block([x - 0.55, x + 0.55], [0, 0.12], [-3, 4.1], mix(steel, 0, 0.2)),
      ...beam([x, 4.3, -2.4], [x, 4.3, 3.5], 0.18, steel),
    ]),
    ...block([-4.7, -1.2], [5.6, 6.85], [4.05, 4.2], 0x5f7fc4),
    ...block([2.3, 5.8], [5.6, 6.85], [-3.25, -3.1], 0x3b3d40),
  ];
}

const YELLOW = 0x8f6f22;
/** One float of a seaplane, along x with its nose at -x. */
export function planeFloat() {
  const at = (x, low, high, w) => [
    [x, low, 0],
    [x, (low + high) / 2, -w],
    [x, high, -w * 0.75],
    [x, high, w * 0.75],
    [x, (low + high) / 2, w],
  ];
  const parts = [
    at(-4.9, 2.1, 2.45, 0.18),
    at(-3.2, 1.2, 2.55, 0.62),
    at(1.4, 0.35, 2.15, 0.72),
    at(1.6, 0.6, 2.1, 0.68),
    at(8.1, 0.65, 1.25, 0.32),
  ];
  return [
    ...parts.slice(1).flatMap((loop, i) => {
      const [a, b] = [parts[i], loop];
      return between(a, b, {
        sides: i % 2 ? YELLOW : mix(YELLOW, 0, 0.12),
        lid: YELLOW,
        bottom: YELLOW,
      });
    }),
    ...block([8.1, 8.7], [0.05, 1.3], [-0.05, 0.05], mix(YELLOW, 0, 0.2)),
    ...[
      [-1, 3.1],
      [1.8, 2.8],
    ].flatMap(([x, y]) => beam([x, 2, -0.2], [x + 0.4, y, -1.1], 0.14, 0x2b241c)),
    ...beam([-0.6, 3, -0.6], [1.7, 2.2, -0.5], 0.12, 0x2b241c),
  ];
}
/** The seaplane that hangs nose down in the trees, along its own axis z before it is leaned. */
export function hangingSeaplane({ level = false } = {}) {
  const skin = 0x8d7a33;
  const orange = 0x8f5a24;
  const at = (z, w, h) => [
    [-w, -h * 0.6, z],
    [w, -h * 0.6, z],
    [w, h * 0.4, z],
    [w * 0.5, h, z],
    [-w * 0.5, h, z],
    [-w, h * 0.4, z],
  ];
  const hull = [at(5.2, 0.45, 0.5), at(4.2, 0.85, 0.95), at(0.5, 0.9, 1.05), at(-6.2, 0.2, 0.45)];
  const wingOf = (from, to, tone) =>
    between(
      [
        [from[0], from[1], from[2] - 0.9],
        [to[0], to[1], to[2] - 0.75],
        [to[0], to[1], to[2] + 0.75],
        [from[0], from[1], from[2] + 0.9],
      ],
      [
        [from[0], from[1] + 0.2, from[2] - 0.9],
        [to[0], to[1] + 0.12, to[2] - 0.75],
        [to[0], to[1] + 0.12, to[2] + 0.75],
        [from[0], from[1] + 0.2, from[2] + 0.9],
      ],
      { sides: tone },
    );
  const body = [
    ...hull
      .slice(1)
      .flatMap((loop, i) => between(hull[i], loop, { sides: i === 1 ? skin : mix(skin, 0, 0.12) })),
    ...tube([0, 0, 5.2], [0, 0, 5.7], 0.5, 0.35, 8, 0x2a2622),
    ...block([-0.86, 0.86], [0.45, 0.95], [1.7, 3.6], 0x23272a),
    ...wingOf([-0.6, 1.05, 2.1], [-10.4, 1.25, 1.4], orange),
    ...wingOf([0.6, 1.05, 2.1], [5.6, 0.4, 2.6], orange),
    ...[-1, 1].flatMap((s) => [
      ...beam([s * 0.8, -0.4, 2.2], [s * 4, 1, 1.9], 0.12, orange),
      ...wingOf([s * 0.1, 0.35, -5.3], [s * 2.9, 0.4, -5.5], skin),
    ]),
    ...wall(
      'x',
      [-0.07, 0.07],
      [
        [-6.4, 0.2],
        [-4.6, 0.4],
        [-5.6, 2.3],
        [-6.6, 2.4],
      ],
      skin,
    ),
    ...[-0.8, 0.8].flatMap((x) => beam([x, -0.5, 3], [x * 1.4, -1.7, 2.6], 0.12, 0x2b241c)),
  ];
  if (level)
    return [
      ...moved(body, [0, 5.4, 0]),
      ...moved(leaning(crossed(planeFloat()), 'x', 0.12), [1.7, 0.2, -1]),
    ];
  return [
    ...moved(swung(leaning(leaning(body, 'x', 0.95), 'z', -0.35), -0.5), [2.6, 8.3, 0.4]),
    ...block([-4.4, 0.2], [0, 0.45], [-1.6, 1.8], orange),
    ...block([-5.6, -3.8], [1, 1.12], [4.4, 5.6], skin),
  ];
}
/** A flat piece of a plane: a wing, a flap or a tail, thinner at its far end along the longest side of the room. */
export function planeSkin(room, color = 0x7a4c12) {
  const spans = [size(room.x), size(room.y), size(room.z)];
  const thin = spans.indexOf(Math.min(...spans));
  const long = spans.indexOf(Math.max(...spans));
  const third = 3 - thin - long;
  const box = [room.x, room.y, room.z];
  const corner = (l, t, side) => {
    const p = [0, 0, 0];
    p[long] = box[long][l];
    p[third] = mid(box[third]) + (t - 0.5) * size(box[third]) * (l ? 0.7 : 1);
    p[thin] = box[thin][side];
    return p;
  };
  const loop = (side) => [
    corner(0, 0, side),
    corner(1, 0, side),
    corner(1, 1, side),
    corner(0, 1, side),
  ];
  return between(loop(0), loop(1), {
    sides: mix(color, 0, 0.25),
    lid: color,
    bottom: mix(color, 0, 0.1),
  });
}
/** A flat wing with its tail fin bent up. */
export const bentTail = () => [
  ...between(
    [
      [-4.7, -0.4, 1.9],
      [-1.5, -0.45, 1.6],
      [-1.9, -0.45, -3.4],
      [-3.4, -0.4, -2.7],
    ],
    [
      [-4.7, 0.2, 1.8],
      [-1.5, 0.25, 1.5],
      [-1.9, 0.2, -3.2],
      [-3.4, 0.2, -2.6],
    ],
    { sides: 0x3f2a14, lid: 0x7a4c12 },
  ),
  ...between(
    [
      [-1.5, 0, 0.4],
      [-1.5, 0, 1.9],
      [1.2, 3, 1.5],
      [1.2, 3, 0.7],
    ],
    [
      [-1.1, 0, 0.4],
      [-1.1, 0, 1.9],
      [1.5, 2.9, 1.5],
      [1.5, 2.9, 0.7],
    ],
    { sides: 0x553613 },
  ),
];
/** Struts of the floats: a thick bar from corner to corner of the room with thinner ones beside it. */
export const planeStruts = (room, color = 0x33241a) => {
  const { x, y, z } = room;
  const [a, b] = [
    [x[0] + 0.2, y[1] - 0.2, mid(z) + size(z) * 0.2],
    [x[1] - 0.2, y[0] + 0.1, mid(z) - size(z) * 0.2],
  ];
  const [c, d] = [
    [x[0] + size(x) * 0.15, y[1] - 0.05, z[0] + 0.1],
    [x[1] - size(x) * 0.1, y[0] + 0.05, z[0] + 0.3],
  ];
  return [
    ...beam(a, b, 0.32, color),
    ...beam(c, d, 0.2, color),
    ...beam(along(a, b, 0.45), along(c, d, 0.4), 0.14, color),
    ...beam(along(a, b, 0.7), [mid(x) + size(x) * 0.2, y[0] + size(y) * 0.25, z[1]], 0.14, color),
  ];
};
/** An engine cone with three blades. */
export const threeBlades = (room) => {
  const c = [mid(room.x), mid(room.y), mid(room.z)];
  const r = Math.max(size(room.x), size(room.y)) / 2;
  return [
    ...tube([c[0], c[1], room.z[0] + 0.3], [c[0], c[1], c[2] + 0.4], 0.42, 0.3, 7, 0x4d4b49),
    ...[0.4, 2.5, 4.6].flatMap((turn) =>
      beam(
        [c[0], c[1], c[2]],
        [c[0] + Math.cos(turn) * r, c[1] + (Math.sin(turn) * size(room.y)) / 2, c[2] - 0.2],
        0.12,
        0x5f5c59,
        0.34,
      ),
    ),
  ];
};

/** A round turning floor of a playground with bars to its middle. */
export function merryGoRound() {
  const pipe = 0x7ea3b0;
  return [
    ...between(ring(10, 0, 2.25), ring(10, 0.18, 2.25), { sides: 0x6d3a37, lid: 0x6a4b47 }),
    ...tube([0, -1.2, 0], [0, 2.2, 0], 0.09, 0.09, 6, pipe),
    ...ring(10, 0.18, 2.1).flatMap((p) => beam(p, [p[0] * 0.12, 1.7, p[2] * 0.12], 0.07, pipe)),
    ...tip(ring(8, 1.7, 0.4), [0, 2.1, 0], pipe),
  ];
}
/** Three planks to sit on over one bar. */
export function seesaw(_, { snow = false } = {}) {
  const planks = [-1.1, 0, 1.1].map((z, i) => {
    const s = i % 2 ? 1 : -1;
    return [
      [-2.1, 1 + s * 0.6, z],
      [2.1, 1 - s * 0.6, z],
    ];
  });
  if (snow)
    return planks.flatMap(([a, b]) => beam(along(a, b, 0.03), along(a, b, 0.92), 0.3, SNOW, 0.16));
  return [
    ...planks.flatMap(([a, b]) => beam(a, b, 0.32, 0x6d3f39, 0.09)),
    ...beam([0, 0.95, -1.8], [0, 0.95, 1.8], 0.1, 0x7ea3b0),
    ...[-1.7, 1.7].flatMap((z) => beam([0, -0.8, z], [0, 0.95, z], 0.1, 0x7ea3b0)),
  ];
}
/** Bars that lean together at the top, for plants. */
export const plantTent = (room, color = 0x7d8168) => {
  const [x, z] = [mid(room.x), mid(room.z)];
  return [0, 1].flatMap((i) =>
    [0, 1].flatMap((j) =>
      beam(
        [room.x[i], room.y[0], room.z[j]],
        [x + (x - room.x[i]) * 0.2, room.y[1], z + (z - room.z[j]) * 0.2],
        0.13,
        color,
      ),
    ),
  );
};
/** The seat of a swing on two chains; `loose` lets one end hang. */
export const swingSeat = (room, loose = false) => {
  const { x, y, z } = room;
  const ends = [z[0] + 0.05, z[1] - 0.05];
  return [
    ...beam(
      [mid(x), y[0] + (loose ? 0.4 : 0.05), ends[0]],
      [mid(x), y[0] + 0.05, ends[1]],
      0.28,
      0x2f6076,
      0.08,
    ),
    ...ends.flatMap((b, i) =>
      beam([mid(x), y[0] + (loose && !i ? 0.4 : 0.05), b], [mid(x), y[1], b], 0.04, 0x33363a),
    ),
  ];
};
export const vendingMachine = ({ x, y, z }) => [
  ...block(x, y, z, 0x2f3a40, { lid: SNOW }),
  ...block(
    [x[0] + 0.1, x[1] - 0.1],
    [mid(y) - 0.1, y[1] - 0.15],
    [z[1] - 0.05, z[1] + 0.03],
    0x3a7a9c,
  ),
];
const STONES = {
  A: [
    [0.42, 0.95],
    [0.3, 1.15],
    [0.14, 1.25],
  ],
  B: [
    [0.42, 1.1],
    [0.2, 1.3],
  ],
  C: [
    [0.42, 1.3],
    [0.32, 1.4],
  ],
  D: [
    [0.42, 0.9],
    [0.36, 1.1],
    [0.16, 1.25],
  ],
  E: [
    [0.42, 0.75],
    [0.26, 0.95],
    [0.24, 1.3],
  ],
  F: [
    [0.44, 0.7],
    [0.36, 1.05],
    [0.18, 1.25],
  ],
};
/** A grave stone with a cross on it. */
export const graveStone = (kind) => (room) => {
  const [x, y, z] = [mid(room.x), room.y[0], mid(room.z)];
  const high = size(room.y);
  const list = STONES[kind];
  const top = list.at(-1)[1] * (high / 1.85);
  const outline = [
    ...list.map(([w, h]) => [x + w, y + h * (high / 1.85)]),
    ...[...list].reverse().map(([w, h]) => [x - w, y + h * (high / 1.85)]),
    [x - 0.42, y + 0.2],
    [x + 0.42, y + 0.2],
  ];
  const d = Math.min(0.09, size(room.z) / 3);
  return [
    ...block([x - 0.52, x + 0.52], [y, y + 0.22], room.z, 0x575859),
    ...wall('z', [z - d, z + d], outline, 0x5f6061),
    ...block([x - 0.06, x + 0.06], [y + top - 0.02, y + high], [z - 0.05, z + 0.05], 0x6b6c6d),
    ...block([x - 0.2, x + 0.2], [y + high - 0.3, y + high - 0.18], [z - 0.05, z + 0.05], 0x6b6c6d),
  ];
};
/** Two loose pickets and a rail. */
export const brokenPickets = (room, color = 0x857b72) => [
  ...beam(
    [room.x[0] + 0.4, room.y[0], mid(room.z)],
    [room.x[0] + 0.7, room.y[1], mid(room.z)],
    0.18,
    color,
    0.07,
  ),
  ...beam(
    [room.x[1] - 0.5, room.y[0], mid(room.z)],
    [room.x[1] - 0.6, room.y[1] - 0.1, mid(room.z)],
    0.18,
    color,
    0.07,
  ),
  ...beam(
    [room.x[0], room.y[0] + 0.75, room.z[1] - 0.05],
    [room.x[1], room.y[0] + 0.45, room.z[1] - 0.05],
    0.08,
    color,
    0.2,
  ),
];
export const rakeTool = (room) => [
  ...beam(
    [room.x[0], room.y[1] - 0.03, mid(room.z)],
    [room.x[1] - 0.05, mid(room.y), mid(room.z)],
    0.05,
    0x5f5148,
  ),
  ...block(
    [room.x[1] - 0.07, room.x[1]],
    room.y,
    [mid(room.z) - 0.03, mid(room.z) + 0.03],
    0x3a3735,
  ),
];
export const bellFeet = ({ x, y, z }) =>
  x.flatMap((a, i) => {
    const at = a + (i ? -0.05 : 0.05);
    return z.flatMap((b) => beam([at, y[0], b], [at, y[1], mid(z)], 0.07, 0x2f2a2c));
  });
export const weathervane = ({ x, y, z }) => {
  const c = [mid(x), mid(z)];
  const h = y[0] + size(y) * 0.6;
  return [
    ...beam([c[0], y[0], c[1]], [c[0], y[1], c[1]], 0.05, 0x4c5f68),
    ...beam([x[0], h, c[1]], [x[1], h, c[1]], 0.04, 0x4c5f68),
    ...beam([c[0], h, z[0]], [c[0], h, z[1]], 0.04, 0x4c5f68),
    ...block([c[0], x[1]], [y[1] - 0.25, y[1] - 0.1], [c[1] - 0.02, c[1] + 0.02], 0x4c5f68),
  ];
};
/** An orange tractor along x with its engine at +x. */
export function cabTractor({ paint = 0xa8682f } = {}) {
  const dark = 0x2b2b29;
  const wheel = (x, r, s, z, w) =>
    tube([x, r, s * z], [x, r, s * (z + w)], r, r, 9, 0x1c1c1b, { face: 0x5f4a40 });
  return [
    ...[-1, 1].flatMap((s) => [
      ...wheel(-1.15, 0.92, s, 0.85, 0.55),
      ...wheel(1.7, 0.6, s, 0.75, 0.32),
      ...block(
        [-1.9, -0.35],
        [1.75, 1.98],
        [Math.min(s * 0.75, s * 1.4), Math.max(s * 0.75, s * 1.4)],
        paint,
      ),
      ...drift({ x: [1.2, 2.3], y: [1, 1.3], z: s > 0 ? [0.65, 1.1] : [-1.1, -0.65] }, 2),
    ]),
    ...block([-1.7, 2], [0.75, 1.35], [-0.35, 0.35], dark),
    ...block([0.4, 2.2], [1.35, 2.05], [-0.38, 0.38], paint),
    ...block([2.15, 2.25], [1.4, 1.95], [-0.3, 0.3], dark),
    ...between(
      [
        [-1.4, 1.3, -0.75],
        [0.4, 1.3, -0.75],
        [0.4, 1.3, 0.75],
        [-1.4, 1.3, 0.75],
      ],
      [
        [-1.4, 2, -0.75],
        [0.4, 2, -0.75],
        [0.4, 2, 0.75],
        [-1.4, 2, 0.75],
      ],
      { sides: paint },
    ),
    ...between(
      [
        [-1.35, 2, -0.7],
        [0.35, 2, -0.7],
        [0.35, 2, 0.7],
        [-1.35, 2, 0.7],
      ],
      [
        [-1.15, 3.05, -0.6],
        [0.15, 3.05, -0.6],
        [0.15, 3.05, 0.6],
        [-1.15, 3.05, 0.6],
      ],
      { sides: 0x6d7580 },
    ),
    ...[
      [-1.35, -1.15],
      [0.35, 0.15],
      [-0.5, -0.5],
    ].flatMap(([a, b]) =>
      [-1, 1].flatMap((s) => beam([a, 2, s * 0.72], [b, 3.05, s * 0.62], 0.09, paint)),
    ),
    ...block([-1.25, 0.25], [3.02, 3.18], [-0.68, 0.68], paint, { lid: SNOW }),
    ...tube([1.3, 2, 0.15], [1.3, 2.75, 0.15], 0.09, 0.09, 6, dark),
    ...steps(0.6, 1.6, 0.2).flatMap(([y]) =>
      beam([-0.05, y, -0.95], [0.35, y, -0.95], 0.05, paint),
    ),
  ];
}
/** A cabin with a steep roof whose front has broken off. */
export function openCabin({ paint = 0x2f3f43 } = {}) {
  const wood = 0x4f4330;
  const x = [-2.9, 2.9];
  const plank = (u, z, high, lean) => beam([u, 0, z], [u + lean, high, z + 0.2], 0.3, paint, 0.1);
  return [
    ...crossed(shell([-4, 1.7], x, [0, 4.5, 8.1], paint)),
    ...crossed(saddle([-4.3, 0.4], x, [4.5, 8.1], { color: wood, over: 0.5, deep: 0.24 })),
    ...block([-3, 3], [0, 1.6], [-4.08, 1.78], mix(paint, 0, 0.15)),
    ...[-1, 1].flatMap((s) => [
      ...beam([s * 3.3, 4.2, 1.8], [0, 8, 1.2], 0.18, wood),
      ...beam([s * 3.3, 4.2, 0.9], [0, 8, 0.6], 0.18, wood),
    ]),
    ...beam([0, 8, -4.4], [0, 8, 2.2], 0.22, wood),
    ...beam([-3.6, 4.5, 1.8], [3.6, 4.5, 1.8], 0.24, wood),
    ...[
      [-2.8, 2.4, 3.4, 0.1],
      [-2.5, 2.8, 1.8, -0.1],
      [2.8, 2.4, 3.8, 0],
      [2.5, 3, 1.7, 0.15],
    ].flatMap((p) => plank(...p)),
    ...[left(x[0]), right(x[1])].flatMap((face) =>
      pane(face, -1.6, 3, [0.8, 1.4], { frame: wood, glass: 0x1d2527 }),
    ),
    ...pane(rear(-4), 0, 3, [0.7, 1.4], { frame: wood, glass: 0x1d2527 }),
    ...pane(rear(-4), 0, 6, [0.6, 1.1], { frame: wood, glass: 0x1d2527 }),
    ...pane(front(1.7), -0.4, 3, [0.6, 1.4], { frame: wood, glass: 0x1d2527 }),
    ...pane(front(1.7), -0.3, 6, [0.6, 1.1], { frame: wood, glass: 0x1d2527 }),
    ...tube([-0.7, 6.8, -2.2], [-0.7, 8.6, -2.2], 0.12, 0.12, 6, 0x3a3f42),
  ];
}
/** The front of a cabin that slid down: its room lies open, its gable roof in the snow before it. */
export function slidCabin({ paint = 0x2f3f43 } = {}) {
  const wood = 0x4f4330;
  const x = [-2.2, 2.6];
  return [
    ...block([x[0], x[1]], [-1.5, -1.3], [0.1, 5.4], paint),
    ...x.flatMap((a) => [
      ...block([a - 0.07, a + 0.07], [-1.5, 0.4], [0.1, 5.4], paint),
      ...block([a - 0.07, a + 0.07], [0.4, 1], [0.1, 2.6], paint),
      ...block([a - 0.07, a + 0.07], [1, 2.3], [0.1, 0.6], paint),
      ...beam([a, 1.4, 0.2], [a, 1.2, 3.4], 0.09, paint, 0.22),
    ]),
    ...block([x[0], x[1]], [-1.5, 0.4], [0.05, 0.18], paint),
    ...beam([-3, -0.2, 5.4], [3.1, -0.1, 5.5], 0.24, wood),
    ...beam([-2.8, 0.7, 5.6], [2.2, -1, 5.7], 0.2, wood),
    ...[-1, 1].flatMap((s) =>
      between(
        [
          [0.3, 1.4, 8.7],
          [0.3, 1, 5.5],
          [s * 3 + 0.2, -1.2, 5.2],
          [s * 2.9 + 0.2, -1.8, 9.2],
        ],
        [
          [0.3, 1.7, 8.7],
          [0.3, 1.3, 5.5],
          [s * 3 + 0.2, -0.9, 5.2],
          [s * 2.9 + 0.2, -1.5, 9.2],
        ],
        { sides: SNOW, lid: SNOW },
      ),
    ),
    ...block([-0.4, 1.4], [-1.75, -1.5], [2.2, 4], wood),
  ];
}
const slats = (axis, at, [from, to], y, count, seed) => {
  const next = chance(seed);
  const face = { axis, at, way: next() < 2 ? Math.sign(at) || 1 : 1 };
  return Array.from({ length: count }, () => {
    const u = from + next() * (to - from);
    return onWall(
      face,
      [u - 0.09, u + 0.09],
      [y[0] + next() * 0.6, y[1] - next() * 0.8],
      0.06,
      0x272321,
    );
  }).flat();
};
/** A farm house of dark boards: two roofs across each other, a veranda along one side and a high chimney. */
export function boardFarm({ paint = 0x5a524f } = {}) {
  const dark = 0x3a3534;
  const trim = 0x453e3b;
  return [
    ...wing({ x: [-7.7, -0.2], z: [-7, 6.6], y: [0, 4, 7], way: 'z', paint, over: 0.5, base: 0 }),
    ...wing({ x: [-1, 6], z: [-5.2, 1.6], y: [0, 4, 6.3], paint, over: 0.5, base: 0 }),
    ...[front(6.6), rear(-7)].flatMap((face) =>
      [0.7, 2.2].flatMap((y) => onWall(face, [-7.6, -0.3], [y, y + 0.7], 0.04, dark)),
    ),
    ...[front(1.6), rear(-5.2)].flatMap((face) =>
      [0.7, 2.2].flatMap((y) => onWall(face, [0, 5.9], [y, y + 0.7], 0.04, dark)),
    ),
    ...[0.7, 2.2].flatMap((y) => onWall(left(-7.7), [-6.9, 6.5], [y, y + 0.7], 0.04, dark)),
    ...onWall(right(6), [-4, 0.4], [0, 3.3], 0.08, dark),
    ...stack(-4.2, 7, [0, 8.2], 0x4d4745, 1.3),
    ...block([-10.8, -7.7], [0, 0.6], [-7.3, 3.2], trim, { lid: 0x57504c }),
    ...crossed(plate([-7.5, 3.4], [-7.5, 5], [-11.1, 4.1], 0.14, trim)),
    ...crossed(plate([-6.8, 2.9], [-7.8, 5.12], [-10.7, 4.36], 0.24, SNOW)),
    ...legs(
      [-7.1, -4.4, -0.2, 3].map((z) => [-10.7, z]),
      [0.6, 4.2],
      0.18,
      trim,
    ),
    ...rail([-10.7, 0.6, -4.4], [-10.7, 0.6, 3], 1, trim, { every: 0.8 }),
    ...rail([-10.7, 0.6, 3], [-7.8, 0.6, 3], 1, trim, { every: 0.8 }),
    ...stairs([-11.4, 0, -5.8], [-10.7, 0.6, -5.8], 2, trim),
    ...door(left(-7.7), -3, 0.6, { frame: trim, leaf: 0x2c2726, wide: 1.2, high: 2.3 }),
    ...crossed(plate([-3, 1], [6, 3.6], [7.9, 2.9], 0.14, trim)),
    ...legs(
      [
        [7.7, -2.8],
        [7.7, 0.8],
      ],
      [0, 2.95],
      0.14,
      trim,
    ),
    ...windows(
      [
        [left(-7.7), -0.4, 2.3, [0.8, 1.4]],
        [left(-7.7), 2, 2.3, [0.8, 1.4], 1],
        [left(-7.7), -5.9, 2.3, [0.8, 1.4], 1],
        [front(6.6), -1.7, 2.1, [0.8, 1.4]],
        [front(1.6), 1, 2.1, [0.8, 1.4]],
        [rear(-7), -2, 2.1, [0.8, 1.4]],
        [rear(-5.2), 4.2, 2.1, [0.8, 1.4], 1],
      ],
      trim,
    ),
    ...tube([0.2, 1, -6.4], [3.3, 1, -6.4], 0.72, 0.72, 8, 0x8b8e8c),
    ...[0.9, 2.6].flatMap((x) => block([x - 0.12, x + 0.12], [0, 0.6], [-6.9, -5.9], trim)),
  ];
}
/** A tall barn with a steep roof and gaps between its boards. */
export function slatBarn({ paint = 0x7a7069 } = {}) {
  const trim = mix(paint, 0, 0.25);
  const [x, z] = [
    [-8, 6.6],
    [-9, 6.2],
  ];
  const ramp = (a, b) => block(a, [0, 0.9], b, mix(paint, 0xffffff, 0.1));
  return [
    ...wing({ x, z, y: [0, 5.1, 12.3], paint, over: 0.6, deep: 0.34, base: 1 }),
    ...[front(z[1]), rear(z[0])].flatMap((face, i) => [
      ...slats('z', face.at, [-7.6, 6.2], [1.2, 4.9], 12, i + 1),
      ...onWall(face, x, [4.9, 5.1], 0.1, trim),
      ...[-2.7, 2.1].flatMap((u) => onWall(face, [u - 0.12, u + 0.12], [0, 5.1], 0.1, trim)),
    ]),
    ...[left(x[0]), right(x[1])].flatMap((face, i) => [
      ...slats('x', face.at, [-8.6, 5.8], [1.2, 4.9], 10, i + 4),
      ...slats('x', face.at, [-3.8, 1.2], [5.4, 7.8], 6, i + 7),
      ...onWall(face, z, [5, 5.25], 0.1, trim),
      ...onWall(face, [-4.7, 1.8], [7.9, 8.1], 0.1, trim),
      ...[-4.7, 1.8].flatMap((u) => onWall(face, [u - 0.12, u + 0.12], [0, 8], 0.1, trim)),
      ...pane(face, -1.4, 9.8, [1.1, 1.4], { frame: trim, glass: 0x2b2f31 }),
    ]),
    ...onWall(right(x[1]), [-2.7, 0], [0.9, 3.9], 0.07, 0x2c2826),
    ...onWall(front(z[1]), [-7.1, -4.6], [0.9, 3.9], 0.07, 0x2c2826),
    ...ramp([6.6, 8.6], [-2.8, 0.1]),
    ...ramp([-7.2, -4.5], [6.2, 8.2]),
    ...[-6.2, -1.1, 4.4].flatMap((u) =>
      pane(rear(z[0]), u, 4, [1.3, 1], { frame: trim, glass: 0x4f6c7a }),
    ),
    ...pane(front(z[1]), -0.6, 4, [1.3, 1], { frame: trim, glass: 0x4f6c7a }),
    ...Array.from({ length: 6 }, (_, i) =>
      beam([5 + i * 0.4, 0.2, 7.3], [6 + i * 0.35, 0.35, 9.6], 0.12, trim, 0.2),
    ).flat(),
  ];
}
/** A small office with a hipped roof and wide windows. */
export function kiosk() {
  const paint = 0x514d42;
  const trim = 0x37332f;
  const [x, z] = [
    [-2.4, 4.1],
    [-6.7, 1.6],
  ];
  const wide = { frame: trim, glass: 0x8a9aa3, cross: false };
  return [
    ...block(x, [0, 3.6], z, paint),
    ...block([x[0] - 0.05, x[1] + 0.05], [0, 0.95], [z[0] - 0.05, z[1] + 0.05], 0x5e5951),
    ...between(
      [
        [x[0] - 0.35, 3.6, z[0] - 0.35],
        [x[1] + 0.35, 3.6, z[0] - 0.35],
        [x[1] + 0.35, 3.6, z[1] + 0.35],
        [x[0] - 0.35, 3.6, z[1] + 0.35],
      ],
      [
        [0.75, 5.3, -4.6],
        [0.95, 5.3, -4.6],
        [0.95, 5.3, -0.5],
        [0.75, 5.3, -0.5],
      ],
      { sides: 0x5f5a53 },
    ),
    ...[-0.75, 0.9, 2.5].flatMap((u) => pane(rear(z[0]), u, 2.1, [1.5, 1.7], wide)),
    ...onWall(rear(z[0]), [-0.3, 2], [3.15, 3.55], 0.12, 0x5c4640),
    ...[-3, -4.6].flatMap((u) => pane(right(x[1]), u, 2.1, [1.5, 1.7], wide)),
    ...onWall(right(x[1]), [-4.9, -2.7], [3.15, 3.55], 0.12, 0x5c4640),
    ...door(right(x[1]), 0, 0.1, { frame: trim, leaf: 0x77785a, wide: 1.3, high: 2.6 }),
    ...[-3.7, -5.1].flatMap((u) => pane(left(x[0]), u, 2.8, [1.4, 0.55], wide)),
  ];
}
/** A house of two floors that burnt down to the ragged boards of its upper one. */
export function highRuin({ paint = 0x64514b } = {}) {
  const trim = mix(paint, 0, 0.3);
  const [x, z] = [
    [-3.7, 3.8],
    [-4.4, 4.4],
  ];
  const gone = { frame: trim, glass: 0x23201f, cross: false };
  return [
    ...block(x, [0, 3.7], z, paint, { lid: 0x35302e }),
    ...block([-5.1, 5], [3.6, 3.78], [-5.6, 0.6], mix(paint, 0, 0.12)),
    ...drift({ x: [-5, 4.9], y: [3.7, 4.4], z: [-5.4, -3] }, 2),
    ...drift({ x: [-5, -2.6], y: [3.7, 4.3], z: [-4.6, 0.4] }, 3),
    ...moved(ruin({ x, z: [-4.4, 1], high: 2.6, floor: 0.1 }, paint, 3), [0, 3.7, 0]),
    ...moved(ruin({ x, z: [1, 4.4], high: 0.9, floor: 0.1 }, paint, 8), [0, 3.7, 0]),
    ...[-1.2, 1.2].flatMap((u) => pane(rear(-4.4), u, 5.6, [1.4, 1.3], gone)),
    ...[-1.8, 1.8].flatMap((u) => pane(rear(-4.4), u, 2.1, [1.5, 1.3], gone)),
    ...pane(front(4.4), -1.4, 2.1, [1.5, 1.3], gone),
    ...pane(left(-3.7), -1.8, 2.1, [1.5, 1.3], gone),
    ...door(left(-3.7), 1.2, 0.1, { frame: trim, leaf: mix(paint, 0, 0.12), wide: 1.3, high: 2.8 }),
    ...x.flatMap((a) => z.flatMap((b) => post(a, b, [0, b < 0 ? 6.4 : 4.9], 0.24, trim))),
  ];
}
/** The truck that went off the road with both its trailers. */
export function truckWithTrailers() {
  const violet = 0x41297a;
  const red = 0x7a4644;
  const dark = 0x2b2827;
  const wheels = (list, y, z = 1.35) =>
    list.flatMap((x) =>
      [-1, 1].flatMap((s) =>
        tube([x, y, s * (z - 0.35)], [x, y, s * z], 0.52, 0.52, 8, dark, { face: 0x6b6866 }),
      ),
    );
  const trailer = [
    ...block([-8.6, 8.6], [1.15, 4.7], [-1.75, 1.75], red, { lid: mix(red, 0xffffff, 0.08) }),
    ...steps(-8.6, 8.6, 1.45).flatMap(([a]) =>
      [-1, 1].flatMap((s) =>
        block([a, a + 0.12], [1.2, 4.65], [s * 1.75 - 0.05, s * 1.75 + 0.05], mix(red, 0, 0.18)),
      ),
    ),
    ...block([-8.4, 8.4], [0.85, 1.15], [-0.6, 0.6], dark),
    ...wheels([5.4, 6.7], 0.5, 1.6),
  ];
  const cab = [
    ...block([-1, 4], [0.7, 1], [-0.5, 0.5], dark),
    ...block([-1.4, 0.4], [0.9, 3], [-1.15, 1.15], violet),
    ...block([-1.45, -1.35], [1.9, 2.8], [-0.95, 0.95], 0x55626c),
    ...block([-3.2, -1.4], [0.8, 1.9], [-0.95, 0.95], violet, { lid: SNOW }),
    ...block([-3.3, -3.15], [0.7, 1.7], [-0.8, 0.8], 0x9a9896),
    ...block([-3.5, -3.3], [0.45, 0.75], [-1.15, 1.15], 0x9a9896),
    ...wheels([-2.5, 2, 3.2], 0.5),
    ...[-1, 1].flatMap((s) =>
      tube([0.6, 0.9, s * 1.1], [0.6, 3.4, s * 1.1], 0.09, 0.09, 6, 0x9a9896),
    ),
  ];
  return [
    ...moved(swung(leaning(cab, 'x', 0.15), 0.45), [-17.4, 0.2, 2.6]),
    ...moved(swung(leaning(trailer, 'z', 0.07), 0.13), [-6.9, 2.2, 0.3]),
    ...moved(swung(leaning(trailer, 'x', -0.14), -0.42), [11.9, 4, -0.1]).map(({ color, p }) => ({
      color,
      p,
    })),
  ];
}
/** A steel bridge on slanted legs over a gorge. */
export function gorgeBridge() {
  const rust = 0x5b3b2e;
  const X = [-39, -23, -12, 0, 12, 23, 39];
  return [
    ...block([-62.5, 62.5], [8.3, 9.2], [0, 9.2], rust, { lid: 0x9fb8c4 }),
    ...[-0.2, 9.4].flatMap((z) => [
      ...beam([X[0], 9.6, z], [X.at(-1), 9.6, z], 0.6, rust, 0.8),
      ...beam([X[1] - 12, 18.6, z], [X.at(-2) + 12, 18.6, z], 0.5, rust, 0.6),
      ...beam([X[1] - 12, 19.05, z], [X.at(-2) + 12, 19.05, z], 0.5, SNOW, 0.3),
      ...beam([-39, 9.6, z], [-35, 18.6, z], 0.45, rust),
      ...beam([39, 9.6, z], [35, 18.6, z], 0.45, rust),
      ...X.slice(1, -1).flatMap((x, i) => [
        ...beam([x, 9.6, z], [x, 18.6, z], 0.4, rust),
        ...beam(
          [x, i < 2 ? 18.6 : 9.6, z],
          [X[i + 2] - (i === 4 ? 4 : 0), i < 2 ? 9.6 : 18.6, z],
          0.32,
          rust,
        ),
      ]),
      ...beam([-35, 18.6, z], [-23, 9.6, z], 0.32, rust),
    ]),
    ...[-35, -23, -12, 0, 12, 23, 35].flatMap((x) =>
      beam([x, 18.6, -0.2], [x, 18.6, 9.4], 0.35, rust),
    ),
    ...[-1, 1].flatMap((s) => [
      ...[0.6, 4.6, 8.6].flatMap((z) => beam([s * 23.5, 8.3, z], [s * 38, -21, z], 1.4, rust, 0.9)),
      ...beam([s * 29, -3, 0.3], [s * 29, -3, 9], 0.8, rust, 1.6),
    ]),
  ];
}
/** The line of far mountains as one sheet with a jagged edge. */
export const ridgeLine = (room, color = 0x1d3040, seed = 3) => {
  const next = chance(seed);
  const isX = size(room.x) > size(room.z);
  const span = isX ? room.x : room.z;
  const across = isX ? room.z : room.x;
  const count = 14;
  const top = Array.from({ length: count + 1 }, (_, i) => {
    const part = i / count;
    const high =
      Math.sin(Math.PI * Math.min(1, part * 1.05 + 0.08)) * 0.75 + (i % 2 ? 0.05 : 0.25) * next();
    return [
      span[0] + size(span) * part,
      room.y[0] + size(room.y) * Math.max(0.12, Math.min(1, high)),
    ];
  });
  const at = mid(across);
  return top.slice(1).flatMap(([u, y], i) =>
    wall(
      isX ? 'z' : 'x',
      [at - 0.5, at + 0.5],
      [
        [top[i][0], room.y[0]],
        [u, room.y[0]],
        [u, y],
        [top[i][0], top[i][1]],
      ],
      mix(color, 0xffffff, i % 2 ? 0.05 : 0),
    ),
  );
};
/** The fallen frame of a swing: it lies on its side with its bar at +x. */
export const fallenSwing = ({ x, y, z }, color = 0x4f7f90) => {
  const tips = z.map((b, i) => [
    x[1] - 0.1 - (i ? 0.25 : 0),
    mid(y) + (i ? 0.15 : 0),
    b + (i ? -0.08 : 0.08),
  ]);
  return [
    ...tips.flatMap((p) => [
      ...beam([x[0], y[0] + 0.05, p[2]], p, 0.09, color),
      ...beam([x[0], y[1] - 0.05, p[2]], p, 0.09, color),
      ...beam([x[0] + 1.3, mid(y) - 0.45, p[2]], [x[0] + 1.3, mid(y) + 0.45, p[2]], 0.07, color),
    ]),
    ...beam(tips[0], tips[1], 0.09, color),
  ];
};
/** A tank on a high stand that fell on its back: the tank is at -z. */
export function fallenFuelTank() {
  const red = 0x5d4441;
  return [
    ...tube([0, -1, -3.1], [0, 1.1, -3.1], 0.65, 0.65, 9, 0x7f9189),
    ...block([-0.5, 0.5], [-0.9, 1], [-3.85, -3.6], SNOW),
    ...[-0.85, 0.9].flatMap((y) => [
      ...[-1, 1].flatMap((s) => [
        ...beam([s * 0.95, y, 0], [s * 0.6, y, -2.75], 0.14, red),
        ...block([s * 0.95 - 0.2, s * 0.95 + 0.2], [y - 0.12, y + 0.12], [-0.1, 0], red),
      ]),
      ...beam([-0.9, y, -0.45], [0.9, y, -0.45], 0.12, red),
      ...beam([-0.65, y, -2.35], [0.65, y, -2.35], 0.16, red),
    ]),
    ...[-1, 1].flatMap((s) => [
      ...beam([s * 0.9, -0.85, -0.45], [s * 0.9, 0.9, -0.45], 0.12, red),
      ...beam([s * 0.65, -0.85, -2.35], [s * 0.65, 0.9, -2.35], 0.16, red),
      ...beam([s * 0.88, 0.85, -0.6], [s * 0.66, 0.5, -2.3], 0.08, red),
    ]),
  ];
}
/** A board between two posts, across the wider side of its room. */
export const boardSign = (
  { x, y, z },
  color,
  { low = 0.42, posts = 0x5f5750, snow = true } = {},
) => {
  const isX = size(x) > size(z);
  const [u, v] = isX ? [x, z] : [z, x];
  const put = (a, b, c, tone) => (isX ? block(a, b, c, tone) : block(c, b, a, tone));
  const from = y[0] + size(y) * low;
  const inset = size(u) * 0.16;
  return [
    ...[u[0] + inset, u[1] - inset].flatMap((a) =>
      put([a - 0.07, a + 0.07], [y[0], y[1] - 0.05], [mid(v) - 0.07, mid(v) + 0.02], posts),
    ),
    ...put(u, [from, y[1] - 0.08], [mid(v), mid(v) + 0.08], color),
    ...(snow
      ? put([u[0] + 0.1, u[1] - 0.3], [y[1] - 0.08, y[1]], [mid(v) - 0.04, mid(v) + 0.1], SNOW)
      : []),
  ];
};
/** A round bale of hay on its side along x or z. */
export const roundBale = ({ x, y, z }, color = 0xa3742f) => {
  const isX = size(x) >= size(z);
  const [from, to] = isX
    ? [
        [x[0], mid(y), mid(z)],
        [x[1], mid(y), mid(z)],
      ]
    : [
        [mid(x), mid(y), z[0]],
        [mid(x), mid(y), z[1]],
      ];
  const r = size(y) / 2;
  return [
    ...tube(from, to, r, r, 9, color, { face: mix(color, 0, 0.12) }),
    ...tube(
      along(from, to, -0.005),
      along(from, to, 1.005),
      r * 0.5,
      r * 0.5,
      8,
      mix(color, 0, 0.25),
      { face: mix(color, 0, 0.22) },
    ),
  ];
};
