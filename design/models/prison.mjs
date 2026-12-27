import {
  along,
  beam,
  between,
  block,
  chance,
  COLORS,
  lattice,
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
  door,
} from './kit.mjs';
import { drift } from './rocks.mjs';
import { front, left, rear, right } from './houses.mjs';
import { post } from './buildings.mjs';
import { wing } from './town.mjs';

// Blackrock: the prison with its walls and towers, the power plant and the broken bridges, drawn by hand.

const SNOW = COLORS.snowBlue;
const DARK = 0x343a45;
const PALE = 0x6d7a88;
const RUST = 0x5f4338;

/** A box that is turned about the upright axis: `c` is its middle, `degrees` where its width points, from +x to +z. */
export function boxAt([x, z], [wide, deep], degrees, y, color, lid = color, k = 1) {
  const a = (degrees * Math.PI) / 180;
  const at = (s, t) => [
    x + (Math.cos(a) * s * wide) / 2 - (Math.sin(a) * t * deep) / 2,
    z + (Math.sin(a) * s * wide) / 2 + (Math.cos(a) * t * deep) / 2,
  ];
  const loop = (h, f) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([s, t]) => {
      const [p, q] = at(s * f, t * f);
      return [p, h, q];
    });
  return between(loop(y[0], 1), loop(y[1], k), { sides: color, lid });
}
/** A flat roof with an edge and snow on a box that is turned. */
const topAt = (c, [w, d], degrees, y, color = PALE) => [
  ...boxAt(c, [w + 0.7, d + 0.7], degrees, [y - 0.7, y], color, SNOW),
  ...boxAt(c, [w - 0.6, d - 0.6], degrees, [y, y + 0.3], SNOW, SNOW),
];
/** Something on the long sides of a turned box: dark window strips. */
const strips = (c, [w, d], degrees, y, count, color = 0x20242b) => {
  const a = (degrees * Math.PI) / 180;
  return Array.from({ length: count }, (_, i) => ((i + 0.5) / count - 0.5) * w * 0.94).flatMap(
    (s) =>
      boxAt(
        [c[0] + Math.cos(a) * s, c[1] + Math.sin(a) * s],
        [(w / count) * 0.45, d + 0.16],
        degrees,
        y,
        color,
      ),
  );
};

