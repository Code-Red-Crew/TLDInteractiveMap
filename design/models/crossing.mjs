import {
  onWall,
  beam,
  between,
  block,
  COLORS,
  mid,
  mix,
  moved,
  plate,
  rail,
  size,
  stairs,
  steps,
  swung,
  tip,
  tube,
  wall,
} from './kit.mjs';
import { boxAt, prisonWall, watchTower, wallPanel } from './prison.mjs';

// The prison as survivors find it, the ore works and the railway of the passes that the expansions add, drawn by hand.

const SNOW = COLORS.snowBlue;
const WALL = 0x3a4150;
const STONE = 0x66727e;
const WOOD = 0x5d5046;
const PLANK = 0x6d5a58;
const BLACK = 0x25262a;

/** A mast of red lattice with lamps on two cross arms. */
export const lampMast = ([x, z], [y0, y1]) => {
  const c = 0x7a4436;
  const w = 0.75;
  return [
    ...[-1, 1].flatMap((a) =>
      [-1, 1].flatMap((b) =>
        beam([x + a * w, y0, z + b * w], [x + a * w * 0.7, y1, z + b * w * 0.7], 0.14, c),
      ),
    ),
    ...steps(y0, y1, 2).flatMap(([a, b], i) =>
      [-1, 1].flatMap((s) => [
        ...beam([x - w * s, a, z + w * s], [x + w * s, b, z + w * s], 0.08, c),
        ...beam(
          [x + w * s, a, z - w * s],
          [x + w * s, b, z + w * s],
          0.08,
          mix(c, 0, 0.1 * (i % 2)),
        ),
      ]),
    ),
    ...[0, 1.1].flatMap((h) => [
      ...beam([x - 2.4, y1 + h, z], [x + 2.4, y1 + h, z], 0.14, c),
      ...beam([x, y1 + h, z - 2.4], [x, y1 + h, z + 2.4], 0.14, c),
    ]),
    ...[-2.2, -1.2, 1.2, 2.2].flatMap((u) => [
      ...block([x + u - 0.2, x + u + 0.2], [y1 - 0.6, y1 - 0.1], [z - 0.2, z + 0.2], 0x4d5358),
      ...block([x - 0.2, x + 0.2], [y1 - 0.6, y1 - 0.1], [z + u - 0.2, z + u + 0.2], 0x4d5358),
    ]),
  ];
};
/** The gate house with its tower and the wall between them. */
export const gateWithTower = () => [
  ...boxAt([-8.6, 2.5], [8.4, 4.4], -20, [0, 1.9], 0x343a45),
  ...boxAt([-8.6, 2.5], [8, 4], -20, [1.9, 9.4], WALL),
  ...[-0.98, -0.36, 0.36, 0.98].flatMap((u) =>
    boxAt(
      [-8.6 + Math.cos(-0.35) * u * 3.9, 2.5 + Math.sin(-0.35) * u * 3.9],
      [0.7, 4.3],
      -20,
      [1.9, 9.4],
      STONE,
    ),
  ),
  ...boxAt([-8.6, 2.5], [8.9, 4.9], -20, [9.3, 9.8], STONE, SNOW),
  ...[-0.9, -0.54, -0.18, 0.18, 0.54, 0.9].flatMap((u) =>
    boxAt(
      [-8.6 + Math.cos(-0.35) * u * 4.4, 2.5 + Math.sin(-0.35) * u * 4.4],
      [0.9, 4.9],
      -20,
      [9.8, 10.3],
      STONE,
      SNOW,
    ),
  ),
  ...prisonWall([
    [-4.4, 1.3],
    [3.6, -1.3],
  ]),
  ...watchTower([7.1, -1], -17, { base: 4.4, roof: 8.8, tall: 15.8 }),
  ...prisonWall([
    [10.2, 2.2],
    [12.4, 7],
  ]),
  ...boxAt([-6.3, 5.3], [1.6, 0.4], -20, [1.7, 4.3], 0x5b4437),
];
/** The bus of the prison without its wheels, which lie beside it as things of their own. Its nose is at +x. */
export const coach = ({ paint = 0x3f5666, snow = true } = {}) => {
  const dark = mix(paint, 0, 0.35);
  const black = 0x23282b;
  const pane0 = 0x78909a;
  const Z = 1.27;
  const [back, front] = [-6.1, 4.1];
  const face = (z) => ({ axis: 'z', at: z, way: Math.sign(z) });
  const windows = steps(back + 0.35, 2.9, 0.93);
  return [
    // The body: skirt, sides and a roof with sloping edges.
    ...block([back, front], [0.45, 2.1], [-Z, Z], paint),
    ...block([back, front], [2.1, 3], [-Z + 0.05, Z - 0.05], dark),
    ...block([back, front], [3, 3.35], [-Z, Z], paint),
    ...block([back, front], [3.35, 3.8], [-Z, Z], paint, {
      top: { x: [back + 0.15, front - 0.15], z: [-0.85, 0.85] },
      lid: snow ? SNOW : paint,
    }),
    ...(snow
      ? block([back + 0.2, front - 0.2], [3.8, 3.98], [-0.8, 0.8], SNOW, {
          top: { x: [back + 0.45, front - 0.45], z: [-0.55, 0.55] },
        })
      : []),
    ...[-Z, Z].flatMap((z) => [
      ...windows.flatMap(([a, b], i) => [
        ...onWall(face(z), [a + 0.05, b - 0.05], [2.14, 2.96], 0.03, i % 3 ? black : pane0),
        ...onWall(face(z), [a - 0.03, a + 0.05], [2.1, 3], 0.05, paint),
      ]),
      ...[1.35, 1.95].flatMap((y) =>
        onWall(face(z), [back, front], [y - 0.05, y + 0.05], 0.05, dark),
      ),
      // The arches over the wheels.
      ...onWall(face(z), [-3.75, -2.45], [0.45, 1.2], 0.03, black),
    ]),
    // The way in at the front and the open door at the back.
    ...onWall(face(Z), [3.05, 3.85], [0.5, 2.95], 0.06, black),
    ...block([back - 0.03, back], [0.75, 2.9], [-0.42, 0.42], black),
    ...block([back - 0.05, back], [2.15, 2.9], [0.55, 1.12], pane0),
    ...block([back - 0.05, back], [2.15, 2.9], [-1.12, -0.55], pane0),
    ...block([front, front + 0.05], [2.15, 2.95], [-1.1, -0.05], pane0),
    ...block([front, front + 0.05], [2.15, 2.95], [0.05, 1.1], pane0),
    ...[-0.95, -0.6, 0.6, 0.95].flatMap((z) =>
      block([front, front + 0.07], [3.1, 3.22], [z - 0.08, z + 0.08], 0xa8643a),
    ),
    // The nose with its grille, lights and bumper.
    ...block([front, 5.75], [0.75, 1.75], [-1.02, 1.02], paint, {
      top: { x: [front, 5.65], z: [-0.92, 0.92] },
    }),
    ...block([front, 5.65], [1.75, 2.1], [-0.92, 0.92], paint, {
      top: { x: [front, 5.4], z: [-0.7, 0.7] },
      lid: snow ? SNOW : paint,
    }),
    ...block([5.75, 5.8], [0.85, 1.7], [-0.55, 0.55], black),
    ...[-0.78, 0.78].flatMap((z) =>
      block([5.75, 5.82], [1.1, 1.38], [z - 0.17, z + 0.17], 0xc9c4b0),
    ),
    ...[-1.03, 1.03].flatMap((z) => onWall(face(z), [4.35, 5.45], [0.75, 1.3], 0.03, black)),
    ...block([5.75, 5.95], [0.45, 0.75], [-1.22, 1.22], black),
    ...block([back - 0.15, back], [0.45, 0.68], [-1.2, 1.2], black),
    ...[-1, 1].flatMap((s) => [
      ...beam([4.15, 2.5, s * 1.2], [4.5, 2.6, s * 1.55], 0.05, black),
      ...block([4.45, 4.55], [2.3, 2.75], [s * 1.55 - 0.12, s * 1.55 + 0.12], black),
    ]),
  ];
};
/** The garage at the wall with a bus under its roof. */
export const busGarage = () => [
  ...block([-10.2, 8], [0, 3], [-5.4, 3.4], 0x565c5a),
  ...block([-10.1, 7.9], [3, 9], [-5.3, 3.3], WALL),
  ...block([-10.5, 8.3], [9, 9.5], [-5.7, 3.7], STONE, { lid: SNOW }),
  ...block([-9.4, -7.4], [9.5, 10.8], [-1.6, 0.6], STONE, { lid: SNOW }),
  ...[-10.2, 7.95].flatMap((x) =>
    [-3.2, 0.3].flatMap((z) => block([x, x + 0.1], [6.3, 7.4], [z, z + 2.8], COLORS.glass)),
  ),
  ...prisonWall(
    [
      [-11.3, -6.7],
      [10.6, -6.7],
      [12.4, -5.7],
    ],
    0.4,
    8,
  ),
  ...plate([-6.6, 7.9], [3.3, 8.1], [6.9, 7.4], 0.35, WOOD, SNOW),
  ...[-6.3, 0.4, 7.6].flatMap((x) => [
    ...block([x - 0.14, x + 0.14], [0, 7.4], [6.3, 6.58], WOOD),
    ...beam([x, 6.4, 6.4], [x, 7.5, 5.2], 0.14, WOOD),
  ]),
  ...moved(swung(coach(), -Math.PI / 2), [3.6, 2.55, 3.2]).filter(({ p }) =>
    p.some(([, , z]) => z > 3.3),
  ),
];
/** A bus that ran against a barrier of concrete. */
export const busAtBarrier = () => [
  ...coach(),
  ...moved(
    swung(
      [
        ...block([-2.6, 2.6], [0, 0.35], [-0.35, 0.35], 0x5a5f62),
        ...block([-2.6, 2.6], [0.35, 0.95], [-0.17, 0.17], 0x5a5f62, { lid: SNOW }),
      ],
      -0.13,
    ),
    [-2, 0, -2.95],
  ),
];
/** A tower where the wall turns; `walls` are its lines in the plan. */
export const towerOnWall = ({ at = [1, -0.9], degrees = 0, walls = [], roof = 6.9 } = {}) => [
  ...watchTower(at, degrees, { base: 4, roof, tall: 15.9 }),
  ...walls.flatMap((line) => prisonWall(line)),
  ...boxAt([at[0], at[1] + 2], [1.3, 0.3], degrees, [1.5, 4.4], 0x5b4437),
];
/** A wall that broke down on both sides, on its foot. */
export const brokenWall = (room) =>
  wallPanel(room, {
    broken: [
      [0.02, 0],
      [0.98, 0],
      [0.95, 0.35],
      [0.84, 0.72],
      [0.7, 1],
      [0.32, 1],
      [0.12, 0.7],
      [0.06, 0.3],
    ],
  });
