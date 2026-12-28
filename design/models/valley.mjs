import {
  along,
  beam,
  between,
  block,
  chance,
  COLORS,
  door,
  mid,
  mix,
  onWall,
  pane,
  plate,
  rail,
  ring,
  size,
  stairs,
  steps,
  tip,
  tube,
  wall,
} from './kit.mjs';
import { drift } from './rocks.mjs';
import { front, left, rear, right } from './houses.mjs';
import { crossed, post, ruin } from './buildings.mjs';
import { wing } from './town.mjs';

// Pleasant Valley: the farmstead, the barns, the hall and the church, and the airliner that crashed there. Drawn by hand.

const SNOW = COLORS.snowBlue;
const legs = (list, y, thick, color) => list.flatMap(([x, z]) => post(x, z, y, thick, color));
const loopOf = (x, z, y) => [
  [x[0], y, z[0]],
  [x[1], y, z[0]],
  [x[1], y, z[1]],
  [x[0], y, z[1]],
];
const grown = ([a, b], by) => [a - by, b + by];
/** A roof that slopes on all four sides to a ridge, with a coat of snow on its upper part. */
export function hip(x, z, [eaves, top], color, { over = 0.6, snow = true } = {}) {
  const half = Math.min(size(x), size(z)) / 2;
  const isX = size(x) > size(z);
  const rx = isX ? [x[0] + half, x[1] - half] : grown([mid(x), mid(x)], 0.05);
  const rz = isX ? grown([mid(z), mid(z)], 0.05) : [z[0] + half, z[1] - half];
  const low = loopOf(grown(x, over), grown(z, over), eaves);
  const high = loopOf(rx, rz, top);
  const at = (t, up) =>
    low.map((p, i) => along(p, high[i], t).map((v, k) => (k === 1 ? v + up : v)));
  return [
    ...between(at(0, -0.15), low, { sides: color }),
    ...between(low, high, { sides: color }),
    ...(snow ? between(at(0.16, 0.05), at(0.2, 0.3), { sides: SNOW }) : []),
    ...(snow
      ? between(
          at(0.2, 0.3),
          high.map(([a, y, b]) => [a, y + 0.32, b]),
          { sides: SNOW },
        )
      : []),
  ];
}
/** The farmstead: two floors, hipped roofs across each other, a veranda, porches and a bay window. */
export function farmstead({ paint = 0x574b42 } = {}) {
  const roof = 0x3b2e29;
  const trim = 0x6a5c51;
  const glass = { frame: trim, glass: 0x5b7c91 };
  const green = 0x1f5547;
  const lean = (x, z, isGlass) => {
    const out = z[1] > 0 ? z[1] : z[0];
    const wallAt = z[1] > 0 ? z[0] : z[1];
    return [
      ...plate(x, [wallAt, 6], [out + Math.sign(out) * 0.4, 4.6], 0.14, roof),
      ...plate([x[0] + 0.4, x[1] - 0.5], [wallAt, 6.16], [out, 4.95], 0.26, SNOW),
      ...block(x, [0, 1], z, mix(paint, 0, 0.15)),
      ...steps(x[0] + 0.1, x[1] - 0.1, 2.8).flatMap(([a]) =>
        post(a, out - Math.sign(out) * 0.15, [1, 4.7], 0.18, trim),
      ),
      ...(isGlass
        ? [
            ...block(x, [1, 2.2], [out - 0.2, out], paint),
            ...block([x[0] + 0.1, x[1] - 0.1], [2.2, 4.4], [out - 0.15, out - 0.05], 0x5b7c91),
          ]
        : rail([x[0], 1, out - 0.1], [x[1], 1, out - 0.1], 0.9, trim)),
    ];
  };
  return [
    ...block([-11, -1.5], [0, 9], [-5.4, 3.7], paint),
    ...block([-2.2, 6.3], [0, 9], [-9.9, 8.2], paint),
    ...block([-11.05, 6.35], [0, 1], [-5.45, 3.75], mix(paint, 0, 0.2)),
    ...hip([-11, 3], [-5.4, 3.7], [9.1, 12.9], roof),
    ...hip([-2.2, 6.3], [-9.9, 8.2], [9.1, 12.6], roof),
    ...lean([-10.8, -2.2], [3.7, 5.9], false),
    ...lean([-10.8, -2.2], [-7.8, -5.4], true),
    ...block([6.3, 9.3], [0, 1], [-7.9, 8], mix(paint, 0, 0.15)),
    ...crossed(plate([-8, 8.1], [6.3, 6], [9.8, 4.6], 0.14, roof)),
    ...crossed(plate([-6.6, 7.4], [6.3, 6.16], [9.4, 4.95], 0.26, SNOW)),
    ...legs(
      [-7.6, -4.4, -1.3, 1.6, 4.7, 7.7].map((z) => [9.1, z]),
      [1, 4.8],
      0.2,
      trim,
    ),
    ...rail([9.1, 1, -7.6], [9.1, 1, -1.3], 0.9, trim),
    ...rail([9.1, 1, 1.6], [9.1, 1, 7.7], 0.9, trim),
    ...stairs([11, 0, 0.1], [9.3, 1, 0.1], 2.4, 0x7b7672),
    ...stairs([-3.7, 0, 7.6], [-3.7, 1, 5.9], 2, 0x7b7672),
    ...stairs([-6.4, 0, -9.4], [-6.4, 1, -7.8], 2.8, 0x7b7672),
    ...door(front(3.7), -3.5, 1, { frame: trim, leaf: green, high: 2.4, wide: 1.1 }),
    ...door(right(6.3), 0.1, 1, { frame: trim, leaf: green, high: 2.5, wide: 1.2 }),
    ...[-9.4, -6.4].flatMap((u) => pane(front(3.7), u, 2.7, [1, 1.8], glass)),
    ...[-9.2, -3.8].flatMap((u) => pane(front(3.7), u, 6.9, [1, 1.7], glass)),
    ...[-0.2].flatMap((u) => [
      ...pane(front(8.2), u, 6.9, [1, 1.9], glass),
      ...pane(front(8.2), u, 2.7, [1, 1.8], glass),
    ]),
    ...block([2, 5], [0, 4.6], [8.2, 9.2], paint),
    ...[2.7, 3.5, 4.3].flatMap((u) => pane(front(9.2), u, 2.7, [0.7, 1.9], glass)),
    ...hip([2, 5], [7.4, 9.2], [4.6, 5.6], roof, { over: 0.35 }),
    ...[-3.6, 3.6].flatMap((u) => [
      ...pane(right(6.3), u, 6.8, [1.9, 2], glass),
      ...pane(right(6.3), u * 1.35, 2.8, [1.9, 2], glass),
    ]),
    ...pane(right(6.3), -0.6, 6.8, [1.9, 2], glass),
    ...[-0.2].flatMap((u) => pane(rear(-9.9), u, 6.8, [1, 1.9], glass)),
    ...pane(rear(-9.9), 4.4, 2.7, [1, 1.9], glass),
    ...[-4, -9.2].flatMap((u) => pane(rear(-5.4), u, 6.8, [1, 1.7], glass)),
    ...door(rear(-7.8), -6.4, 1, { frame: trim, leaf: 0x7b7268, high: 2.4 }),
    ...pane(left(-11), -1.2, 2.8, [1.9, 2], glass),
    ...block([-7.2, -6.4], [11.5, 13.6], [-1.6, -0.8], 0x4d4440, { lid: SNOW }),
  ];
}
/** The red barn with its bent roof, a lean-to on posts and a low side building. */
export function redBarn({ paint = 0x8a3f3c } = {}) {
  const roof = 0x352926;
  const trim = 0x77716c;
  const [x, z] = [
    [-7.9, 3.8],
    [-5.2, 6.5],
  ];
  const c = mid(x);
  const line = [
    [-6.3, 4.8],
    [-4.3, 8.4],
    [0, 10.4],
    [4.3, 8.4],
    [6.3, 4.8],
  ].map(([a, y]) => [c + a, y]);
  const gable = [
    [x[0], 0],
    [x[1], 0],
    [x[1], 5],
    [c + 4.1, 8.2],
    [c, 10.2],
    [c - 4.1, 8.2],
    [x[0], 5],
  ];
  const bigDoor = (face) => [
    ...onWall(face, [-4.4, 0.4], [0, 4.1], 0.08, 0x5d5552),
    ...[-4.4, -2].flatMap((u) => {
      const at = face.at + face.way * 0.14;
      return [
        ...beam([u, 0.1, at], [u + 2.4, 4, at], 0.12, trim, 0.22),
        ...beam([u + 2.4, 0.1, at], [u, 4, at], 0.12, trim, 0.22),
        ...beam([u, 0, at], [u, 4.1, at], 0.12, trim, 0.2),
        ...beam([u + 2.4, 0, at], [u + 2.4, 4.1, at], 0.12, trim, 0.2),
      ];
    }),
  ];
  return [
    ...wall('z', z, gable, paint),
    ...block([x[0] - 0.05, x[1] + 0.05], [0, 0.6], grown(z, 0.05), trim),
    ...line.slice(1).flatMap((q, i) => {
      const p = line[i];
      const up = i === 1 || i === 2;
      return crossed([
        ...plate(grown(z, 0.45), p, q, 0.16, roof),
        ...plate(
          up ? [z[0] + 0.1, z[1] - 0.1] : [z[0] + 1.4 + i, z[0] + 5 + i],
          up ? [p[0], p[1] + 0.16] : [p[0] + (q[0] - p[0]) * 0.1, p[1] + (q[1] - p[1]) * 0.1 + 0.2],
          up ? [q[0], q[1] + 0.16] : [q[0] - (q[0] - p[0]) * 0.3, q[1] - (q[1] - p[1]) * 0.3 + 0.2],
          0.28,
          SNOW,
        ),
      ]);
    }),
    ...[front(z[1]), rear(z[0])].flatMap((face) => [
      ...bigDoor(face),
      ...onWall(face, x, [5, 5.2], 0.1, trim),
      ...[
        [c, 9.2],
        [c - 2.8, 7.1],
        [c + 2.8, 7.1],
      ].flatMap(([u, y]) => pane(face, u, y, [0.8, 0.8], { frame: 0x9a948f, cross: false })),
    ]),
    ...crossed(plate(z, [x[0], 4.5], [-10.9, 3], 0.14, roof)),
    ...crossed(plate([z[0] + 0.8, z[1] - 1.2], [x[0] - 0.1, 4.66], [-10.6, 3.3], 0.24, SNOW)),
    ...[-5, -1.4, 2.6, 6.3].flatMap((b) => post(-10.6, b, [0, 3.1], 0.18, trim)),
    ...block([x[1], 10], [0, 3], z, paint),
    ...block([x[1], 10.05], [0, 0.6], grown(z, 0.04), trim),
    ...crossed(plate(grown(z, 0.1), [x[1], 4.3], [10.3, 3], 0.14, roof)),
    ...crossed(plate([z[0] + 1, z[1] - 1.6], [x[1] + 0.2, 4.44], [9.8, 3.2], 0.24, SNOW)),
    ...[-2.6, 1, 4.6].flatMap((b) =>
      pane(right(10), b, 1.6, [0.8, 0.8], { frame: 0x9a948f, cross: false }),
    ),
    ...door(rear(z[0]), 5, 0, { frame: trim, leaf: 0x5d5552 }),
    ...pane(rear(z[0]), 6.9, 1.7, [0.7, 0.7], { frame: 0x9a948f, cross: false }),
    ...door(left(x[0]), -3.2, 0, { frame: trim, leaf: 0x5d5552 }),
  ];
}
/** The community hall: a long roof of blue-green sheets, a high chimney and a covered entrance. */
export function communityHall() {
  const paint = 0x73675c;
  const low = 0x5a473d;
  const teal = 0x2f6a76;
  const trim = 0x2f4350;
  const snow = [
    [1, 0, 0.55, 0.05, 0.95],
    [1, 0.62, 1, 0, 0.8],
    [0, 0, 0.3, 0, 0.9],
    [0, 0.42, 0.95, 0.12, 0.85],
  ];
  return [
    ...wing({
      x: [-8.7, 8.2],
      z: [-4.5, 4.7],
      y: [0, 5.2, 8.7],
      paint,
      trim: low,
      over: 0.6,
      deep: 0.24,
      snow,
      base: 1.3,
    }).map(({ color, p }) => ({
      color: p.every(([, y]) => y > 4.7) && color === mix(paint, 0, 0.3) ? teal : color,
      p,
    })),
    ...[left(-8.7), right(8.2)].flatMap((face) =>
      wall(
        'x',
        [face.at - 0.04, face.at + 0.04],
        [
          [-4.4, 5.2],
          [4.6, 5.2],
          [0.1, 8.5],
        ],
        0x5d3c35,
      ),
    ),
    ...block([-6, 1.4], [0, 5], [-7, -4.5], paint),
    ...block([-6.05, 1.45], [0, 1.3], [-7.05, -4.5], low),
    ...plate([-6.3, 1.7], [-3.6, 6.2], [-7.4, 5.2], 0.14, teal),
    ...plate([-6.2, 1.6], [-3.6, 6.34], [-7.3, 5.36], 0.24, SNOW),
    ...between(loopOf([-1.9, -0.6], [4.7, 5.6], 0), loopOf([-1.65, -0.85], [4.8, 5.4], 9.6), {
      sides: 0x4f3a34,
      lid: SNOW,
    }),
    ...block([8.2, 10], [0, 1.1], [-1.4, 1.7], 0x55667a, { lid: SNOW }),
    ...stairs([11.2, 0, 0.1], [10, 1.1, 0.1], 2.8, 0x55667a),
    ...block([8.2, 9.8], [4.2, 4.4], [-1.6, 1.8], trim, { lid: SNOW }),
    ...drift({ x: [8.1, 9.8], y: [4.3, 5.1], z: [-1.5, 1.7] }, 3),
    ...onWall(right(8.2), [-1, 1.2], [1.1, 4], 0.08, trim),
    ...[-0.45, 0.65].flatMap((u) => pane(right(8.2), u, 3, [0.8, 1.2], { frame: trim })),
    ...[-2.6, 3.1].flatMap((u) => pane(right(8.2), u, 3, [0.9, 1.4], { frame: low })),
    ...[-3.2, 1, 4].flatMap((u) => pane(front(4.7), u, 2.8, [1.6, 1.3], { frame: low })),
    ...pane(rear(-7), 0.4, 2.7, [0.8, 1.3], { frame: low }),
    ...pane(rear(-7), -2.4, 2.7, [0.8, 1.3], { frame: low }),
    ...door(left(-6), -5.7, 1.2, { frame: trim, leaf: trim, high: 2.6 }),
    ...block([-8.4, -6], [0, 1.2], [-6.9, -5], low, { lid: SNOW }),
    ...rail([-8.4, 1.2, -6.9], [-6, 1.2, -6.9], 1, low),
  ];
}
const lancet = ({ axis, at, way }, u, y, wide, high, frame) => {
  const shape = (w, h, up) => [
    [u - w / 2, y + up],
    [u + w / 2, y + up],
    [u + w / 2, y + up + h * 0.78],
    [u, y + up + h],
    [u - w / 2, y + up + h * 0.78],
  ];
  const depth = (out) => (way > 0 ? [at - 0.02, at + out] : [at - out, at + 0.02]);
  return [
    ...wall(axis, depth(0.07), shape(wide, high, 0), frame),
    ...wall(axis, depth(0.11), shape(wide - 0.24, high - 0.3, 0.12), 0x57717f),
  ];
};
/** The church of the valley: a short nave with a steep roof, a porch and an open bell turret. */
export function valleyChurch({ paint = 0x543f37 } = {}) {
  const trim = 0x81766e;
  const c = 0.3;
  return [
    ...wing({
      x: [-4, 4.5],
      z: [c - 3.6, c + 3.6],
      y: [0, 6.4, 11.4],
      paint,
      over: 0.7,
      deep: 0.28,
      base: 1.4,
    }),
    ...wing({
      x: [-5.6, -3.9],
      z: [c - 1.7, c + 1.7],
      y: [0, 4.3, 6.2],
      paint,
      over: 0.35,
      deep: 0.24,
      base: 1.4,
    }),
    ...block([-2.3, -0.8], [10.3, 11.7], [c - 0.75, c + 0.75], trim),
    ...legs(
      [-2.15, -0.95].flatMap((x) => [c - 0.6, c + 0.6].map((z) => [x, z])),
      [11.6, 13.2],
      0.18,
      trim,
    ),
    ...block([-2.5, -0.6], [13.1, 13.4], [c - 0.95, c + 0.95], 0x3c2f2b),
    ...tip(ring(4, 13.4, 1.55, 0.5, [-1.55, c]), [-1.55, 15.3, c], SNOW, 0x3c2f2b),
    ...[front(c + 3.6), rear(c - 3.6)].flatMap((face) =>
      [-1.9, 0.2, 2.4].flatMap((u) => lancet(face, u, 2.4, 0.9, 3.4, trim)),
    ),
    ...lancet(right(4.5), c, 4.2, 1.7, 4, trim),
    ...[-1.5, 1.5].flatMap((u) => lancet(right(4.5), c + u, 3.7, 0.6, 2.6, trim)),
    ...lancet(left(-4), c, 7.2, 1.5, 2.8, trim),
    ...door(left(-5.6), c, 1.4, { frame: trim, leaf: 0x7b6e66, wide: 1.5, high: 2.7 }),
    ...block([-6.9, -5.6], [0.8, 1.4], [c - 1.4, c + 1.4], 0x5a4f49, { lid: SNOW }),
    ...stairs([-8.3, 0.4, c], [-6.9, 1.4, c], 2.4, 0x5a4f49),
    ...[-1.3, 1.3].flatMap((s) => [
      ...rail([-6.9, 1.4, c + s], [-5.7, 1.4, c + s], 1.1, 0x33292a),
      ...rail([-8.3, 0.4, c + s], [-6.9, 1.4, c + s], 1.1, 0x33292a),
    ]),
  ];
}
/** A small barn with a loft, a gate and a lean-to at its back. */
export function loftBarn({ paint = 0x523a34 } = {}) {
  const trim = 0x5f574d;
  const straw = 0x7b7657;
  const z = [-4.6, 3.9];
  return [
    ...wing({
      x: [-4, 4.7],
      z,
      y: [0.2, 4.7, 8.2],
      paint,
      trim,
      over: 0.6,
      deep: 0.3,
      base: 0,
    }).map(({ color, p }) => ({
      color: color === mix(paint, 0, 0.3) ? straw : color,
      p,
    })),
    ...block([-4.05, 4.75], [3.9, 4.4], [z[0] - 0.05, z[1] + 0.05], trim),
    ...crossed(plate([-3.4, 4], [-4, 4.7], [-6.9, 2.9], 0.14, straw)),
    ...crossed(plate([-3.2, 3.2], [-4, 4.84], [-6.7, 3.15], 0.26, SNOW)),
    ...legs(
      [
        [-6.3, -2.8],
        [-6.3, 3.4],
      ],
      [0, 3.1],
      0.36,
      trim,
    ),
    ...[front(z[1]), rear(z[0])].flatMap((face) =>
      [-1.4, 2].flatMap((u) => pane(face, u, 2.1, [0.8, 1.4], { frame: trim })),
    ),
    ...pane(left(-4), -0.4, 6.6, [1.1, 1.7], { frame: trim }),
    ...pane(right(4.7), -0.4, 6.7, [1, 1.4], { frame: trim, glass: 0x1d1a19 }),
    ...onWall(right(4.7), [-2.2, 1.6], [0.2, 3.4], 0.08, mix(paint, 0, 0.2)),
    ...onWall(right(4.7), [-2.2, 1.6], [2.9, 3.4], 0.12, straw),
    ...beam([4.86, 0.3, -2.2], [4.86, 2.9, -0.3], 0.1, trim, 0.2),
    ...beam([4.86, 0.3, 1.6], [4.86, 2.9, -0.3], 0.1, trim, 0.2),
    ...onWall(right(4.7), [-4.1, -2.7], [0.3, 2.8], 0.14, 0xa04a24),
    ...rail([4.8, 0.2, -4.4], [6.1, 0.2, -4.4], 1.2, trim),
  ];
}
/** The shop of Thompson's Crossing: a hipped roof, windows to the street and a low store room behind. */
export function crossroadsShop() {
  const paint = 0x625c46;
  const trim = 0x4f463f;
  const wide = { frame: trim, glass: 0x55788c, cross: false };
  return [
    ...block([-4.6, 3], [0, 3.3], [-2.5, 3], paint),
    ...block([-4.65, 3.05], [0, 0.5], [-2.55, 3.05], 0x5d564e),
    ...hip([-4.6, 3], [-2.5, 3], [3.3, 4.7], 0x665a51, { over: 0.3 }),
    ...block([3, 5.7], [0, 3], [-0.7, 2.3], paint),
    ...block([2.9, 5.9], [2.9, 3.05], [-0.9, 2.5], trim),
    ...drift({ x: [3, 5.9], y: [3, 3.4], z: [-0.8, 2.4] }, 3),
    ...[-1.7, -0.55, 0.65].flatMap((u) => pane(left(-4.6), u, 1.6, [0.85, 1.6], wide)),
    ...onWall(left(-4.6), [-0.8, 1], [2.7, 3.1], 0.12, 0x80735f),
    ...door(left(-4.6), 1.9, 0, { frame: trim, leaf: 0x3c2f2a, wide: 0.95, high: 2.2 }),
    ...[-3.1, -1.8, 0.4, 1.6].flatMap((u) => pane(front(3), u, 2.6, [1, 0.35], wide)),
    ...[0.2, 1.4].flatMap((u) => pane(rear(-2.5), u, 2.6, [1, 0.35], wide)),
    ...door(rear(-0.7), 4.2, 0.2, { frame: trim, leaf: 0x3c2f2a }),
    ...pane(right(5.7), 0.8, 2.3, [1.2, 0.45], wide),
    ...tube([0, 0.95, 3.6], [2.7, 0.95, 3.6], 0.45, 0.45, 8, 0x8b9094),
    ...[0.5, 2.2].flatMap((x) => block([x - 0.1, x + 0.1], [0, 0.6], [3.3, 3.9], trim)),
    ...block([-2.2, 0.1], [0, 1.4], [-3.4, -2.6], 0x47525d, { lid: SNOW }),
  ];
}
/** A shelter in a park: a gable roof on thick posts over a slab. */
export function postShelter({ paint = 0x7e5b3e } = {}) {
  const roof = 0x62606a;
  const xs = [-1.2, 1.3, 4.1];
  const zs = [-1.9, 2.5];
  const c = mid(zs);
  return [
    ...block([-1.7, 4.5], [0, 0.18], [-2.2, 2.9], 0x4b4644),
    ...plate([-4.1, -1.7], [-0.3, 0], [1.2, 0.08], 0.05, 0x4b4644),
    ...legs(
      xs.flatMap((x) => zs.map((z) => [x, z])),
      [0.18, 3.3],
      0.5,
      paint,
    ),
    ...zs.flatMap((z) => beam([-1.7, 3.3, z], [4.7, 3.3, z], 0.3, paint)),
    ...[xs[0], xs[2]].flatMap((x) => [
      ...beam([x, 3.3, zs[0] - 0.3], [x, 3.3, zs[1] + 0.3], 0.3, paint),
      ...post(x, c, [3.3, 5], 0.26, paint),
      ...zs.flatMap((z) => beam([x, 3.4, z + Math.sign(z - c) * 0.4], [x, 5.1, c], 0.24, paint)),
      ...zs.flatMap((z) => beam([x, 2.4, z], [x, 3.2, z - Math.sign(z - c) * 0.9], 0.18, paint)),
    ]),
    ...zs.flatMap((z) => {
      const s = Math.sign(z - c);
      return [
        ...plate([-2.5, 4.9], [c, 5.25], [z + s * 0.7, 3.4], 0.14, roof),
        ...plate([-2.4, 4.4], [c, 5.4], [z + s * 0.3, 3.85], 0.28, SNOW),
      ];
    }),
    ...tube([0.7, 0.35, 0.3], [1.7, 0.35, 0.3], 0.18, 0.18, 7, 0x33487a),
  ];
}
/** The burnt house with a stone chimney. */
export function chimneyRuin({ paint = 0x463a3e } = {}) {
  const trim = mix(paint, 0, 0.3);
  const glass = { frame: trim, glass: 0x55717f };
  const next = chance(4);
  return [
    ...ruin({ x: [-6, 2.5], z: [-3.9, 5.1], high: 4, floor: 0.6 }, paint, 4),
    ...ruin({ x: [1, 5.3], z: [-5.2, -0.4], high: 4, floor: 0.6 }, paint, 7),
    ...between(loopOf([-6.5, -5.3], [1, 3.6], 0), loopOf([-6.5, -5.4], [1, 3.6], 2.4), {
      sides: 0x322c2b,
    }),
    ...between(loopOf([-6.5, -5.4], [1, 3.6], 2.4), loopOf([-6.4, -5.5], [1.8, 3], 4.6), {
      sides: 0x322c2b,
    }),
    ...block([-6.4, -5.5], [4.6, 7.4], [1.8, 3], 0x322c2b, { lid: SNOW }),
    ...drift({ x: [-5.4, 2], y: [0.5, 1.9], z: [-3.3, 4.5] }, 2),
    ...Array.from({ length: 12 }, () => {
      const [a, b, t] = [-5 + next() * 7, -3 + next() * 7, next() * 3];
      return beam(
        [a, 1.4, b],
        [a + Math.cos(t) * 2.2, 2.4 + next() * 1.6, b + Math.sin(t) * 2.2],
        0.2,
        next() < 0.5 ? 0x6a5d50 : paint,
      );
    }).flat(),
    ...[-3.2, -1.4, -0.1].flatMap((u) => pane(front(5.1), u, 2.6, [0.9, 1.3], glass)),
    ...pane(right(5.3), -3, 3, [2.6, 0.6], glass),
    ...door(right(2.5), 3.9, 0.9, { frame: trim, leaf: 0x245347, high: 2.5 }),
    ...pane(right(2.5), 1.9, 2.6, [1, 1.4], glass),
    ...block([2.6, 4.7], [0, 2], [-0.4, 1.5], paint, { lid: 0x2f5b86 }),
    ...door(rear(-5.2), 2, 0.9, { frame: trim, leaf: 0x245347, high: 2.5 }),
    ...[-0.2, -4.7].flatMap((u) => pane(rear(-3.9), u, 2.6, [0.9, 1.3], glass)),
    ...beam([-5.4, 4.2, 5], [-8, 0.8, 6], 0.34, 0x6a5d50),
  ];
}
/** The bare walls of a small burnt cabin inside the posts of its porch. */
export function smallRuin({ paint = 0x4f4b48 } = {}) {
  return [
    ...block([-2.5, 4.7], [0, 0.2], [-2.6, 2.8], mix(paint, 0, 0.1)),
    ...ruin({ x: [-2.1, 3], z: [-2.1, 1.4], high: 2.9, floor: 0.25 }, paint, 6),
    ...legs(
      [
        [-2.2, 2.6],
        [1, 2.6],
        [4.5, 2.6],
        [4.5, -2.4],
      ],
      [0.2, 3.2],
      0.18,
      paint,
    ),
    ...[2.8, 1.1].flatMap((y) => [
      ...beam([-2.2, y, 2.6], [4.5, y, 2.6], 0.14, paint),
      ...beam([4.5, y, 2.6], [4.5, y, -2.4], 0.14, paint),
    ]),
    ...door(front(1.4), 0, 0.2, { frame: mix(paint, 0, 0.3), leaf: 0x6b645c }),
    ...pane(front(1.4), 1.9, 1.8, [0.9, 0.9], {}),
    ...pane(rear(-2.1), -1, 1.8, [0.8, 0.9], {}),
    ...pane(rear(-2.1), 2, 1.8, [0.9, 0.9], {}),
    ...beam([-0.8, 2.9, -1.8], [-0.6, 4.4, 0.2], 0.16, paint),
    ...beam([1, 2.8, 1.2], [1.4, 4.2, -0.4], 0.16, paint),
    ...drift({ x: [-1.8, 2.7], y: [0.2, 0.7], z: [-1.8, 1.1] }, 3),
  ];
}