/** One stretch of the high wall from a to b in the plan: a pale foot, dark panels, a cap and pillars. */
export function prisonWall(list, y0 = 0, high = 7.5) {
  return list.slice(1).flatMap((b, n) => {
    const a = list[n];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const degrees = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const count = Math.max(1, Math.round(long / 4.6));
    return [
      ...boxAt(c, [long, 1.2], degrees, [y0, y0 + high * 0.26], PALE),
      ...boxAt(c, [long, 0.7], degrees, [y0 + high * 0.26, y0 + high * 0.95], DARK),
      ...boxAt(
        c,
        [long + 0.3, 1.2],
        degrees,
        [y0 + high * 0.94, y0 + high],
        mix(PALE, 0xffffff, 0.12),
        SNOW,
      ),
      ...Array.from({ length: count + 1 }, (_, i) => i / count).flatMap((t) =>
        boxAt(
          [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
          [0.8, 1.35],
          degrees,
          [y0, y0 + high],
          PALE,
        ),
      ),
    ];
  });
}
/** A watch tower: a dark shaft, a walk with a railing, a room of glass and a pointed roof. */
export function watchTower(
  [x, z] = [0, 0],
  degrees = 0,
  { base = 4.8, roof = 8.6, tall = 15.9 } = {},
) {
  const c = [x, z];
  const deck = tall - 6.1;
  const cabin = base > 4 ? 4.4 : 3.2;
  const a = (degrees * Math.PI) / 180;
  const at = (s, t, r) => [
    x + (Math.cos(a) * s - Math.sin(a) * t) * r,
    z + (Math.sin(a) * s + Math.cos(a) * t) * r,
  ];
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([s, t]) => at(s, t, roof * 0.46));
  return [
    ...boxAt(c, [base, base], degrees, [0, deck], DARK, DARK, 0.92),
    ...boxAt(c, [roof * 0.94, roof * 0.94], degrees, [deck - 0.1, deck + 0.18], 0x4a4a4c, 0x7d8a92),
    ...corners.flatMap((p, i) => {
      const q = corners[(i + 1) % 4];
      return rail([p[0], deck + 0.18, p[1]], [q[0], deck + 0.18, q[1]], 1.3, 0x4c4743, {
        every: 4,
        bars: [1],
      });
    }),
    ...boxAt(c, [cabin, cabin], degrees, [deck, deck + 3.6], DARK),
    ...strips(c, [cabin, cabin], degrees, [deck + 1.3, deck + 2.6], 2, 0x7f97a4),
    ...strips(c, [cabin, cabin], degrees + 90, [deck + 1.3, deck + 2.6], 2, 0x7f97a4),
    ...boxAt(c, [roof, roof], degrees, [tall - 2.55, tall - 2.3], 0x59636c, 0x59636c),
    ...boxAt(c, [roof, roof], degrees, [tall - 2.3, tall], SNOW, SNOW, 0.02),
  ];
}
/** The gate house: the wall, a tower where it turns, and a guards' building at its end. */
export const gatehouse = () => [
  ...prisonWall([
    [-35, -8.2],
    [2.5, -4.6],
    [15, 6.4],
  ]),
  ...watchTower([17.4, 7], 44, { base: 5, roof: 9 }),
  ...prisonWall([
    [20, 5],
    [27, -1],
  ]),
  ...boxAt([30.2, -3], [6, 9], 40, [0, 2], DARK),
  ...boxAt([30.2, -3], [5.6, 8.6], 40, [2, 9.2], 0x45505a),
  ...strips([30.2, -3], [5.6, 8.6], 40, [2.6, 8.6], 3, 0x2b3139),
  ...topAt([30.2, -3], [6, 9], 40, 10.2),
  ...boxAt([26.3, -4.6], [1.4, 1.4], 40, [0.6, 3], 0x5b4437),
];
/** A tower on the wall over the mouth of a tunnel. */
export const tunnelTower = ({ tunnel = true } = {}) => [
  ...prisonWall([
    [-21, 1],
    [-14, -7.8],
    [19, -6.4],
    [22, -1.8],
  ]),
  ...watchTower([-10.5, -4.9], 0, { base: 4, roof: 6.8 }),
  ...(tunnel
    ? [
        ...block([-3.6, 16], [0, 8.6], [-5.4, 4], 0x4a4f52, { lid: SNOW }),
        ...onWall(front(4), [1, 15], [2, 6.8], 0.06, 0x16181b),
        ...plate([1, 15.4], [4, 7.9], [7.3, 6.8], 0.3, 0x5e676b, SNOW),
        ...[1.3, 15.1].flatMap((x) => beam([x, 5.6, 4], [x, 7, 6.9], 0.2, 0x5e676b)),
      ]
    : []),
  ...onWall(front(-2.9), [-11.4, -9.8], [1.4, 4.9], 0.1, 0x5b4437),
];
/** The main building of the prison, with its three wings, long passages and the boiler house. */
export function prisonMain() {
  const stone = 0x3e4754;
  const pale = 0x545f6c;
  const roofed = (c, s, deg, y, count, color = stone) => [
    ...boxAt(c, s, deg, [0, y - 0.5], color),
    ...(count ? strips(c, s, deg, [y * 0.5, y * 0.76], count) : []),
    ...topAt(c, s, deg, y),
  ];
  return [
    ...roofed([31.8, 6.6], [31, 8.3], 14, 8.6, 9),
    ...roofed([28.5, 20], [31, 8.3], 14, 8.6, 9),
    ...roofed([25.2, 33.4], [31, 8.3], 14, 8.6, 9),
    ...roofed([6, 16], [15, 32], 14, 9.2, 4),
    ...roofed([-9.8, 22], [11.5, 15.5], 14, 11.3, 4),
    ...boxAt([-19.5, 19], [9.5, 17.5], 14, [0, 11], stone),
    ...topAt([-19.5, 19], [9.5, 17.5], 14, 11.2),
    ...boxAt([-19.5, 15.5], [8.4, 9], 14, [11.2, 15], 0x2b3038),
    ...strips([-19.5, 15.5], [8.4, 9], 14, [12.4, 14.2], 3, 0x6f8794),
    ...topAt([-19.5, 15.5], [9.6, 10.2], 14, 15.6),
    ...roofed([-5.5, -4.4], [47, 6], 14, 8.2, 14),
    ...roofed([-38, -16.8], [23, 6], 30, 8.2, 7),
    ...roofed([-14.5, -16.5], [6.4, 15], 14, 8.2, 2),
    ...roofed([11.8, -10.5], [5, 16], 14, 8.6, 2),
    ...roofed([13.5, -29.2], [42, 12.6], 14, 12.2, 9, pale),
    ...roofed([13.6, -29.5], [11.5, 22], 14, 16.6, 3, pale),
    ...[
      [8.6, -38.4],
      [18.6, -36],
    ].flatMap(([x, z]) => tube([x, 0, z], [x, 17.8, z], 1.5, 1.3, 8, 0x6b7683, { face: 0x23262b })),
    ...prisonWall([
      [37.8, -41],
      [37.4, -28.5],
      [43, -28],
      [48, -34],
    ]),
    ...prisonWall([
      [-49.5, 33.5],
      [-38.5, 42],
    ]),
    ...prisonWall([
      [-12, -40.5],
      [-6.5, -38.5],
    ]),
  ];
}
/** The power plant on its dam: a wall with openings, the hall of the turbines, and channels of concrete. */
export function powerPlant() {
  const concrete = 0x59625f;
  const dark = 0x363b43;
  const way = -31;
  const a = (way * Math.PI) / 180;
  // Along the dam from its left end, and out of it.
  const D = (s, t) => [
    -2 + Math.cos(a) * s - Math.sin(a) * t,
    5 + Math.sin(a) * s + Math.cos(a) * t,
  ];
  const span = (s0, s1, t0, t1, y, color, lid = color, k = 1) =>
    boxAt(D((s0 + s1) / 2, (t0 + t1) / 2), [s1 - s0, t1 - t0], way, y, color, lid, k);
  return [
    ...span(0, 46, -1.4, 1.6, [0, 20], mix(concrete, 0, 0.14)),
    ...span(0, 46, -2.6, 2.8, [18.6, 20.2], concrete, SNOW),
    ...[2, 8.6, 15.2, 21.8, 28.4, 35].flatMap((s) =>
      span(s, s + 1.8, -4.4, 3.4, [0, 19.4], concrete),
    ),
    ...[-2.4, 2.6].flatMap((t) => {
      const [p, q] = [D(0.5, t), D(45, t)];
      return rail([p[0], 20.2, p[1]], [q[0], 20.2, q[1]], 1.1, 0x4a4a48, { every: 3 });
    }),
    ...span(41, 53, -7, 7, [0, 20.2], concrete, SNOW, 0.94),
    ...span(43, 45, -5.4, -4, [20.2, 26.4], mix(concrete, 0, 0.15)),
    ...span(48, 50.5, -5.4, -4.4, [20.2, 25.2], mix(concrete, 0, 0.15)),
    ...span(44, 47.5, 6.5, 22, [9, 16.6], concrete, SNOW),
    ...span(6, 9.8, 3, 21, [9, 16.8], concrete, SNOW),
    // The hall.
    ...span(-24, 0, -13, 12, [0, 20], dark, SNOW),
    ...span(-22, -1, -13, 1.5, [20, 26], dark),
    ...span(-22.4, -0.6, -13.4, 1.9, [25.6, 26.4], PALE, SNOW),
    ...span(-22, -3, 1.5, 11, [20, 23.6], mix(dark, 0, 0.1)),
    ...span(-22.4, -2.6, 1.5, 11.4, [23.2, 24], PALE, SNOW),
    ...[-19, -14, -9, -4].flatMap((s) => [
      ...span(s - 1.6, s + 1.6, -13.2, -12.9, [16.6, 24], 0x7f97a4),
      ...span(s - 1.6, s + 1.6, 10.9, 11.2, [21, 22.8], 0x7f97a4),
    ]),
    ...span(-24.6, 0.4, -17, -12.6, [0, 14.2], dark),
    ...span(-24.8, 0.6, -17.4, -12.8, [14, 14.8], PALE, SNOW),
    ...span(-16, -10, -17.3, -16.9, [0, 7], 0x23272c),
    ...span(-24, -2, 11.6, 14, [8.6, 16.6], concrete, SNOW),
    // The channels at its foot, and the way up to it.
    ...span(-25, -17.4, -41, -16, [0, 7], concrete, SNOW),
    ...span(-22.8, -19.6, -40, -17, [6.9, 7.6], 0x3a4043, SNOW),
    ...span(-2.6, 1.2, -37, -14, [0, 8.4], mix(concrete, 0, 0.1), SNOW),
    ...span(-9, -5.4, 14, 32, [11, 16.6], concrete, SNOW),
    ...boxAt([-1.5, 39.5], [13, 3.4], -48, [11, 16.8], concrete, SNOW),
    ...boxAt([-18, 22.5], [11, 3], way, [7.6, 8], 0x57504a, SNOW),
    ...[-22, -18, -14].flatMap((x) => post(x, 22.5 - (x + 18) * 0.6, [0, 7.8], 0.3, 0x57504a)),
    ...tube([-14.5, 26, 1.5], [-14.5, 27.6, 1.5], 0.6, 0.6, 8, PALE),
  ];
}
/** A plain block of the prison with boxes on its roof. */
export function barracks({ x = [-7, 10], z = [-4.4, 6.3], high = 7.2, boxes = [] } = {}) {
  const row = (face, span) =>
    steps(span[0] + 0.8, span[1] - 0.8, 2.6).flatMap(([a, b]) =>
      onWall(
        face,
        [mid([a, b]) - 0.5, mid([a, b]) + 0.5],
        [high * 0.42, high * 0.62],
        0.05,
        0x22262d,
      ),
    );
  return [
    ...block(x, [0, high - 1], z, 0x3d4550),
    ...row(front(z[1]), x),
    ...row(rear(z[0]), x),
    ...row(left(x[0]), z),
    ...row(right(x[1]), z),
    ...block([x[0] - 0.25, x[1] + 0.25], [high - 1.1, high], [z[0] - 0.25, z[1] + 0.25], PALE, {
      lid: SNOW,
    }),
    ...boxes.flatMap(([a, b, w, d, up]) =>
      block([a - w / 2, a + w / 2], [high, high + up], [b - d / 2, b + d / 2], 0x4a5562, {
        lid: SNOW,
      }),
    ),
  ];
}
export const barracksA = () =>
  barracks({
    boxes: [
      [7, -2.8, 5.8, 3, 2.6],
      [8.6, 0.2, 2.6, 2.6, 1.2],
      [3.4, 4, 1, 1, 0.7],
      [-4.2, -1.2, 1.2, 4.6, 0.5],
    ],
  });