export const brokenPillar = ({ x, y, z }) => {
  const foot = y[0] + 2;
  return [
    ...block(x, [y[0], foot], z, STONE),
    ...block(
      [x[0] + 0.12, x[1] - 0.12],
      [foot, y[1] - 0.5],
      [z[0] + 0.08, z[1] - 0.08],
      mix(STONE, 0, 0.06),
    ),
    ...block(
      [x[0] + 0.2, x[1] - 0.45],
      [y[1] - 0.5, y[1]],
      [z[0] + 0.12, z[1] - 0.12],
      mix(STONE, 0, 0.25),
    ),
    ...block(
      [x[0] + 0.12, x[0] + 0.6],
      [y[1] - 2.4, y[1] - 1.4],
      [z[1] - 0.1, z[1] - 0.02],
      0x474e55,
    ),
  ];
};
/** The snow that lies on each floor of a house that burned down. */
export const snowOnFloors = (sheets) =>
  sheets.flatMap(([x, y, z]) => block(x, [y - 0.14, y + 0.06], z, SNOW));

/** A loading tower for ore: a wooden house on four legs with a black funnel under it. */
export const oreTower = () => {
  const [z0, z1] = [-2.8, 3.9];
  const x = 3.7;
  const zs = [z0 + 0.3, z1 - 0.3];
  return [
    ...[-x, x].flatMap((a) =>
      zs.flatMap((z) => [
        ...block([a - 0.4, a + 0.4], [0, 5.6], [z - 0.4, z + 0.4], 0x5b5a56),
        ...block([a - 0.26, a + 0.26], [5.6, 11.6], [z - 0.26, z + 0.26], WOOD),
      ]),
    ),
    ...[-x, x].flatMap((a) => [
      ...beam([a, 5, zs[0]], [a, 9, zs[1]], 0.2, WOOD),
      ...beam([a, 9, zs[0]], [a, 5, zs[1]], 0.2, WOOD),
      ...beam([a, 5, zs[0]], [a, 5, zs[1]], 0.24, WOOD),
    ]),
    ...zs.flatMap((z) => [
      ...beam([-x, 9.2, z], [x, 9.2, z], 0.24, WOOD),
      ...beam([-x, 9.4, z], [-1, 11.5, z], 0.18, WOOD),
      ...beam([x, 9.4, z], [1, 11.5, z], 0.18, WOOD),
    ]),
    ...between(
      [
        [-0.6, 7.4, 0],
        [0.6, 7.4, 0],
        [0.6, 7.4, 1.1],
        [-0.6, 7.4, 1.1],
      ],
      [
        [-2.6, 11.6, z0 + 0.6],
        [2.6, 11.6, z0 + 0.6],
        [2.6, 11.6, z1 - 0.6],
        [-2.6, 11.6, z1 - 0.6],
      ],
      { sides: BLACK },
    ),
    ...block([-3.9, 3.9], [11.6, 18], [z0, z1], PLANK),
    ...[-3.92, 3.82].flatMap((a) =>
      [z0, z1 - 0.2].flatMap((z) => block([a, a + 0.12], [11.6, 18], [z, z + 0.2], WOOD)),
    ),
    ...[12.6, 14.6, 17.8].flatMap((y) => [
      ...block([-3.98, 3.98], [y, y + 0.2], [z0 - 0.06, z1 + 0.06], WOOD),
    ]),
    ...[-2.8, 0.9].flatMap((a) =>
      [z0 - 0.05, z1 - 0.03].flatMap((z) =>
        block([a, a + 1.9], [16.6, 17.3], [z, z + 0.08], COLORS.glass),
      ),
    ),
    ...wall(
      'x',
      [-3.9, 3.9],
      [
        [z0, 18],
        [z1, 18],
        [z1 - 0.9, 20.2],
        [mid([z0, z1]), 21.9],
        [z0 + 0.9, 20.2],
      ],
      PLANK,
    ),
    ...plate([-4.1, 4.1], [z0 - 0.3, 17.9], [z0 + 0.95, 20.4], 0.22, WOOD, SNOW),
    ...plate([-4.1, 4.1], [z0 + 0.95, 20.4], [mid([z0, z1]), 22.1], 0.22, WOOD, SNOW),
    ...plate([-4.1, 4.1], [z1 + 0.3, 17.9], [z1 - 0.95, 20.4], 0.22, WOOD, SNOW),
    ...plate([-4.1, 4.1], [z1 - 0.95, 20.4], [mid([z0, z1]), 22.1], 0.22, WOOD, SNOW),
    ...block([-4, 4.9], [13.9, 14.1], [z1, 5.5], WOOD, { lid: 0x7d6a60 }),
    ...rail([-4, 14.1, 5.4], [4.9, 14.1, 5.4], 1.1, WOOD, { every: 1.4 }),
    ...block([1.6, 2.8], [14.1, 16.3], [z1 - 0.02, z1 + 0.06], 0x4b423d),
  ];
};
/** The covered way on two trestles in which the ore came down. */
export const oreWay = ({ from = [-18.1, 13.5], to = [15, 6.5], posts = [-5.1, 8.8] } = {}) => {
  const y = (x) => from[1] + ((to[1] - from[1]) * (x - from[0])) / (to[0] - from[0]);
  const loop = (x) => [
    [x, y(x) - 1.6, -1.25],
    [x, y(x) - 1.6, 1.25],
    [x, y(x) + 1.6, 1.25],
    [x, y(x) + 1.6, -1.25],
  ];
  return [
    ...between(loop(from[0]), loop(to[0]), { sides: PLANK }),
    ...steps(from[0], to[0], 4.7).flatMap(([a]) =>
      [-1.32, 1.32].flatMap((z) => beam([a, y(a) - 1.75, z], [a, y(a) + 1.8, z], 0.22, WOOD, 0.14)),
    ),
    ...[-1.7, 1.65].flatMap((h) =>
      [-1.32, 1.32].flatMap((z) =>
        beam([from[0], y(from[0]) + h, z], [to[0], y(to[0]) + h, z], 0.16, WOOD),
      ),
    ),
    ...steps(from[0] + 2, to[0] - 2, 4.7).flatMap(([a]) =>
      [-1.28, 1.26].flatMap((z) =>
        block([a, a + 0.6], [y(a) - 0.1, y(a) + 0.6], [z - 0.03, z + 0.05], 0x34363a),
      ),
    ),
    ...posts.flatMap((x) => [
      ...[-1.3, 1.3].flatMap((z) => [
        ...block([x - 0.25, x + 0.25], [-0.9, 1], [z - 0.3, z + 0.3], 0x4a6068),
        ...block([x - 0.15, x + 0.15], [1, y(x) - 1.6], [z - 0.15, z + 0.15], WOOD),
      ]),
      ...steps(1, y(x) - 1.8, 3).flatMap(([a, b]) => [
        ...beam([x, a, -1.3], [x, b, 1.3], 0.12, 0x5b4038),
        ...beam([x, a, 1.3], [x, b, -1.3], 0.12, 0x5b4038),
        ...beam([x, b, -1.5], [x, b, 1.5], 0.16, WOOD),
      ]),
    ]),
  ];
};
/** The iron bunker into which the way leads, with a wooden end. */
export const oreBunker = () => {
  const c = 0x4b585d;
  return [
    ...wall(
      'z',
      [-2.3, 2.3],
      [
        [16.2, 2.4],
        [25.2, 2.4],
        [25.2, 9.7],
        [23.3, 10.5],
        [23.2, 11.6],
        [20, 12.9],
        [16.2, 12.9],
      ],
      c,
    ),
    ...block([25.1, 27.6], [2.4, 9.3], [-3.3, 3.3], mix(c, 0, 0.08), { lid: mix(c, 0, 0.3) }),
    ...block([19, 24], [12.4, 12.95], [-2, 2], BLACK),
    ...block([14, 16.3], [1, 9.6], [-2.05, 2.05], PLANK),
    ...[-2.05, 1.95].flatMap((z) => block([14.8, 16], [5, 7.4], [z - 0.02, z + 0.12], 0x2c2e31)),
    ...between(
      [
        [13.3, 9.1, -2.3],
        [13.3, 9.1, 2.3],
        [16.3, 10.4, 2.3],
        [16.3, 10.4, -2.3],
      ],
      [
        [13.3, 9.3, -2.3],
        [13.3, 9.3, 2.3],
        [16.3, 10.6, 2.3],
        [16.3, 10.6, -2.3],
      ],
      { sides: WOOD, lid: SNOW },
    ),
  ];
};
export const oreBunkerSnow = () => [
  ...block([16.3, 19], [12.9, 13.15], [-2.2, 2.2], SNOW),
  ...tip(
    [
      [25.2, 9.3, -3],
      [27.4, 9.3, -3],
      [27.4, 9.3, -1.2],
      [25.2, 9.3, -1.2],
    ],
    [25.6, 9.9, -2.6],
    SNOW,
  ),
  ...tip(
    [
      [25.2, 9.3, 1],
      [27.4, 9.3, 1],
      [27.4, 9.3, 3],
      [25.2, 9.3, 3],
    ],
    [25.6, 10, 2.6],
    SNOW,
  ),
];
/** A halt of the railway: a green house on a platform of concrete. */
export const railStation = () => {
  const green = 0x66704d;
  const [z0, z1] = [-1.8, 4.6];
  const ridge = mid([z0, z1]);
  return [
    ...wall(
      'z',
      [-5.8, -3],
      [
        [-13, 0],
        [13.3, 0],
        [13.3, 0.9],
        [6.4, 1.95],
        [-13, 1.95],
      ],
      0x3f4143,
      0x4b4d50,
    ),
    ...wall(
      'x',
      [-13, -10.2],
      [
        [-3, 0],
        [3.2, 0],
        [3.2, 0.3],
        [-3, 1.95],
      ],
      0x3f4143,
    ),
    ...rail([-13, 1.95, -5.7], [6.4, 1.95, -5.7], 1, 0x8d7f72, { every: 0.9 }),
    ...block([-7.2, 6.7], [0, 1.9], [z0 - 0.1, z1 + 0.1], 0x7e8084),
    ...block([-7, 6.5], [1.9, 5.7], [z0, z1], green),
    ...block([-7.05, 6.55], [1.9, 2.15], [z0 - 0.05, z1 + 0.05], 0x5a4a40),
    ...[-7.05, 6.5].flatMap((x) =>
      wall(
        'x',
        [x, x + 0.05],
        [
          [z0, 5.7],
          [z1, 5.7],
          [ridge, 7.7],
        ],
        green,
      ),
    ),
    ...plate([-7.8, 7.2], [z1 + 0.9, 5.4], [ridge, 7.95], 0.2, 0x5a4a40, SNOW),
    ...plate([-7.8, 7.2], [-4.4, 4.7], [ridge, 7.95], 0.2, 0x5a4a40, SNOW),
    ...[-7.2, -2.6, 2, 6.6].flatMap((x) =>
      block([x - 0.1, x + 0.1], [0.85, 4.9], [-4.15, -3.95], 0x8d7f72),
    ),
    ...block([-7.2, 6.7], [1.55, 1.75], [-4.2, z0], 0x6d6056),
    ...rail([-7.2, 1.75, -4.1], [2, 1.75, -4.1], 1, 0x8d7f72, { every: 0.6 }),
    ...[
      [-5.6, -4.2],
      [-3, -1.6],
      [3.6, 5],
    ].flatMap((x) =>
      [z1, z0 - 0.08].flatMap((z) => [
        ...block([x[0] - 0.1, x[1] + 0.1], [3.1, 4.7], [z, z + 0.07], 0x8d7f72),
        ...block(x, [3.2, 4.6], [z - 0.01, z + 0.09], COLORS.glass),
      ]),
    ),
    ...[z1, z0 - 0.08].flatMap((z) => block([0.9, 2.1], [1.95, 4.5], [z, z + 0.09], 0x3e3b36)),
    ...block([4.6, 5.5], [7, 9], [ridge - 1.3, ridge - 0.5], 0x4d4844, { lid: SNOW }),
    ...tube([8.4, 0, 3], [8.4, 9, 3], 0.14, 0.11, 6, 0x5b5048),
    ...tube([-15, 0, 3], [-14.6, 9, 3], 0.14, 0.11, 6, 0x5b5048),
    ...beam([-15.3, 8, 3], [-13.9, 8, 3], 0.12, 0x5b5048),
    ...beam([7.7, 8.4, 3], [9.1, 8.4, 3], 0.12, 0x5b5048),
    ...stairs([-0.4, 0, 6.6], [-0.4, 1.9, 4.7], 1.6, 0x7e8084),
  ];
};
/** A small tank of orange boards on four legs. */
export const orangeTank = () => {
  const c = 0xa8622c;
  const w = 0x6a4335;
  const ring6 = (y, r, turn = 0) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = ((i + turn) / 6) * 2 * Math.PI;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    });
  const model = [
    ...[-1.55, 1.55].flatMap((x) =>
      [-1.55, 1.55].flatMap((z) => beam([x * 1.25, 0.2, z * 1.25], [x, 5.1, z], 0.3, w)),
    ),
    ...[-1, 1].flatMap((s) => [
      ...beam([-1.8, 1.3, s * 1.8], [1.6, 4.8, s * 1.6], 0.16, w),
      ...beam([1.8, 1.3, s * 1.8], [-1.6, 4.8, s * 1.6], 0.16, w),
      ...beam([s * 1.8, 1.3, -1.8], [s * 1.6, 4.8, 1.6], 0.16, w),
      ...beam([s * 1.8, 1.3, 1.8], [s * 1.6, 4.8, -1.6], 0.16, w),
      ...beam([-1.75, 2.6, s * 1.75], [1.75, 2.6, s * 1.75], 0.18, w),
    ]),
    ...block([-2, 2], [5.05, 5.45], [-2, 2], c, { lid: mix(SNOW, c, 0.2) }),
    ...[
      [-1.95, -1.95, 1.95, -1.95],
      [1.95, -1.95, 1.95, 1.95],
      [1.95, 1.95, -1.95, 1.95],
      [-1.95, 1.95, -1.95, -1.95],
    ].flatMap(([a, b, d, e]) => rail([a, 5.45, b], [d, 5.45, e], 0.9, w, { every: 1.1 })),
    ...between(ring6(5.45, 1.65), ring6(9.4, 1.6), { sides: c }),
    ...[6.3, 7.3, 8.9].flatMap((y) => between(ring6(y, 1.72), ring6(y + 0.14, 1.72), { sides: w })),
    ...between(ring6(8.35, 1.71), ring6(8.65, 1.71), { sides: 0x7d7a35 }),
    ...tip(ring6(9.4, 2.05), [0, 11, 0], SNOW, w),
    ...[
      [-4, 4, 2.6, 4],
      [-4, 4, -4, -2.6],
      [-4, -2.6, -2.6, 2.6],
      [2.6, 4, -2.6, 2.6],
    ].flatMap(([a, b, d, e]) =>
      steps(...(b - a > e - d ? [a, b] : [d, e]), 0.55).flatMap(([p, q], i) =>
        i % 5 === 3
          ? []
          : b - a > e - d
            ? block([p + 0.03, q - 0.04], [0.75, 0.9], [d, e], mix(w, 0xffffff, (i % 3) * 0.05))
            : block([a, b], [0.75, 0.9], [p + 0.03, q - 0.04], mix(w, 0xffffff, (i % 3) * 0.05)),
      ),
    ),
    ...[-3.6, 3.4].flatMap((s) => [
      ...block([-3.8, 3.8], [0.1, 0.75], [s, s + 0.2], mix(w, 0, 0.2)),
      ...block([s, s + 0.2], [0.1, 0.75], [-3.8, 3.8], mix(w, 0, 0.2)),
    ]),
  ];
  return swung(model, Math.PI / 4);
};
/** A leaning wall of concrete that holds a slope, in three pieces between ribs. */
export const slopeWall = ({ x, y, z }) => {
  const c = 0x515c63;
  const at = (u, v) => [x[0] + size(x) * u, y[0] + size(y) * v];
  const face = (e) => [at(1, 0), at(1, 0.97), at(0.66 - e, 0.97), at(e, 0)];
  return [
    ...steps(...z, size(z) / 2).flatMap(([a, b], i) =>
      wall('z', [a, b], face(0.07), mix(c, 0xffffff, i ? 0.04 : 0)),
    ),
    ...[z[0] + size(z) * 0.07, mid(z), z[1] - size(z) * 0.07].flatMap((m) =>
      wall(
        'z',
        [m - size(z) * 0.03, m + size(z) * 0.03],
        [at(1, 0), at(1, 1), at(0.6, 1), at(0, 0)],
        mix(c, 0, 0.12),
      ),
    ),
  ];
};
/** A long railway bridge of iron: two walls of crosses with beams over and under the track, along x. */
export const trussBridge = ({ x, y, z }, color = 0x688f92, { deckOnTop = false } = {}) => {
  const w = Math.min(6.2, size(z) / 2 - 0.4);
  const m = mid(z);
  const [low, high] = [y[0] + size(y) * 0.18, y[1] - size(y) * 0.12];
  const count = Math.max(4, Math.round(size(x) / 7));
  return [
    ...[-1, 1].flatMap((s) => [
      ...block(x, [low, low + 0.9], [m + s * w - 0.5, m + s * w + 0.5], color),
      ...block(x, [high, high + 0.9], [m + s * w - 0.5, m + s * w + 0.5], color),
      ...steps(...x, size(x) / count).flatMap(([a, b]) => [
        ...beam([a, low + 0.9, m + s * w], [a, high, m + s * w], 0.5, color),
        ...beam([a, low + 0.9, m + s * w], [b, high, m + s * w], 0.34, mix(color, 0, 0.08)),
        ...beam([a, high, m + s * w], [b, low + 0.9, m + s * w], 0.34, mix(color, 0, 0.08)),
      ]),
    ]),
    ...block(x, [low - 0.3, low + 0.2], [m - w, m + w], mix(color, 0, 0.2)),
    ...(deckOnTop
      ? block(x, [high + 0.9, y[1] - 0.9], [m - w - 1.1, m + w + 1.1], mix(color, 0xffffff, 0.12))
      : []),
    ...steps(...x, size(x) / 7).flatMap(([a]) => [
      ...block([a, a + 0.7], [low - 0.9, low], z, color),
      ...block([a, a + 0.7], [high + 0.5, high + 1.6], [m - w - 0.6, m + w + 0.6], color),
      ...[-1, 1].flatMap((s) =>
        beam(
          [a + 0.35, low, m + s * (size(z) / 2 - 1)],
          [a + 0.35, high - 0.8, m + s * w],
          0.5,
          color,
        ),
      ),
    ]),
  ];
};