const HULL = 0x8e8f92;
const RED = 0x8f2f28;
/** A ring of the hull of an airliner around z, with a red belly. */
const hullRing = (z, r, y = 3.3) =>
  Array.from({ length: 12 }, (_, i) => {
    const a = ((i + 0.5) / 12) * 2 * Math.PI;
    return [Math.cos(a) * r, y + Math.sin(a) * r, z];
  });
const hullPart = (a, b, { red = 0x3c0, color = HULL } = {}) =>
  a.flatMap((_, i) => {
    const j = (i + 1) % 12;
    const c = a[i].map((v, k) => (v + b[j][k]) / 2);
    const inner = (p) => [p[0] * 0.95, c[1] + (p[1] - c[1]) - Math.sign(c[1] - 3.3) * 0.1, p[2]];
    const tone = red & (1 << i) ? RED : i % 2 ? color : mix(color, 0xffffff, 0.05);
    return between([a[i], a[j], b[j], b[i]].map(inner), [a[i], a[j], b[j], b[i]], {
      sides: tone,
      lid: tone,
      bottom: 0x5f5a55,
    });
  });
/** A wing or a fin through corners in the plan, thicker in its middle: `edge` is painted red along its front. */
const sail = (corners, thick, color = HULL, edge = true) => {
  const [u, v] = [corners[1], corners[3]].map((q) => q.map((w, k) => w - corners[0][k]));
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const l = Math.hypot(...n);
  const by = (p, s) => p.map((w, k) => w + (n[k] / l) * s * thick);
  return [
    ...between(
      corners.map((p) => by(p, -0.5)),
      corners.map((p) => by(p, 0.5)),
      { sides: mix(color, 0, 0.25), lid: color, bottom: color },
    ),
    ...(edge ? beam(corners[0], corners[1], thick * 1.15, RED, thick * 1.9) : []),
    ...beam(
      along(corners[0], corners[3], 0.6),
      along(corners[1], corners[2], 0.6),
      thick * 1.04,
      mix(color, 0, 0.3),
      0.08,
    ),
  ];
};
const turbine = (from, to, r) => [
  ...tube(from, to, r, r * 0.8, 10, HULL, { face: 0x1d2322 }),
  ...tube(along(from, to, -0.01), along(from, to, 0.22), r * 1.03, r * 1.03, 10, RED, {
    face: 0x1d2322,
  }),
  ...tube(along(from, to, -0.05), along(from, to, 0.1), r * 0.25, r * 0.4, 7, 0x4e5254),
];
/** Torn ends of the skin around a ring. */
const tears = (rim, out, seed) => {
  const next = chance(seed);
  return rim.flatMap((p, i) => {
    const q = rim[(i + 1) % rim.length];
    const far = out * (0.3 + next() * 0.7);
    const point = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, p[2] + far];
    return between(
      [p, q, point].map(([a, b, c]) => [a * 0.95, b, c]),
      [p, q, point],
      { sides: i % 3 ? HULL : 0x6f6a66, lid: HULL, bottom: 0x5f5a55 },
    );
  });
};
/** The front half of the airliner: its nose is at +z, and only its left wing is left. */
export function linerFront() {
  const rings = [
    hullRing(0, 3.3),
    hullRing(8, 3.3),
    hullRing(23, 3.3),
    hullRing(26.5, 2.7, 3),
    hullRing(29.6, 1.7, 2.5),
    hullRing(31.2, 0.5, 2.1),
  ];
  return [
    ...rings.slice(1).flatMap((b, i) => hullPart(rings[i], b)),
    ...tears(rings[0], -3, 3),
    ...tube([0, 2.1, 31.1], [0, 2.1, 31.4], 0.5, 0.2, 8, HULL),
    ...between(
      [
        [-1.9, 4.3, 27.3],
        [1.9, 4.3, 27.3],
        [1.4, 3.8, 29.2],
        [-1.4, 3.8, 29.2],
      ],
      [
        [-1.6, 5.5, 26.5],
        [1.6, 5.5, 26.5],
        [1.2, 4.2, 28.9],
        [-1.2, 4.2, 28.9],
      ],
      { sides: 0x35505f, lid: 0x35505f },
    ),
    ...[-3.28, 3.28].flatMap((x) => [
      ...steps(1.5, 20.5, 1.15).flatMap(([a]) =>
        block([x - 0.06, x + 0.06], [3.7, 4.2], [a, a + 0.45], 0x3e5866),
      ),
      ...block([x - 0.05, x + 0.05], [2.4, 5.2], [21.4, 23], 0x26292b),
    ]),
    ...sail(
      [
        [-2.6, 1.4, 14.4],
        [-27.6, 10.4, 1.4],
        [-27.8, 10.5, -0.2],
        [-3, 1.6, 2.6],
      ],
      0.6,
    ),
    ...sail(
      [
        [2.6, 1.2, 13.8],
        [6.4, 1.3, 11.6],
        [6.8, 1.3, 6],
        [2.6, 1.4, 4],
      ],
      0.7,
    ),
    ...turbine([-11, 0.2, 15], [-11, 0.4, 9.4], 1.9),
    ...beam([-11, 1.9, 12], [-11, 4, 8.5], 0.5, HULL),
    ...block([-2.4, 2.4], [-0.3, 0.6], [4, 13], RED),
  ];
}
/** Seats, windows and other pieces that hang in the torn hull, and the wing that stands beside it. */
export function linerPieces() {
  const cloth = 0x7a6e62;
  return [
    ...sail(
      [
        [13.6, 0, -11.8],
        [14.4, 7.8, -2],
        [10.4, 13.6, -8.5],
        [10, 12.2, -13],
      ],
      0.7,
    ),
    ...steps(-7, 9, 2.9).flatMap(([a], i) =>
      beam([a, 14.6 - i * 0.55, 6], [a + 2.6, 14.1 - i * 0.55, 6.4], 0.16, cloth, 0.9),
    ),
    ...beam([-7.6, 16.6, 6], [13.2, 12.8, 7.4], 0.18, cloth, 0.4),
    ...block([-7.4, -5], [11.6, 15.6], [2.7, 2.9], RED),
    ...block([-12, -10.3], [12.8, 18], [3, 5], cloth),
    ...[0, 1, 2, 3].flatMap((i) =>
      beam(
        [-16.2 + i * 0.7, 17 - i * 0.6, 7.5 - i * 0.9],
        [-15.6 + i * 0.7, 16.4 - i * 0.6, 6.7 - i * 0.9],
        0.08,
        0x4d6c7c,
        0.7,
      ),
    ),
    ...beam([3.4, 9, 11.4], [7.2, 4.4, 12.6], 0.14, HULL),
    ...beam([3.6, 6, 11.6], [6.4, 4, 12.4], 0.14, HULL),
    ...beam([14.8, 5.2, 9], [18.6, 5.4, 10], 0.3, HULL, 2),
  ];
}
/** A ring of the hull with nothing before or behind it. */
export function linerMiddle() {
  const [a, b] = [hullRing(-4.6, 3.3), hullRing(4.4, 3.3)];
  return [
    ...hullPart(a, b, { red: 0x00f }),
    ...tears(a, -1.6, 5),
    ...tears(b, 1.6, 8),
    ...block([-3, 3], [2, 2.15], [-4.2, 4], 0x5f5a55),
    ...[-3.28, 3.28].flatMap((x) =>
      steps(-3.6, 3.8, 1.4).flatMap(([z]) =>
        block([x - 0.05, x + 0.05], [2.9, 3.4], [z, z + 0.5], 0x4d6c7c),
      ),
    ),
    ...[-2, 0.6].flatMap((z) => block([-2.4, -0.8], [2.1, 3.4], [z, z + 0.9], 0x26332f)),
  ];
}
/** The tail: the hull runs out to a cone, with a high fin and one flat wing. */
export function linerTail() {
  const rings = [
    hullRing(0, 3.3),
    hullRing(-4.5, 2.7, 3.7),
    hullRing(-10, 1.4, 4.4),
    hullRing(-13, 0.7, 4.8),
  ];
  return [
    ...rings.slice(1).flatMap((b, i) => hullPart(rings[i], b, { red: i ? 0 : 0x1c7 })),
    ...tears(rings[0], 2, 4),
    ...tube([0, 4.8, -13], [0, 4.9, -13.4], 0.6, 0.4, 8, 0x24332f),
    ...sail(
      [
        [0, 5.6, -5],
        [0, 17.4, -12.4],
        [0, 17.2, -14.4],
        [0, 5.4, -11.8],
      ],
      0.45,
    ),
    ...sail(
      [
        [-0.8, 4.8, -8.4],
        [-10.6, 5.6, -12.6],
        [-10.6, 5.6, -13.8],
        [-0.8, 4.8, -12.2],
      ],
      0.35,
    ),
  ];
}
/** A long wing with a red front edge that lies in a flat plane of x and z. */
export const longWing = () =>
  sail(
    [
      [-12.4, 0.2, 6.4],
      [11.6, 0.2, -4],
      [12, 0.2, -6.4],
      [-11.6, 0.2, 1.8],
    ],
    0.5,
  );