export const barracksB = () =>
  barracks({
    x: [-7.6, 9.3],
    z: [-6.1, 4.4],
    high: 6,
    boxes: [
      [-4.6, 2.4, 5.6, 3, 2.5],
      [-0.9, 2.2, 1.6, 1.6, 1.2],
      [5.6, -3.7, 3.2, 1.2, 0.9],
    ],
  });
/** The radio hut with a mast on its roof. */
export function mastHut() {
  const green = 0x4a5b4e;
  const brown = 0x4c3c33;
  const c = [-0.45, 0.6];
  const legs = [
    [-0.25, -0.2],
    [0.25, -0.2],
    [0, 0.25],
  ].map(([x, z]) => [
    [c[0] + x, 4, c[1] + z],
    [c[0] + x * 0.7, 13.4, c[1] + z * 0.7],
  ]);
  return [
    ...block([-5.2, 4.3], [0, 3.8], [-3.3, 4.4], green),
    ...block([-5.25, 4.35], [0, 0.6], [-3.35, 4.45], brown),
    ...block([-5.4, 4.5], [3.7, 4], [-3.5, 4.6], brown),
    ...legs.flatMap(([a, b]) => beam(a, b, 0.09, 0x4a4846)),
    ...legs.flatMap((leg, i) =>
      lattice(leg, legs[(i + 1) % 3], 9, 0.05, 0x4a4846, { both: false }),
    ),
    ...beam([c[0], 13.4, c[1]], [c[0], 17, c[1]], 0.07, 0x4a4846),
    ...[
      [-2.9, -1.6],
      [2.2, -1.6],
      [2.2, 3],
      [-2.9, 3],
    ].flatMap(([x, z]) => beam([c[0], 12, c[1]], [x, 4, z], 0.04, 0x4a4846)),
    ...[
      [-1.6, 2.4],
      [0.6, 2.1],
    ].flatMap(([x, z]) => beam([x, 4, z], [x, 6.2, z], 0.06, 0x4a4846)),
    ...door(right(4.3), 2.7, 0.1, { frame: brown, leaf: 0x5b463b, wide: 1.2, high: 2.4 }),
    ...block([4.3, 5], [0, 0.35], [1.9, 3.5], brown),
    ...pane(rear(-3.3), -2.6, 3, [2.4, 0.7], { frame: brown, cross: false }),
    ...[-2.4, 2.8].flatMap((z) =>
      pane(left(-5.2), z, 3, [1.4, 0.7], { frame: brown, cross: false }),
    ),
  ];
}
/** A cabin on a rock with a jetty of boards beside it. */
export function cabinWithJetty() {
  const wood = 0x5f554e;
  const red = 0x6d4f43;
  return [
    ...wing({
      x: [-2.4, 5.6],
      z: [-2.9, 2.9],
      y: [4.8, 7.9, 10.1],
      paint: wood,
      over: 0.7,
      deep: 0.28,
      base: 0,
    }),
    ...wing({
      x: [-4.5, -2.3],
      z: [-2.9, 2.9],
      y: [7.7, 7.9, 10.1],
      paint: wood,
      over: 0.7,
      deep: 0.28,
      base: 0,
    }),
    ...block([-4.7, -2.4], [4.7, 5], [-3, 3], mix(wood, 0, 0.2)),
    ...[-2.8, 2.8].flatMap((z) => post(-4.5, z, [5, 7.8], 0.2, wood)),
    ...[-2.8, 1].flatMap((z) => rail([-4.5, 5, z], [-4.5, 5, z + 1.8], 1, wood, { snow: SNOW })),
    ...door(left(-2.4), 0, 5, { frame: mix(wood, 0, 0.3), leaf: 0x4a3f38 }),
    ...pane(front(2.9), 3, 6.4, [1.1, 1], {}),
    ...block([3.9, 4.9], [8.4, 11.9], [-1.4, -0.4], 0x4f4a47, { lid: SNOW }),
    ...steps(-4.8, 7.9, 0.75).flatMap(([a, b], i) =>
      block([-9.1, -4.7], [4.15, 4.3], [a + 0.04, b - 0.04], mix(red, i % 2 ? 0 : 0xffffff, 0.06)),
    ),
    ...[-8.7, -5.1].flatMap((x) => [
      ...beam([x, 3.95, -4.8], [x, 3.95, 7.9], 0.3, red),
      ...[-1.8, 1.4, 4.6, 7.6].flatMap((z) => [
        ...post(x, z, [0, 5], 0.3, red),
        ...beam([x, 3, z], [x, 3.9, z - 1], 0.16, red),
      ]),
    ]),
  ];
}
/** The small water tower with a chute and a pipe. */
export function lowTankTower({ paint = 0x5f5143 } = {}) {
  const wood = mix(paint, 0, 0.12);
  const corners = [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ];
  const leg = ([a, b]) => [
    [a * 2.1, 0, b * 1.9],
    [a * 1.6, 4.8, b * 1.5],
  ];
  return [
    ...corners.flatMap((c, i) => {
      const [p, q] = [leg(c), leg(corners[(i + 1) % 4])];
      return [
        ...beam(...p, 0.42, wood),
        ...beam(along(...p, 0.15), along(...q, 0.85), 0.2, wood),
        ...beam(along(...q, 0.15), along(...p, 0.85), 0.2, wood),
        ...beam(along(...p, 0.55), along(...q, 0.55), 0.24, wood),
      ];
    }),
    ...block([-2.3, 2.3], [4.8, 5.1], [-2.2, 2.2], wood, { lid: SNOW }),
    ...between(ring(10, 5.1, 1.75), ring(10, 9.2, 1.7), { sides: paint }),
    ...[5.9, 7.3, 8.6].flatMap((y) =>
      between(ring(10, y, 1.8), ring(10, y + 0.1, 1.8), { sides: 0x33302d }),
    ),
    ...tip(ring(10, 9.1, 2.2), [0, 10.4, 0], SNOW, 0x33302d),
    ...tube([0, 10.2, 0], [0, 11, 0], 0.25, 0.25, 6, 0x5e4a40),
    ...between(
      [
        [-1.9, 4.9, 0.7],
        [-1.4, 4.9, 1.6],
        [-4.8, 3.9, 3.4],
        [-5.4, 3.9, 2.4],
      ],
      [
        [-1.9, 5.3, 0.7],
        [-1.4, 5.3, 1.6],
        [-4.8, 4.3, 3.4],
        [-5.4, 4.3, 2.4],
      ],
      { sides: paint, lid: mix(paint, 0, 0.35) },
    ),
    ...tube([1.9, 8.8, -0.2], [2.9, 4.9, -0.5], 0.16, 0.16, 6, 0x5e4a40),
    ...tube([2.9, 4.9, -0.5], [5.6, 3.9, -1], 0.16, 0.16, 6, 0x5e4a40),
    ...[-0.25, 0.25].flatMap((x) =>
      beam([x - 0.9, 5.1, -2.3], [x - 0.9, 9.4, -2.1], 0.07, 0x33302d),
    ),
    ...steps(5.4, 9.3, 0.5).flatMap(([y]) =>
      beam([-1.15, y, -2.2], [-0.65, y, -2.2], 0.06, 0x33302d),
    ),
  ];
}
/** Boards of a wall one over the other, some of them broken off: `face` from u0 to u1. */
const boards = (axis, at, [u0, u1], [y0, y1], color, seed, missing = 0.2) => {
  const next = chance(seed);
  return steps(y0, y1, 0.34).flatMap(([a, b], i) => {
    const [cut, other] = [next() < missing ? next() * 0.7 : 0, next() < missing ? next() * 0.5 : 0];
    const span = [u0 + (u1 - u0) * cut, u1 - (u1 - u0) * other];
    if (span[1] - span[0] < 0.3) return [];
    const tone = mix(color, i % 2 ? 0xffffff : 0, 0.05 + next() * 0.06);
    return axis === 'x'
      ? block([at - 0.06, at + 0.06], [a + 0.02, b - 0.04], span, tone)
      : block(span, [a + 0.02, b - 0.04], [at - 0.06, at + 0.06], tone);
  });
};
/** A cabin that broke in two over its floor: one half stands with its gable, the other leans away. */
export function splitCabin({ paint = 0x57483f } = {}) {
  const dark = mix(paint, 0, 0.25);
  const next = chance(5);
  const [x, z] = [
    [2.6, 6.1],
    [-1, 4],
  ];
  const c = mid(z);
  return [
    ...block([-2.2, 6.2], [1.6, 2.3], [-1.3, 4.3], dark, { lid: paint }),
    ...x.flatMap((a) => z.flatMap((b) => post(a, b, [2.3, 5.9], 0.26, dark))),
    ...z.flatMap((b, i) => boards('z', b, x, [2.4, 5.8], paint, i + 1, 0.15)),
    ...boards('x', x[1], z, [2.4, 5.8], paint, 3, 0.1),
    ...steps(5.9, 9.1, 0.36).flatMap(([a, b], i) => {
      const half = (2.75 * (9.3 - a)) / 3.4;
      return block(
        [x[1] - 0.06, x[1] + 0.06],
        [a + 0.03, b - 0.03],
        [c - half, c + half],
        mix(paint, i % 2 ? 0xffffff : 0, 0.08),
      );
    }),
    ...pane(front(z[1]), 4, 4.3, [1.2, 1.2], { frame: dark, glass: 0x23282c }),
    ...z.flatMap((b) => {
      const s = Math.sign(b - c);
      return steps(1.6, 6.8, 0.62).flatMap(([a], i) =>
        i % 5 === 3
          ? []
          : beam(
              [a, 5.6, b + s * 0.6],
              [a + 0.1, 9.2 - next() * 0.6, c + s * 0.1],
              0.36,
              mix(paint, 0, next() * 0.2),
              0.1,
            ),
      );
    }),
    ...plate([4, 6.9], [c, 9.35], [c - 2.6, 6.2], 0.16, SNOW),
    ...beam([0.8, 9.2, c], [6.9, 9.25, c], 0.2, dark),
    // The part that leans away.
    ...z.flatMap((b, i) => [
      ...beam([-2.1, 2.2, b], [-6.9, 5.2, b + (i ? 0.3 : 0.8)], 0.26, dark),
      ...beam([-1, 5.4, b], [-2.6, 8.4, b], 0.2, dark),
      ...beam([-6.6, 5, b], [-3.4 - i, 0.1, b + 0.4], 0.24, dark),
      ...beam([-5.6, 4.4, b], [-6.7, 0.2, b - 0.3], 0.24, dark),
    ]),
    ...steps(0, 1, 0.11).flatMap(([t], i) =>
      beam(
        along([-2.2, 2.4, z[0]], [-6.8, 5.3, z[0] + 0.8], t),
        along([-2.2, 2.4, z[1]], [-6.8, 5.3, z[1] + 0.3], t),
        0.36,
        mix(paint, i % 2 ? 0xffffff : 0, 0.08),
        0.09,
      ),
    ),
    ...steps(0, 1, 0.2).flatMap(([t]) =>
      beam(
        along([-3.4, 6, z[0]], [-0.6, 8.9, z[0] + 1.6], t),
        along([-4.4, 5.8, z[1]], [-0.6, 9, z[1] - 1.8], t),
        0.3,
        paint,
        0.09,
      ),
    ),
    ...[1, 3.6, 6].flatMap((a) => beam([a, 1.7, -0.6], [a - 0.7, 0, -0.9], 0.2, dark)),
    ...beam([1.2, 2.3, -1.1], [1.4, 5.3, -3.2], 0.16, dark),
    ...plate([1.6, 4.6], [-1, 5.8], [-3.4, 5.4], 0.14, dark, SNOW),
    ...rail([0.4, 1.7, -2.6], [2, 0.6, -4], 0.9, dark),
  ];
}
/** Stairs that climb to a landing of red boards. */
export const landingStairs = (color = 0x57504a) => [
  ...stairs([5, 0, 0.6], [-2.7, 3, -0.2], 2, color, { tread: 0x7a8f99 }),
  ...[-1, 1].flatMap((s) =>
    rail([5, 0.2, 0.6 + s], [-2.7, 3.1, -0.2 + s], 1.1, color, { snow: SNOW }),
  ),
  ...steps(-5, -2.7, 0.4).flatMap(([a, b]) =>
    block([a, b - 0.05], [2.85, 3], [-1.6, 1.4], 0x7c5344),
  ),
  ...[-1.4, 1.2].flatMap((z) => beam([-5, 2.75, z], [-2.7, 2.75, z], 0.2, 0x6a4639)),
];