export const cornerWing = () =>
  sail(
    [
      [-5.6, 0.3, 4.4],
      [7.4, 0.3, 4.6],
      [1, 0.3, -6],
      [-5.8, 0.3, -2.4],
    ],
    0.7,
    HULL,
    false,
  );
/** A wing that is bent in its middle. */
export const bentWing = () => [
  ...sail(
    [
      [-4.8, 2, 0],
      [1.4, 5, -2],
      [2.4, 2.8, -0.9],
      [-1.2, 0.3, 0.6],
    ],
    0.4,
  ),
  ...sail(
    [
      [1.4, 5, -2],
      [6.6, 6, 1.6],
      [4.4, 3, 0.4],
      [2.4, 2.8, -0.9],
    ],
    0.35,
    RED,
    false,
  ),
];
/** A torn sheet of the hull across its room, bent along its longest side. */
export const hullSheet = ({ x, y, z }, color = 0x6b6c70, seed = 2) => {
  const spans = [size(x), size(y), size(z)];
  const [long, , thin] = [0, 1, 2].sort((a, b) => spans[b] - spans[a]);
  const wide = 3 - long - thin;
  const box = [x, y, z];
  const next = chance(seed);
  const at = (t, s, up) => {
    const p = [0, 0, 0];
    const bow = Math.sin(t * Math.PI) * Math.max(0, spans[thin] - 0.12);
    p[long] = box[long][0] + t * spans[long];
    p[wide] = mid(box[wide]) + (s - 0.5) * spans[wide];
    p[thin] = box[thin][0] + bow + up;
    return p;
  };
  const cuts = Array.from({ length: 6 }, (_, i) => (i === 0 || i === 5 ? 0.25 : 0) + next() * 0.18);
  return steps(0, 1, 0.2).flatMap(([a, b], i) => {
    const loop = (up) => [
      at(a, cuts[i], up),
      at(b, cuts[i + 1], up),
      at(b, 1 - cuts[i + 1] * 0.6, up),
      at(a, 1 - cuts[i] * 0.6, up),
    ];
    return between(loop(0), loop(0.1), {
      sides: mix(color, 0, 0.2),
      lid: mix(color, 0xffffff, i % 2 ? 0.06 : 0),
      bottom: mix(color, 0, 0.12),
    });
  });
};
export const lyingTurbine = ({ x, y, z }) => [
  ...tube(
    [mid(x), y[0], mid(z)],
    [mid(x), y[1] - 1.6, mid(z)],
    Math.min(size(x), size(z)) * 0.46,
    Math.min(size(x), size(z)) * 0.42,
    10,
    0x34292a,
    { face: 0x222726 },
  ),
  ...tube(
    [mid(x), y[1] - 1.6, mid(z)],
    [mid(x), y[1], mid(z)],
    Math.min(size(x), size(z)) * 0.42,
    Math.min(size(x), size(z)) * 0.2,
    10,
    0x34292a,
  ),
  ...block(
    [x[0], x[0] + 0.3],
    [y[0] + size(y) * 0.2, y[0] + size(y) * 0.75],
    [mid(z) - 0.9, mid(z) + 0.9],
    RED,
  ),
];
/** Wheels of an airliner in pairs on a strut. */
export const wheelTruck = ({ x, y, z }, pairs = 2) => {
  const r = Math.min(0.75, size(y) / 3);
  const zs = pairs > 1 ? [z[0] + 1, z[1] - 1] : [mid(z)];
  const low = pairs > 1 ? y[0] + r : y[1] - r;
  return [
    ...zs.flatMap((b) => [
      ...x.flatMap((a, i) =>
        tube([a, low, b], [a + (i ? -0.75 : 0.75), low, b], r, r, 9, 0x26262a, { face: 0x57585c }),
      ),
      ...beam([x[0] + 0.4, low, b], [x[1] - 0.4, low, b], 0.24, 0x57585c),
    ]),
    ...(pairs > 1 ? beam([mid(x), low, zs[0]], [mid(x), low, zs[1]], 0.3, 0x57585c) : []),
    ...beam(
      [mid(x), low, mid(z)],
      [mid(x), pairs > 1 ? y[1] : y[0], mid(z)],
      0.3,
      pairs > 1 ? 0x57585c : RED,
    ),
  ];
};

/** A stand at the road with a counter, a roof and a board on it. */
export function roadStand({ x, y, z }, { sign = true, paint = 0x4c5940 } = {}) {
  const top = sign ? y[0] + 3.2 : y[1] - 0.6;
  const [a, b] = [
    [x[0] + (sign ? 0.8 : 0.25), x[1] - 0.2],
    [z[0] + 0.5, z[1] - 0.45],
  ];
  return [
    ...block(a, [y[0], top - 0.3], b, paint),
    ...onWall(front(b[1]), [a[0] + 0.7, a[1] - 0.7], [y[0] + 1.9, y[0] + 2.4], 0.05, 0x23261f),
    ...onWall(rear(b[0]), [a[0] + 0.5, a[1] - 0.5], [y[0] + 1.5, top - 0.7], 0.05, 0x23261f),
    ...steps(a[0], a[1], 0.55).flatMap(([u]) =>
      onWall(front(b[1]), [u, u + 0.05], [y[0], y[0] + 1.8], 0.03, mix(paint, 0, 0.25)),
    ),
    ...plate(
      [a[0] - 0.2, a[1] + 0.2],
      [b[1] + 0.3, top - 0.2],
      [b[0] - 0.4, top],
      0.12,
      mix(paint, 0, 0.15),
    ),
    ...plate(
      [a[0] - 0.1, a[1] + 0.1],
      [b[1] + 0.2, top - 0.08],
      [b[0] - 0.3, top + 0.12],
      0.22,
      SNOW,
    ),
    ...block([mid(a), a[1]], [y[0] + 1.35, y[0] + 1.5], [b[0] - 0.45, b[0]], 0x6a4f3c, {
      lid: SNOW,
    }),
    ...(sign
      ? [
          ...block(
            [mid(a) - 1, mid(a) + 0.9],
            [top + 0.15, y[1]],
            [mid(b) - 0.05, mid(b) + 0.05],
            0x5b4031,
          ),
          ...[-0.7, 0.6].flatMap((u) =>
            beam(
              [mid(a) + u, top + 0.1, mid(b) + 0.5],
              [mid(a) + u, y[1] - 0.2, mid(b) + 0.05],
              0.07,
              paint,
            ),
          ),
        ]
      : []),
  ];
}
/** The stone for the miners: a cone of dark slabs with a tool in it. */
export const minersStone = ({ x, y, z }, { snow = false } = {}) => {
  const c = [mid(x), mid(z)];
  if (snow)
    return [
      ...drift({ x, y: [y[0], y[0] + size(y) * 0.35], z }, 2),
      ...drift(
        { x: [c[0] - 0.3, c[0] + 0.35], y: [y[1] - 0.7, y[1]], z: [c[1] - 0.3, c[1] + 0.3] },
        4,
      ),
    ];
  return [
    ...between(ring(9, y[0], size(x) / 2, 0, c), ring(9, y[0] + 0.35, size(x) * 0.36, 0, c), {
      sides: 0x26262a,
    }),
    ...ring(6, 0, 0.65, 0, c).flatMap(([a, , b], i) =>
      beam(
        [a, y[0] + 0.3, b],
        [c[0], y[0] + 1.7 + (i % 3) * 0.25, c[1]],
        0.5,
        i % 2 ? 0x2f2f34 : 0x3a3a40,
      ),
    ),
    ...beam([c[0] - 0.7, y[0] + 1.2, c[1]], [c[0] + 0.6, y[1], c[1]], 0.08, 0x2b2320),
    ...beam(
      [c[0] + 0.2, y[1] - 0.6, c[1] - 0.4],
      [c[0] + 0.3, y[1] - 0.4, c[1] + 0.4],
      0.09,
      0x26262a,
    ),
  ];
};
/** Uprights and two rails of a fence, along the longer side: `tops` are pointed or cut, `gap` leaves some out. */
export const boardFence = (
  { x, y, z },
  color,
  { pointed = false, gap = 0, seed = 1, snow = true, wide = 0.3 } = {},
) => {
  const next = chance(seed);
  const isX = size(x) > size(z);
  const [u, v] = isX ? [x, z] : [z, x];
  const c = mid(v);
  const put = (a, h, b, tone) => (isX ? block(a, h, b, tone) : block(b, h, a, tone));
  return [
    ...steps(u[0], u[1], wide * 1.25).flatMap(([a]) => {
      if (next() < gap) return [];
      const top = y[1] - next() * (pointed ? 0.15 : 0.35);
      const shape = pointed
        ? [
            [a, y[0]],
            [a + wide, y[0]],
            [a + wide, top - 0.2],
            [a + wide / 2, top],
            [a, top - 0.2],
          ]
        : [
            [a, y[0]],
            [a + wide, y[0]],
            [a + wide, top - next() * 0.12],
            [a, top],
          ];
      return wall(
        isX ? 'z' : 'x',
        [c - 0.03, c + 0.03],
        shape,
        mix(color, next() < 0.5 ? 0 : 0xffffff, next() * 0.1),
      );
    }),
    ...[0.24, 0.68].flatMap((t) =>
      put(
        u,
        [y[0] + t * size(y), y[0] + t * size(y) + 0.13],
        [c - 0.1, c + 0.02],
        mix(color, 0, 0.15),
      ),
    ),
    ...(snow
      ? put(
          [u[0] + 0.2, u[1] - 0.5],
          [y[0] + 0.68 * size(y) + 0.13, y[0] + 0.68 * size(y) + 0.2],
          [c - 0.12, c + 0.02],
          SNOW,
        )
      : []),
  ];
};
/** A round target on three legs. */
export const archeryTarget = ({ x, y, z }) => {
  const wood = 0x6e4d2b;
  const c = [mid(x), y[0] + size(y) * 0.62, mid(z)];
  const r = size(x) / 2;
  const face = (k, out) =>
    ring(10, 0, r * k)
      .map(([a, , b]) => [c[0] + a, c[1] + b])
      .map(([a, h]) => [a, h, z[1] - 0.15 + out - (h - c[1]) * 0.12]);
  return [
    ...between(face(1, -0.2), face(1, 0), { sides: 0x54493d, lid: 0x54493d }),
    ...between(face(0.62, 0), face(0.62, 0.03), { sides: 0x6d4038, lid: 0x6d4038 }),
    ...between(face(0.25, 0.03), face(0.25, 0.06), { sides: 0x8a7a4c, lid: 0x8a7a4c }),
    ...x.flatMap((a, i) =>
      beam(
        [a + (i ? -0.2 : 0.2), y[0], z[1] - 0.1],
        [c[0] + (i ? 0.15 : -0.15), y[1] - 0.3, z[1] - 0.35],
        0.14,
        wood,
      ),
    ),
    ...beam([c[0], y[0], z[0]], [c[0], y[1] - 0.35, z[1] - 0.4], 0.14, wood),
  ];
};
/** A box for plants on four legs. */
export const plantStand = ({ x, y, z }, color, { snow = false } = {}) => {
  const from = y[0] + size(y) * 0.55;
  return [
    ...x.flatMap((a, i) =>
      z.flatMap((b, j) => post(a + (i ? -0.07 : 0.07), b + (j ? -0.07 : 0.07), y, 0.12, color)),
    ),
    ...block(
      [x[0] + 0.05, x[1] - 0.05],
      [from, y[1] - 0.05],
      [z[0] + 0.05, z[1] - 0.05],
      mix(color, 0, 0.1),
      { lid: snow ? SNOW : 0x3c342c },
    ),
  ];
};
/** A bow of a thin pipe over a bed. */
export const bedHoop = ({ x, y, z }, color = 0x5d8089) =>
  steps(0, 1, 0.125).flatMap(([a, b]) => {
    const at = (t) => [
      mid(x) - (Math.cos(t * Math.PI) * size(x)) / 2,
      y[0] + Math.sin(t * Math.PI) ** 0.6 * size(y) * 0.98,
      mid(z),
    ];
    return beam(at(a), at(b), 0.06, color);
  });