/** One panel of the high wall with its cap, along the longer side of its room. `broken` is the outline of what is left. */
export const wallPanel = (room, { broken, solid = false } = {}) => {
  const { x, y, z } = room;
  const isX = size(x) > size(z);
  const [u, v] = isX ? [x, z] : [z, x];
  const put = (a, b, c, color, options) =>
    isX ? block(a, b, c, color, options) : block(c, b, a, color, options);
  const c = mid(v);
  const foot = y[0] + (solid ? 1.7 : 1.95);
  const dark = [c - 0.32, c + 0.32];
  if (broken)
    return [
      ...put(u, [y[0], foot], v, PALE),
      ...wall(
        isX ? 'z' : 'x',
        dark,
        broken.map(([s, t]) => [u[0] + s * size(u), foot + t * (y[1] - foot)]),
        DARK,
      ),
      ...put([u[0], u[0] + 0.5], [y[0], y[0] + size(y) * 0.8], [c - 0.45, c + 0.45], PALE),
    ];
  return [
    ...put(u, [y[0], foot], v, PALE),
    ...put(
      solid ? [u[0] + 0.2, u[1] - 0.2] : u,
      [foot, y[1] - 0.35],
      solid ? [v[0] + 0.25, v[1] - 0.25] : dark,
      DARK,
    ),
    ...put(u, [y[1] - 0.35, y[1]], v, mix(PALE, 0xffffff, 0.12), { lid: SNOW }),
  ];
};
export const BROKEN = {
  A: [
    [0, 0],
    [1, 0],
    [0.95, 0.2],
    [0.7, 0.5],
    [0.5, 0.75],
    [0.35, 1],
    [0, 0.95],
  ],
  B: [
    [0, 0],
    [1, 0],
    [1, 0.5],
    [0.8, 0.9],
    [0.45, 1],
    [0.3, 0.7],
    [0, 0.6],
  ],
  C: [
    [0, 0],
    [0.9, 0],
    [0.7, 0.35],
    [0.62, 0.7],
    [0.6, 1],
    [0, 1],
  ],
};
export const wallPillar = ({ x, y, z }) => [
  ...block(x, [y[0], y[0] + 1.95], z, mix(PALE, 0, 0.08)),
  ...block(
    [x[0] + size(x) * 0.12, x[1] - size(x) * 0.12],
    [y[0] + 1.95, y[1] - 0.3],
    [z[0] + size(z) * 0.1, z[1] - size(z) * 0.1],
    PALE,
  ),
  ...block(
    [x[0] + size(x) * 0.04, x[1] - size(x) * 0.04],
    [y[1] - 0.3, y[1]],
    z,
    mix(PALE, 0xffffff, 0.12),
    { lid: SNOW },
  ),
];
/** A pillar as thick as a small tower, with teeth around its top. */
export const toothedTower = ({ x, y, z }) => {
  const [a, b] = [mid(x), mid(z)];
  const w = 1.5;
  const foot = y[0] + 1.75;
  return [
    ...block([a - w, a + w], [y[0], foot], [b - w, b + w], 0x3d4650),
    ...block([a - w, a + w], [foot, foot + 0.4], [b - w, b + w], PALE),
    ...block(
      [a - w + 0.15, a + w - 0.15],
      [foot, y[1] - 0.9],
      [b - w + 0.15, b + w - 0.15],
      0x3d4650,
    ),
    ...[-1, 1].flatMap((s) =>
      [-1, 1].flatMap((t) =>
        post(a + s * (w - 0.25), b + t * (w - 0.25), [foot, y[1] - 0.9], 0.55, PALE),
      ),
    ),
    ...block([x[0], x[1]], [y[1] - 1, y[1] - 0.6], z, PALE, { lid: SNOW }),
    ...[0, 0.36, 0.72].flatMap((t) =>
      [0, 1].flatMap((e) => {
        const along1 = x[0] + t * size(x);
        const along2 = z[0] + t * size(z);
        return [
          ...block(
            [along1, along1 + size(x) * 0.28],
            [y[1] - 0.6, y[1]],
            e ? [z[1] - 0.6, z[1]] : [z[0], z[0] + 0.6],
            PALE,
            { lid: SNOW },
          ),
          ...block(
            e ? [x[1] - 0.6, x[1]] : [x[0], x[0] + 0.6],
            [y[1] - 0.6, y[1]],
            [along2, along2 + size(z) * 0.28],
            PALE,
            { lid: SNOW },
          ),
        ];
      }),
    ),
  ];
};
/** Snow on a flat roof with teeth around it, and at its foot. */
export const roofSnow = ({ x, y, z }, { foot = false } = {}) => {
  const top = y[1];
  const [a, b] = foot
    ? [
        [x[0] + 2.4, x[1]],
        [z[0], z[1]],
      ]
    : [x, z];
  return [
    ...block([a[0] + 0.3, a[1] - 0.3], [top - 0.7, top - 0.45], [b[0] + 0.3, b[1] - 0.3], SNOW),
    ...[0.02, 0.36, 0.7].flatMap((t) =>
      b.flatMap((e, i) =>
        block(
          [a[0] + t * size(a), a[0] + (t + 0.24) * size(a)],
          [top - 0.25, top],
          i ? [e - 0.5, e] : [e, e + 0.5],
          SNOW,
        ),
      ),
    ),
    ...steps(b[0] + 0.7, b[1] - 0.7, 1).flatMap(([p, q]) =>
      a.flatMap((e, i) =>
        block(i ? [e - 0.5, e] : [e, e + 0.5], [top - 0.25, top], [p, mid([p, q]) + 0.1], SNOW),
      ),
    ),
    ...(foot
      ? drift({ x: [x[0], x[0] + 3], y: [y[0], y[0] + 0.9], z: [b[0] + 4.4, b[1] - 1] }, 3)
      : []),
  ];
};
/** The gate of bars, and the girder with coils of wire over it, along z. */
export const barGate = ({ x, y, z }, color = RUST) => {
  const c = mid(x);
  const bar = (h) => beam([c, h, z[0]], [c, h, z[1]], 0.16, color);
  return [
    ...[y[0] + 0.2, y[0] + size(y) * 0.35, y[1] - 0.5].flatMap(bar),
    ...steps(z[0], z[1], 0.42).flatMap(([a]) =>
      beam([c, y[0] + 0.1, a + 0.1], [c, y[1], a + 0.1], 0.09, color),
    ),
    ...[z[0] + 0.12, mid(z) - 0.12, mid(z) + 0.12, z[1] - 0.12].flatMap((a) =>
      beam([c, y[0], a], [c, y[1], a], 0.2, color),
    ),
  ];
};
export const gateGirder = ({ x, y, z }, color = RUST) => {
  const c = mid(x);
  const low = y[0] + 5.5;
  const chord = (h) => beam([c, h, z[0]], [c, h, z[1]], 0.24, color);
  return [
    ...z.flatMap((a) => block([c - 0.22, c + 0.22], [y[0], low + 1.4], [a - 0.1, a + 0.1], color)),
    ...chord(low),
    ...chord(low + 1),
    ...lattice(
      [
        [c, low, z[0]],
        [c, low, z[1]],
      ],
      [
        [c, low + 1, z[0]],
        [c, low + 1, z[1]],
      ],
      9,
      0.16,
      color,
      { both: false, rungs: false },
    ),
    ...[-0.5, 0.5].flatMap((s) =>
      steps(z[0] + 0.3, z[1] - 0.3, 0.7).flatMap(([a, b]) => {
        const r = ring(6, 0, 0.45).map(([p, , q]) => [c + s + p, low + 1.5 + q, a]);
        return r.flatMap((p, i) => {
          const q = r[(i + 1) % 6];
          return beam(p, [q[0], q[1], i === 5 ? b : a], 0.035, mix(color, 0, 0.2));
        });
      }),
    ),
  ];
};
/** A frame of pipes with rails, along the longer side: `sheet` closes that share of it from below, `cross` braces it. */
export const pipeFrame = (
  { x, y, z },
  { sheet = 0, bars = [0.5], posts = 0.1, cross = false, middle = true, color = 0x4b403f } = {},
) => {
  const isX = size(x) > size(z);
  const [u, v] = isX ? [x, z] : [z, x];
  const c = mid(v);
  const at = (a, h) => (isX ? [a, h, c] : [c, h, a]);
  const inner = [u[0] + posts / 2, u[1] - posts / 2];
  const upright = (a) => beam(at(a, y[0]), at(a, y[1]), posts, color);
  return [
    ...inner.flatMap(upright),
    ...(middle ? upright(mid(u)) : []),
    ...[...bars, 0.985].flatMap((t) =>
      beam(at(inner[0], y[0] + size(y) * t), at(inner[1], y[0] + size(y) * t), posts * 0.85, color),
    ),
    ...(sheet
      ? isX
        ? block(
            inner,
            [y[0] + 0.1, y[0] + size(y) * sheet],
            [c - 0.03, c + 0.03],
            mix(color, 0, 0.15),
          )
        : block(
            [c - 0.03, c + 0.03],
            [y[0] + 0.1, y[0] + size(y) * sheet],
            inner,
            mix(color, 0, 0.15),
          )
      : []),
    ...(cross
      ? [
          ...beam(at(inner[0], y[0]), at(inner[1], y[0] + size(y) * 0.5), posts * 0.5, color),
          ...beam(at(inner[1], y[0] + size(y) * 0.5), at(inner[0], y[1]), posts * 0.5, color),
        ]
      : []),
  ];
};
/** Pointed iron bars of a fence that was pushed over. */
export const bentBars = ({ x, y, z }, color = 0x453b3b) => {
  const c = x[1] - 0.6;
  return [
    ...Array.from({ length: 9 }, (_, i) => {
      const a = z[0] + 0.25 + i * (size(z) / 9);
      const lean = i < 6 ? 0.25 + i * 0.05 : 1 + (i - 6) * 0.25;
      return beam(
        [c + (i > 5 ? 0.5 : 0), y[0] + 0.15, a],
        [c - lean, y[1] - (i > 5 ? 0.6 : 0), a + (i > 5 ? 0.5 : 0)],
        0.1,
        color,
      );
    }).flat(),
    ...beam([c - 0.05, y[0] + 0.9, z[0]], [c, y[0] + 0.8, z[1] - 0.6], 0.1, color),
    ...beam([c - 0.15, y[0] + 3.2, z[0]], [c - 0.1, y[0] + 3.2, mid(z)], 0.1, color),
  ];
};
/** Half of the wooden road bridge that broke in its middle: it is whole at -x and ends in splinters at +x. */
export function brokenRoadBridge() {
  const wood = 0x565d6b;
  const next = chance(9);
  const X = [-31, -23.6, -16.4, -9.1];
  return [
    ...[-4.2, 4.2].flatMap((z) => [
      ...beam([-34.5, 7, z], [-9, 7, z], 0.75, wood),
      ...beam([-9, 7, z], [-3.6, 5.6, z], 0.7, wood),
      ...beam([-34.4, 7.5, z], [-26, 7.5, z], 0.6, SNOW, 0.2),
      ...X.flatMap((x) => post(x, z, [6, 8.7], 0.35, wood)),
      ...X.slice(1).flatMap((x, i) => [
        ...beam([X[i], 8.5, z], [x, 8.5, z], 0.14, wood),
        ...beam([X[i], 7.6, z], [x, 7.9, z], 0.1, wood),
      ]),
      ...beam([-9.1, 8.5, z], [-1.6, 5.4, z * 1.2], 0.14, wood),
    ]),
    ...[-2.8, 0, 2.8].flatMap((z) => [
      ...beam([-31, 4.7, z], [-9.1, 4.7, z], 0.8, wood),
      ...beam([-23.6, -6.2, z], [-9.1, 4.6, z], 0.6, wood),
      ...post(-23.6, z, [-10.5, 6.6], 0.8, wood),
      ...post(-16.4, z, [-1, 6.6], 0.7, wood),
      ...beam([-9.1, 4.8, z], [-2.8, 2 + next(), z * 1.1], 0.55, wood),
      ...beam([-9, 6.4, z], [-0.5 + next() * 2, 4.4 - next() * 2, z * 1.2], 0.45, wood),
    ]),
    ...[
      [-23.6, -6.3],
      [-23.6, -0.9],
      [-16.4, -0.9],
    ].flatMap(([x, y]) => beam([x, y, -3.7], [x, y, 3.7], 0.8, wood)),
    ...beam([-23.6, -6, -2.6], [-23.6, -1, 2.6], 0.35, wood),
    ...beam([-23.6, -6, 2.6], [-23.6, -1, -2.6], 0.35, wood),
    ...X.flatMap((x) => beam([x, 6.2, -5.8], [x, 6.2, 5.8], 0.7, wood)),
    ...block([-34.2, -23.4], [7, 7.2], [-3.9, 3.9], 0x737b88),
    ...block([-13.4, -4.6], [6.9, 7.1], [-3.9, 3.9], 0x737b88),
    ...steps(-23.2, -13.5, 0.62).flatMap(([a], i) =>
      i % 4 === 3
        ? []
        : [
            ...block(
              [a, a + 0.42],
              [6.95, 7.1],
              [-3.9, -0.6 - next() * 1.2],
              mix(wood, 0xffffff, 0.12),
            ),
            ...block(
              [a, a + 0.42],
              [6.95, 7.1],
              [0.6 + next() * 1.4, 3.9],
              mix(wood, 0xffffff, 0.08),
            ),
          ],
    ),
    ...beam([-4, 5.6, -3.6], [-3.4, -1, 3.2], 0.8, wood),
    ...Array.from({ length: 12 }, (_, i) =>
      beam(
        [-4.6, 6.4 - next() * 2, -4 + i * 0.7],
        [-0.6 + next() * 2.4, 3 + next() * 2.4, -5 + i * 0.9],
        0.16,
        mix(wood, 0xffffff, 0.1),
        0.09,
      ),
    ).flat(),
    ...drift({ x: [-9, -4.4], y: [7, 7.3], z: [-4, -1.6] }, 3),
  ];
}
/** The end of a hanging bridge that fell: posts at the edge, and boards that hang down the cliff. */
export function fallenHangingBridge() {
  const wood = 0x4c443f;
  const path = [
    [50, -0.5],
    [47, 0.8],
    [43.4, 0.8],
    [40.6, -0.8],
    [37, -2.2],
    [35, -3],
    [34.6, -5],
    [34.3, -16.5],
  ];
  const ropes = [-0.8, 0.8].flatMap((z) =>
    path
      .slice(1)
      .flatMap((p, i) => beam([path[i][0], path[i][1], z], [p[0], p[1], z], 0.12, 0x332d2a)),
  );
  return [
    ...ropes,
    ...path.slice(1).flatMap((p, i) => {
      const q = path[i];
      const long = Math.hypot(p[0] - q[0], p[1] - q[1]);
      const count = Math.max(1, Math.round(long / (i > 5 ? 0.95 : 0.55)));
      return Array.from({ length: count }, (_, k) =>
        along([q[0], q[1], 0], [p[0], p[1], 0], (k + 0.5) / count),
      ).flatMap(([x, y]) =>
        beam([x, y, -0.95], [x, y, 0.95], 0.3, i > 5 ? mix(wood, 0, 0.25) : 0x6a625d, 0.08),
      );
    }),
    ...[-1.1, 1.1].flatMap((z) => [
      ...beam([43.3, 0.6, z], [43.7, 3.9, z * 1.2], 0.24, wood),
      ...beam([43.7, 0.6, z], [43.1, 3.9, z * 1.2], 0.24, wood),
      ...beam([43.4, 0.8, z], [46.2, -7.2, z], 0.24, wood),
      ...beam([43.5, 2.8, z * 1.1], [40, -0.9, z], 0.08, 0x332d2a),
      ...beam([43.5, 2.8, z * 1.1], [45.4, 0.8, z], 0.08, 0x332d2a),
      ...[45, 46.8].flatMap((x) => post(x, z * 0.8, [-2.6, 0.8], 0.18, wood)),
    ]),
  ];
}
/** Falling water: a sheet that bends over an edge, with paler streaks. The top is at +z. */
export function bentFall({ x } = { x: [-3.1, 3.1] }) {
  const water = 0x2d5b75;
  const line = [
    [5, 6, 1.7],
    [2.8, 6, 1.7],
    [0.8, 5, 0.6],
    [-1.2, 3.5, -1],
    [-3, 0.2, -3],
    [-4.6, -4, -5.5],
    [-5.2, -6.2, -6.3],
  ];
  const inner = [
    [5, 1.7],
    [2.6, 1.6],
    [1.7, 0.4],
    [0.9, -1],
    [0, -3],
    [-0.9, -5.4],
    [-1.1, -6.2],
  ];
  const sheet = (span, up, color) =>
    line.slice(1).flatMap(([z, y], i) => {
      const [z0, y0] = line[i];
      const [a0, b0] = inner[i];
      const [a1, b1] = inner[i + 1];
      return between(
        [
          [span[0], b0, a0],
          [span[1], b0, a0],
          [span[1], b1, a1],
          [span[0], b1, a1],
        ],
        [
          [span[0], y0 + up, z0 - up],
          [span[1], y0 + up, z0 - up],
          [span[1], y + up, z - up],
          [span[0], y + up, z - up],
        ],
        { sides: color },
      );
    });
  return [
    ...sheet(x, 0, water),
    ...[0.12, 0.38, 0.62, 0.84].flatMap((t, i) =>
      sheet([x[0] + t * size(x), x[0] + (t + 0.07) * size(x)], 0.12, i % 2 ? 0xa9c4d0 : 0x6f9bb0),
    ),
  ];
}
export const foam = ({ x, y, z }, seed = 2) => {
  const next = chance(seed);
  const count = Math.max(3, Math.round(Math.max(size(x), size(z)) / 1.6));
  return Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count;
    const isX = size(x) > size(z);
    const [a, b] = [isX ? x[0] + t * size(x) : mid(x), isX ? mid(z) : z[0] + t * size(z)];
    const r = [
      (isX ? size(x) / count : size(x)) * 0.62,
      (isX ? size(z) : size(z) / count) * 0.6,
    ].map((v) => v * (0.75 + next() * 0.4));
    return drift(
      {
        x: [a - r[0], a + r[0]],
        y: [y[0], y[0] + size(y) * (0.55 + 0.45 * next())],
        z: [b - r[1], b + r[1]],
      },
      i + seed,
    );
  }).flat();
};
/** The end of a tunnel under a square front of concrete, open at -z. */
export function tunnelMouth() {
  const dark = 0x35423f;
  const pale = 0x58625f;
  const arch = (w, top) => [
    [-w, 0],
    [-w, top - w * 0.75],
    [-w * 0.42, top],
    [w * 0.42, top],
    [w, top - w * 0.75],
    [w, 0],
  ];
  const hole = arch(4.1, 11);
  const outer = arch(5.3, 12.3);
  const strip = (from, to, a, b, color) =>
    a.slice(1).flatMap((p, i) =>
      between(
        [a[i], p, b[i + 1], b[i]].map(([x, y]) => [x, y, from]),
        [a[i], p, b[i + 1], b[i]].map(([x, y]) => [x, y, to]),
        { sides: color, lid: color, bottom: color },
      ),
    );
  return [
    ...[-1, 1].flatMap((s) => [
      ...block(s < 0 ? [-12.4, -5.2] : [5.2, 12.4], [0, 17], [-5.4, -4.9], dark),
      ...block(s < 0 ? [-12.4, -5.2] : [5.2, 12.4], [0, 4], [-5.9, -4.9], pale),
    ]),
    ...block([-5.3, 5.3], [12.2, 17], [-5.4, -4.9], dark),
    ...wall(
      'z',
      [-5.4, -4.9],
      [
        [-5.3, 9],
        [-2, 12.3],
        [-5.3, 12.3],
      ],
      dark,
    ),
    ...wall(
      'z',
      [-5.4, -4.9],
      [
        [5.3, 9],
        [2, 12.3],
        [5.3, 12.3],
      ],
      dark,
    ),
    ...block([-12.4, 12.4], [17, 19.5], [-6, 11.4], pale, { lid: SNOW }),
    ...strip(-6.3, -5, hole, outer, pale),
    ...strip(-5, 16.4, arch(4.3, 11.3), arch(4.7, 11.8), dark),
  ];
}
/** A pylon of three legs with two arms for its lines. */
export function threeLegPylon() {
  const rust = 0x6a5044;
  const foot = [
    [1.1, 0],
    [-0.8, 1.1],
    [-0.8, -1.1],
  ];
  const legs = foot.map(([x, z]) => [
    [x, -1.5, z],
    [x * 0.5, 23, z * 0.5],
  ]);
  return [
    ...legs.flatMap(([a, b]) => beam(a, b, 0.3, rust)),
    ...legs.flatMap((leg, i) => lattice(leg, legs[(i + 1) % 3], 13, 0.12, rust)),
    ...beam([0, 25.3, -3.6], [0, 25.3, 3.6], 0.3, rust),
    ...beam([0, 23.6, -3.2], [0, 23.6, 3.2], 0.26, rust),
    ...beam([0, 22.6, -2], [0, 22.6, 2], 0.2, rust),
    ...beam([0, 23, 0], [0, 25.8, 0], 0.24, rust),
    ...beam([-2.2, 25.3, 0], [2.2, 25.3, 0], 0.26, rust),
    ...[-1, 1].flatMap((s) => [
      ...beam([0, 23.6, 0], [0, 25.3, s * 1.6], 0.14, rust),
      ...[1.7, 2.7].flatMap((z) =>
        tube([0, 23.7, s * z], [0, 24.7, s * z], 0.22, 0.16, 6, 0x2c2826),
      ),
    ]),
  ];
}
/** Boards nailed across an opening. */
export const nailedBoards = ({ x, y, z }, color = 0x57504a, seed = 3) => {
  const next = chance(seed);
  const isX = size(x) > size(z);
  const [u, v] = isX ? [x, z] : [z, x];
  return steps(y[0] + 0.3, y[1] - 0.1, 0.62).flatMap(([h]) => {
    const [a, b] = [u[0] + next() * 0.3 * size(u), u[1] - next() * 0.3 * size(u)];
    const at = v[0] + size(v) * (0.3 + next() * 0.4);
    const spot = (s, up) => (isX ? [s, h + up, at] : [at, h + up, s]);
    return beam(spot(a, (next() - 0.5) * 0.5), spot(b, (next() - 0.5) * 0.5), 0.09, color, 0.28);
  });
};
/** A shelf of pipes with tyres on it. */
export const tyreRack = ({ x, y, z }) => {
  const steel = 0x46423f;
  return [
    ...x.flatMap((a) => z.flatMap((b) => post(a, b, y, 0.08, steel))),
    ...[0.05, 0.5, 0.95].flatMap((t) => {
      const h = y[0] + t * size(y);
      return x.flatMap((a) => beam([a, h, z[0]], [a, h, z[1]], 0.07, steel));
    }),
    ...[0.08, 0.53].flatMap((t) =>
      [0.25, 0.62].flatMap((s) => {
        const a = x[0] + s * size(x);
        const h = y[0] + t * size(y) + 0.5;
        return [
          ...tube([a, h, mid(z)], [a + 0.24, h, mid(z)], 0.5, 0.5, 9, 0x1d1d1d),
          ...tube([a - 0.01, h, mid(z)], [a + 0.25, h, mid(z)], 0.26, 0.26, 8, 0x3b3734),
        ];
      }),
    ),
  ];
};
/** A long tub of metal. */
export const trough = ({ x, y, z }, color = 0x5d524b) => {
  const loop = (k, h) =>
    [
      [-1, -0.6],
      [-0.75, -1],
      [0.75, -1],
      [1, -0.6],
      [1, 0.6],
      [0.75, 1],
      [-0.75, 1],
      [-1, 0.6],
    ].map(([a, b]) => [mid(x) + (a * k * size(x)) / 2, h, mid(z) + (b * k * size(z)) / 2]);
  return [
    ...between(loop(0.84, y[0]), loop(1, y[1]), { sides: color, lid: mix(color, 0, 0.45) }),
    ...between(loop(1.02, y[1] - 0.09), loop(1.02, y[1] - 0.02), {
      sides: mix(color, 0xffffff, 0.12),
      lid: mix(color, 0, 0.45),
    }),
  ];
};
/** Vents on a roof: round with a hood, or square with a grid. */
export const roundVent = ({ x, y, z }, color = 0x4a4e56) => {
  const c = [mid(x), mid(z)];
  const r = size(x) / 2;
  const at = (k, t) => ring(8, y[0] + t * size(y), r * k, 0, c);
  return [
    ...block(x, [y[0], y[0] + size(y) * 0.14], z, 0x4f3b36),
    ...between(at(0.45, 0.14), at(0.45, 0.45), { sides: mix(color, 0, 0.2) }),
    ...between(at(0.72, 0.42), at(0.78, 0.66), { sides: color }),
    ...between(at(0.78, 0.66), at(0.3, 1), { sides: mix(color, 0xffffff, 0.08) }),
  ];
};
export const squareVent = ({ x, y, z }, color = 0x4a4e56) => [
  ...block(x, [y[0], y[0] + 0.14], z, color),
  ...block([x[0] + 0.1, x[1] - 0.1], y, [z[0] + 0.1, z[1] - 0.1], color),
  ...[front(z[1] - 0.1), rear(z[0] + 0.1)].flatMap((face) =>
    onWall(face, [x[0] + 0.25, x[1] - 0.25], [y[0] + 0.3, y[1] - 0.2], 0.03, 0x2e2422),
  ),
  ...[left(x[0] + 0.1), right(x[1] - 0.1)].flatMap((face) =>
    onWall(face, [z[0] + 0.25, z[1] - 0.25], [y[0] + 0.3, y[1] - 0.2], 0.03, 0x2e2422),
  ),
];
/** A post that forks under a boardwalk. */
export const forkedPost = ({ x, y, z }, color = 0x7a5041) => [
  ...beam([mid(x), y[0], mid(z)], [mid(x), y[1], mid(z)], 0.2, color),
  ...z.flatMap((b) => beam([mid(x), y[0] + size(y) * 0.6, mid(z)], [mid(x), y[1], b], 0.14, color)),
];
/** A lamp on a pole: the head looks along `way`. */
export const yardLamp = ([x, y, z], high, way = [1, 0]) => [
  ...beam([x, y, z], [x, y + high, z], 0.12, 0x3f3a3a),
  ...beam([x, y + high, z], [x + way[0] * 0.9, y + high + 0.35, z + way[1] * 0.9], 0.09, 0x3f3a3a),
  ...beam(
    [x + way[0] * 0.7, y + high + 0.2, z + way[1] * 0.7],
    [x + way[0] * 1.3, y + high + 0.45, z + way[1] * 1.3],
    0.34,
    0x4b4746,
    0.16,
  ),
];

/** The front of a small gable of posts, with boards beside a doorway. */
export const gableFrame = ({ x, y, z }, color = 0x4d4238) => {
  const c = mid(z);
  const eaves = y[0] + size(y) * 0.6;
  return [
    ...x.flatMap((a, i) => post(a + (i ? -0.12 : 0.12), c, [y[0], eaves], 0.2, color)),
    ...beam([x[0], eaves, c], [x[1], eaves, c], 0.2, color),
    ...x.flatMap((a) => beam([a, eaves, c], [mid(x), y[1] - 0.08, c], 0.18, color)),
    ...post(mid(x), c, [eaves, y[1] - 0.1], 0.14, color),
    ...[x[0] + 0.2, x[1] - 1].flatMap((a) =>
      steps(a, a + 0.8, 0.27).flatMap(([p, q]) =>
        block(
          [p, q - 0.03],
          [y[0] + 0.15, eaves],
          [c - 0.05, c + 0.05],
          mix(color, 0xffffff, 0.08),
        ),
      ),
    ),
  ];
};