/** A pipe that narrows to a hood. */
export const hoodedPipe = ({ x, y, z }, color = 0x4b4f55) => {
  const c = [mid(x), mid(z)];
  const at = (r, t) => ring(6, y[0] + t * size(y), (r * size(x)) / 2, 0, c);
  return [
    ...between(at(1, 0), at(0.95, 0.12), { sides: mix(color, 0, 0.3) }),
    ...between(at(0.8, 0.12), at(0.5, 0.82), { sides: color }),
    ...tip(at(0.9, 0.86), [c[0], y[1], c[1]], mix(color, 0, 0.35), mix(color, 0, 0.4)),
  ];
};
export const cashBox = ({ x, y, z }) => [
  ...block(x, [y[0], y[1] - 0.35], z, 0x33383c),
  ...block(x, [y[1] - 0.35, y[1]], z, 0x2f5f78, { lid: SNOW }),
  ...onWall(front(z[1]), [x[0] + 0.2, x[1] - 0.2], [mid(y), mid(y) + 0.45], 0.03, 0x5f7f8e),
];
/** Two thin pipes that stand side by side. */
export const twinPipes = ({ x, y, z }) =>
  x.flatMap((a, i) =>
    tube(
      [a + (i ? -0.05 : 0.05), y[0], mid(z)],
      [a + (i ? -0.05 : 0.05), y[1] - i * 0.2, mid(z)],
      0.05,
      0.05,
      6,
      0x3d4042,
    ),
  );
/** The cock and the arrow of a weather vane. */
export const vaneTop = ({ x, y, z }) => {
  const c = mid(z);
  const isX = size(x) > size(z);
  const at = isX ? mid(z) : mid(x);
  const u = isX ? x : z;
  const shape = [
    [u[0] + size(u) * 0.35, y[0] + size(y) * 0.3],
    [u[0] + size(u) * 0.6, y[0] + size(y) * 0.3],
    [u[0] + size(u) * 0.62, y[1] - size(y) * 0.25],
    [u[0] + size(u) * 0.5, y[1]],
    [u[0] + size(u) * 0.3, y[0] + size(y) * 0.6],
  ];
  return [
    ...wall(isX ? 'z' : 'x', [at - 0.015, at + 0.015], shape, 0x55705c),
    ...(isX
      ? block(u, [y[0], y[0] + size(y) * 0.14], [c - 0.02, c + 0.02], 0x3f5a6a)
      : block([at - 0.02, at + 0.02], [y[0], y[0] + size(y) * 0.14], u, 0x3f5a6a)),
  ];
};
/** A shelf with rounded feet. */
export const gardenShelf = ({ x, y, z }, color = 0x7a5240) => [
  ...block(x, [y[1] - 0.05, y[1]], z, color),
  ...[0.12, 0.5, 0.88].flatMap((t) => {
    const isX = size(x) > size(z);
    const a = (isX ? x[0] : z[0]) + t * (isX ? size(x) : size(z));
    return isX
      ? block([a - 0.03, a + 0.03], [y[0], y[1] - 0.05], z, mix(color, 0, 0.15))
      : block(x, [y[0], y[1] - 0.05], [a - 0.03, a + 0.03], mix(color, 0, 0.15));
  }),
];
