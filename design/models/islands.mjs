import {
  beam,
  between,
  block,
  chance,
  COLORS,
  mid,
  mix,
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
import { boxAt } from './prison.mjs';

// The houses, halls and machines of the regions that the expansions add, each drawn by hand from its measures.

const SNOW = COLORS.snowBlue;
const GLASS = COLORS.glass;
const LINE = 0x4a3f3b;
const PLANK = 0x6b5652;
const STONE = 0x4e4f55;

/** The same thing with x and z changed places. */
const flip = (model) =>
  model.map(({ color, p }) => ({
    color,
    p: [p[0], ...p.slice(1).reverse()].map(([a, b, c]) => [c, b, a]),
  }));
/** A window or a door on a wall that faces along an axis: `at` is where the wall is, `u` how far along it. */
const hole = (axis, at, u, y, color = GLASS, frame = LINE) => {
  const put = (a, b, out, c) =>
    axis === 'x' ? block([at - out, at + out], b, a, c) : block(a, b, [at - out, at + out], c);
  return [
    ...put([u[0] - 0.12, u[1] + 0.12], [y[0] - 0.12, y[1] + 0.12], 0.06, frame),
    ...put(u, y, 0.1, color),
  ];
};
const holes = (axis, ats, us, y, color, frame) =>
  ats.flatMap((at) => us.flatMap((u) => hole(axis, at, u, y, color, frame)));
/**
 * A house with a gable at both ends and its ridge along x: `y` is the ground, the eaves and the ridge. `over` is how far the roof reaches out, at the front (+z), the back and the ends; `eaves` how
 * high its two lower edges are.
 */
const gabled = ({
  x,
  z,
  y,
  ridge = mid(z),
  walls = 0x8d817d,
  roof = LINE,
  lid = SNOW,
  over = [0.5, 0.5, 0.5],
  thick = 0.22,
  base,
  foot = 0x3f3c40,
}) => {
  const [low, top, high] = y;
  const down = (far, half) => high - ((high - top) * (half + far)) / half;
  return [
    ...(base
      ? block([x[0] + 0.05, x[1] - 0.05], [low, base], [z[0] + 0.05, z[1] - 0.05], foot)
      : []),
    ...block(x, [base ?? low, top], z, walls),
    ...wall(
      'x',
      x,
      [
        [z[0], top],
        [z[1], top],
        [ridge, high],
      ],
      walls,
    ),
    ...plate(
      [x[0] - over[2], x[1] + over[2]],
      [z[1] + over[0], down(over[0], z[1] - ridge)],
      [ridge, high],
      thick,
      roof,
      lid,
    ),
    ...plate(
      [x[0] - over[2], x[1] + over[2]],
      [z[0] - over[1], down(over[1], ridge - z[0])],
      [ridge, high],
      thick,
      roof,
      lid,
    ),
  ];
};
/** Boards on the ground side by side with gaps between them, some of them missing. */
const boards = (
  x,
  z,
  y,
  { along = 'x', wide = 0.42, seed = 3, color = PLANK, missing = 0.08 } = {},
) => {
  const next = chance(seed);
  return steps(...(along === 'x' ? x : z), wide).flatMap(([a, b], i) => {
    if (next() < missing) return [];
    const e = next() * 0.25;
    const c = mix(color, i % 2 ? 0 : 0xffffff, 0.05 + next() * 0.05);
    const lift = next() * 0.06;
    return along === 'x'
      ? block([a + 0.03, b - 0.03], [y - 0.1 + lift, y + lift], [z[0] + e, z[1] - e], c)
      : block([x[0] + e, x[1] - e], [y - 0.1 + lift, y + lift], [a + 0.03, b - 0.03], c);
  });
};
const chimney = (x, z, y, color = STONE) => [
  ...block(x, y, z, color),
  ...block(
    [x[0] - 0.08, x[1] + 0.08],
    [y[1] - 0.25, y[1]],
    [z[0] - 0.08, z[1] + 0.08],
    mix(color, 0, 0.2),
    { lid: SNOW },
  ),
];
const stilts = (xs, zs, y, color = PLANK, r = 0.18) =>
  xs.flatMap((x, i) =>
    zs.flatMap((z, j) =>
      tube(
        [x + ((i + j) % 3) * 0.08, y[0], z],
        [x, y[1], z + ((i * 2 + j) % 3) * 0.06],
        r,
        r * 0.9,
        6,
        color,
      ),
    ),
  );
const cross4 = (x, z, y, color) => [
  ...beam([x[0], y[0], z[0]], [x[1], y[1], z[1]], 0.16, color),
  ...beam([x[0], y[1], z[0]], [x[1], y[0], z[1]], 0.16, color),
];

/** The white church on the island, with a small tower on its ridge. */
export const islandChurch = () => {
  const white = 0xa39590;
  return [
    ...gabled({
      x: [-5, 3.4],
      z: [-2.2, 4.4],
      y: [0, 6.6, 10.8],
      walls: white,
      base: 2,
      over: [1, 1, 0.3],
      thick: 0.25,
    }),
    ...flipGable(white),
    ...holes(
      'z',
      [4.42, -2.22],
      [
        [-3.2, -2.5],
        [-1.1, -0.4],
        [1, 1.7],
      ],
      [2.9, 5.4],
      0x5e5653,
      0x7b6f6c,
    ),
    ...hole('x', 3.42, [0.6, 1.6], [6.9, 8.9], 0x5e5653, 0x7b6f6c),
    ...block([0.8, 2.4], [9.6, 11.6], [0.3, 1.9], white),
    ...tip(ring(8, 11.6, 1.45, 0, [1.6, 1.1]), [1.6, 14, 1.1], SNOW, LINE),
    ...beam([1.6, 14, 1.1], [1.6, 15.9, 1.1], 0.09, LINE),
    ...beam([1.6, 15.2, 0.6], [1.6, 15.2, 1.6], 0.08, LINE),
    ...stairs([7, 0, 1.1], [5.2, 1.9, 1.1], 2.2, PLANK),
  ];
};
const flipGable = (white) => [
  ...block([3.4, 5.2], [0, 2], [0, 2.3], 0x3f3c40),
  ...block([3.4, 5.1], [2, 4.4], [0.1, 2.2], white),
  ...wall(
    'x',
    [3.4, 5.1],
    [
      [0.1, 4.4],
      [2.2, 4.4],
      [1.15, 5.8],
    ],
    white,
  ),
  ...plate([3.4, 5.4], [2.6, 3.9], [1.15, 5.9], 0.14, LINE, SNOW),
  ...plate([3.4, 5.4], [-0.3, 3.9], [1.15, 5.9], 0.14, LINE, SNOW),
  ...hole('x', 5.12, [0.55, 1.75], [2.1, 4], 0x6b5f5a, 0x4a3f3b),
];
/** A brick hall on high posts whose roof has partly come down. */
export const hallOnPosts = () => {
  const brick = 0x7a6158;
  const rust = 0x7a452c;
  return [
    ...[-10, -5.6, -1, 4.5, 9.6].flatMap((x) =>
      [-8, 0, 8].flatMap((z) => block([x - 0.7, x + 0.7], [1, 7], [z - 0.7, z + 0.7], 0x45484a)),
    ),
    ...block([-11, 10.6], [6.9, 8.8], [-9.6, 9.6], 0x4a504f),
    ...block([-11, 10.6], [8.8, 9.3], [-9.6, 9.6], brick),
    ...[
      [-11, -7.4],
      [-2.6, 3],
      [7.4, 10.6],
    ].flatMap((x) => [-9.6, 9.2].flatMap((z) => block(x, [9.3, 16], [z, z + 0.4], brick))),
    ...[-9.6, 9.2].flatMap((z) => [
      ...block([-11, 10.6], [9.3, 10.8], [z, z + 0.4], brick),
      ...block([-11, 10.6], [13.6, 16], [z, z + 0.4], brick),
    ]),
    ...[-11, 10.2].flatMap((x) => [
      ...[
        [-9.6, -5.6],
        [5.6, 9.6],
      ].flatMap((z) => block([x, x + 0.4], [9.3, 14.6], z, brick)),
      ...wall(
        'x',
        [x, x + 0.4],
        [
          [-9.6, 13.6],
          [9.6, 13.6],
          [9.6, 16],
          [0, 21],
          [-9.6, 16],
        ],
        brick,
      ),
    ]),
    ...plate([-11.4, 11], [10.4, 15.6], [0, 21.2], 0.3, rust, rust),
    ...plate([-11.4, 11], [10.6, 15.8], [6.4, 17.9], 0.32, rust, SNOW),
    ...plate([-11.4, -4], [6.4, 17.9], [0.2, 21.4], 0.32, rust, SNOW),
    ...plate([3, 11], [-10.4, 15.6], [0, 21.2], 0.3, rust, SNOW),
    ...plate([-11.4, -6], [-10.4, 15.6], [0, 21.2], 0.3, rust, rust),
    ...steps(-6, 3, 1.8).flatMap(([a]) => [...beam([a, 16, -9.4], [a, 21, 0], 0.24, LINE)]),
    ...[17.6, 19.2].flatMap((y) =>
      beam([-6, y, -9.4 + (y - 16) * 1.9], [3, y, -9.4 + (y - 16) * 1.9], 0.2, LINE),
    ),
    ...boards([-16, -11], [2.6, 5.4], 6.8, { along: 'z' }),
    ...stilts([-10.8, -10, 9.8], [3, 5], [0, 7], PLANK, 0.16),
    ...boards([10.8, 13], [-9, -6], 9, { along: 'z' }),
  ];
};
/** The house of the keeper of the lighthouse, with a porch, a fence and boards around it. */
export const keeperHouse = () => {
  const cream = 0x9d918b;
  return [
    ...gabled({
      x: [-4.7, 3.6],
      z: [-4, 2.2],
      y: [0.2, 5, 8.8],
      walls: cream,
      base: 2,
      over: [0.6, 0.6, 0.4],
      thick: 0.3,
      ridge: -0.9,
    }),
    ...block([-4.4, 0], [0.2, 1.9], [2.2, 3.7], 0x3f3c40),
    ...plate([-4.8, 0.4], [4, 4.1], [1.7, 5.7], 0.2, LINE, SNOW),
    ...[-4.3, -2.2, -0.1].flatMap((x) =>
      block([x - 0.08, x + 0.08], [1.9, 4.2], [3.5, 3.66], cream),
    ),
    ...wall(
      'z',
      [2.2, 2.9],
      [
        [0.4, 4.2],
        [2.4, 4.2],
        [1.4, 6],
      ],
      cream,
    ),
    ...hole('z', 2.24, [0.8, 2], [2, 4.1], 0x1f1c1c),
    ...holes(
      'z',
      [-4.02],
      [
        [-1.9, -1.1],
        [0.6, 1.4],
      ],
      [3, 4.3],
      0x6a7a84,
    ),
    ...holes('x', [3.62, -4.72], [[-1.4, -0.6]], [3, 4.2], 0x6a7a84),
    ...tube([-3.6, 6.4, -3.2], [-3.6, 9, -3.2], 0.16, 0.16, 6, LINE),
    ...stairs([1.4, 0.2, 4.4], [1.4, 1.9, 2.3], 1.8, 0x3f3c40),
    ...boards([-8.5, 3.6], [-6.4, -4.6], 0.75, { seed: 4 }),
    ...boards([-8.5, -6], [-4.6, 3], 0.75, { along: 'z', seed: 5 }),
    ...boards([-4.5, 9.2], [3.9, 6.9], 0.75, { seed: 6 }),
    ...steps(-4.4, 2.6, 0.55).flatMap(([a, b], i) =>
      i % 4 === 2
        ? []
        : block([-8.1, -8], [0.8, 2.9 + (i % 3) * 0.25], [a, b - 0.12], mix(PLANK, 0xffffff, 0.1)),
    ),
    ...[-4.4, 2.6].flatMap((z) => block([-8.2, -8], [0.7, 4.3], [z, z + 0.2], PLANK)),
    ...tube([-5.9, 1.3, -0.9], [-5.9, 1.3, 1.1], 0.6, 0.6, 8, 0x8d9294),
  ];
};
/** The lighthouse of the island: eight sides, a walk with a railing and a lamp under a red roof. */
export const islandLighthouse = () => {
  const at = [-1.2, 0];
  const pale = 0x8d8077;
  const r8 = (y, r) => ring(8, y, r, 0.5, at);
  return [
    ...between(r8(0, 5.6), r8(2.6, 4.7), { sides: 0x35373c }),
    ...between(r8(2.6, 4.5), r8(20.6, 3.3), { sides: pale }),
    ...between(r8(20.4, 3.4), r8(21.2, 4.5), { sides: LINE }),
    ...between(r8(21.2, 4.6), r8(21.5, 4.6), { sides: LINE, lid: mix(SNOW, LINE, 0.3) }),
    ...r8(21.5, 4.5).flatMap((p, i, all) => rail(p, all[(i + 1) % 8], 1.2, LINE, { every: 1.7 })),
    ...between(r8(21.5, 2.5), r8(22.6, 2.5), { sides: pale }),
    ...between(r8(22.6, 2.3), r8(25, 2.3), { sides: GLASS }),
    ...r8(22.6, 2.4).flatMap((p) => beam(p, [p[0], 25, p[2]], 0.16, LINE)),
    ...tip(r8(25, 3), [at[0], 28.6, at[1]], 0x7a3a26, LINE),
    ...tip(
      r8(25.15, 2.9).filter((_, i) => i !== 0 && i !== 7),
      [at[0], 28.75, at[1]],
      SNOW,
    ),
    ...tube([at[0], 28.4, at[1]], [at[0], 29.4, at[1]], 0.2, 0.12, 6, LINE),
    ...[
      [6, 0.9],
      [11, -0.9],
      [16.5, 0.9],
    ].flatMap(([y, s]) =>
      boxAt([at[0] + (4.35 - y * 0.055) * 0.92, s * 0.2], [0.2, 0.8], 0, [y, y + 1.4], 0x4f5a62),
    ),
    ...boxAt([at[0] + 3.3, -3.3], [0.4, 1.5], -45, [2.4, 4.8], 0x3a2f2b),
    ...stairs([5.6, 0.6, -6.6], [2.9, 2.5, -3.9], 1.8, PLANK),
  ];
};
/** A cabin with green posts, a porch in front and boards all around. */
export const greenCabin = () => {
  const cream = 0x93867f;
  const green = 0x5f6c3f;
  return [
    ...block([-4, 3.8], [0, 1.2], [-2.6, 2.6], STONE),
    ...gabled({
      x: [-4.2, 4],
      z: [-2.8, 2.4],
      y: [1.2, 4, 6.4],
      walls: cream,
      over: [2, 0.9, 1],
      base: 2,
      foot: green,
      ridge: -0.2,
    }),
    ...[-4.2, 3.9].flatMap((x) =>
      [-2.8, 2.3].flatMap((z) => block([x - 0.05, x + 0.2], [1.2, 4], [z - 0.05, z + 0.2], green)),
    ),
    ...[-4.6, -1.8, 1.8, 4.6].flatMap((x) => block([x - 0.1, x + 0.1], [1, 3.7], [4, 4.2], green)),
    ...rail([-4.6, 1.1, 4.1], [0.2, 1.1, 4.1], 0.9, green, { every: 0.5 }),
    ...rail([1.8, 1.1, 4.1], [4.6, 1.1, 4.1], 0.9, green, { every: 0.5 }),
    ...chimney([-4.9, -4.1], [-1, 0.6], [0.8, 7.9]),
    ...hole('z', 2.42, [-0.1, 0.9], [1.3, 3.5], green),
    ...holes(
      'z',
      [2.42, -2.82],
      [
        [-2.1, -1.2],
        [1.6, 2.7],
      ],
      [2.1, 3.2],
      0x6b7f8c,
      green,
    ),
    ...hole('x', 4.02, [-1.6, -0.6], [2.1, 3.3], 0x6b7f8c, green),
    ...boards([-7.6, 7.6], [4.2, 6.2], 1),
    ...boards([-7.6, -5.4], [-5, 4.2], 1, { along: 'z', seed: 8 }),
    ...boards([5.4, 7.6], [-3.4, 4.2], 1, { along: 'z', seed: 9 }),
  ];
};
/** Two gables at a right angle: a long room under a ridge along z, and a wing to +x. */
const crossCabin = ({ walls, posts, foot, stone, long, wing, porch, tall, fire }) => [
  ...flip(
    gabled({
      x: long.z,
      z: long.x,
      y: [0, tall[0], tall[1]],
      walls,
      base: foot,
      foot: stone,
      over: [0.3, porch, 0.4],
      ridge: long.ridge,
    }),
  ),
  ...gabled({
    x: [long.x[1] - 0.6, wing.x],
    z: wing.z,
    y: [0, tall[0], tall[1] - 0.3],
    walls,
    base: foot,
    foot: stone,
    over: [0.4, 0.4, 0.4],
  }),
  ...[long.z[0] + 0.2, mid(long.z), long.z[1] - 0.2].flatMap((z) =>
    block(
      [long.x[0] - porch + 0.15, long.x[0] - porch + 0.33],
      [foot, tall[0] - 0.4],
      [z - 0.1, z + 0.1],
      posts,
    ),
  ),
  ...block([long.x[0] - porch + 0.1, long.x[0]], [0, foot], long.z, mix(stone, 0, 0.15)),
  ...rail(
    [long.x[0] - porch + 0.2, foot, long.z[0] + 0.2],
    [long.x[0] - porch + 0.2, foot, mid(long.z) - 0.4],
    0.9,
    posts,
    { every: 0.5 },
  ),
  ...rail(
    [long.x[0] - porch + 0.2, foot, mid(long.z) + 1],
    [long.x[0] - porch + 0.2, foot, long.z[1] - 0.2],
    0.9,
    posts,
    { every: 0.5 },
  ),
  ...chimney(fire.x, fire.z, [0, tall[1] + 1.4], fire.color),
  ...hole(
    'x',
    long.x[0] - 0.02,
    [mid(long.z) - 0.5, mid(long.z) + 0.5],
    [foot + 0.05, foot + 2.1],
    posts,
    mix(posts, 0, 0.2),
  ),
  ...holes(
    'x',
    [long.x[0] - 0.02],
    [[long.z[0] + 0.8, long.z[0] + 1.8]],
    [foot + 0.8, foot + 1.9],
    0x6b7f8c,
    posts,
  ),
  ...holes(
    'z',
    [wing.z[1] + 0.02, wing.z[0] - 0.02],
    [[long.x[1] + 0.9, long.x[1] + 1.9]],
    [foot + 0.8, foot + 1.9],
    0x6b7f8c,
    posts,
  ),
  ...[long.x[1], wing.x - 0.15].flatMap((x) =>
    wing.z.flatMap((z) =>
      block([x - 0.05, x + 0.15], [foot, tall[0]], [z - 0.12, z + 0.12], posts),
    ),
  ),
];
export const brownCrossCabin = () => [
  ...crossCabin({
    walls: 0x574a46,
    posts: 0x7a7a58,
    foot: 2.2,
    stone: 0x453b38,
    long: { x: [-4, 0.9], z: [-2.7, 4.7], ridge: -1.6 },
    wing: { x: 4.6, z: [0.8, 4.8] },
    porch: 1.7,
    tall: [4.6, 7.6],
    fire: { x: [-2, -0.9], z: [4.6, 5.3], color: 0x54504e },
  }),
  ...stairs([-7.1, 0.6, 0.3], [-5.7, 2.2, 0.3], 1.6, 0x453b38),
];
export const greenCrossCabin = () =>
  crossCabin({
    walls: 0x8a7e79,
    posts: 0x64764a,
    foot: 1.6,
    stone: STONE,
    long: { x: [-2.2, 2.6], z: [-4.9, 3.9], ridge: 0 },
    wing: { x: 5.7, z: [-3, 1] },
    porch: 1.9,
    tall: [3.9, 6.4],
    fire: { x: [-0.6, 0.6], z: [-5.5, -4.8], color: STONE },
  });
/** A small cabin with a landing in front. */
export const smallPorchCabin = () => [
  ...gabled({
    x: [-2.8, 3.4],
    z: [-4.7, 0],
    y: [0.3, 3.7, 5.1],
    walls: 0x6f6462,
    base: 1.2,
    over: [0.6, 0.6, 0.5],
    thick: 0.3,
  }),
  ...[-2.8, 3.3].flatMap((x) =>
    [-4.7, -0.1].flatMap((z) =>
      block([x - 0.05, x + 0.18], [0.3, 3.7], [z - 0.05, z + 0.18], LINE),
    ),
  ),
  ...holes(
    'z',
    [0.02, -4.72],
    [
      [-1.9, -1],
      [1.7, 2.6],
    ],
    [2.2, 3.1],
    0x8fa8b8,
  ),
  ...hole('z', 0.04, [-0.2, 0.7], [1.2, 3.3], 0x4a4038),
  ...block([-2.7, 3.2], [1, 1.15], [0, 2.1], LINE),
  ...rail([-2.6, 1.15, 2], [-0.5, 1.15, 2], 0.9, LINE, { every: 0.5 }),
  ...rail([1.2, 1.15, 2], [3.1, 1.15, 2], 0.9, LINE, { every: 0.5 }),
  ...stairs([0.3, 0, 3.4], [0.3, 1.1, 2.1], 1.5, LINE),
];
/** A brown cabin on a stone foot with boards before it. */
export const brownBoardCabin = () => [
  ...gabled({
    x: [-2.8, 3.1],
    z: [-4, 1.9],
    y: [0, 4.2, 5.8],
    walls: 0x4f423f,
    base: 1.3,
    foot: 0x5c5b62,
    over: [0.6, 0.6, 0.5],
    thick: 0.28,
  }),
  ...hole('z', 1.94, [-1.9, -1], [1.4, 3.5], 0x5e4527, 0x5e5a48),
  ...hole('x', 3.14, [-0.8, 0.1], [1.4, 3.5], 0x5e4527, 0x5e5a48),
  ...holes('z', [1.94, -4.02], [[1, 1.5]], [2.2, 3.4], 0x6b7f8c, 0x5e5a48),
  ...holes(
    'x',
    [3.12, -2.82],
    [
      [-3.3, -2.8],
      [-2.1, -1.6],
    ],
    [2.2, 3.4],
    0x6b7f8c,
    0x5e5a48,
  ),
  ...boards([-5.3, 4.6], [2, 4.4], 1.3),
];
/** A house of stones whose roof has a hole. */
export const stoneHouse = () => {
  const stone = 0x574c50;
  return [
    ...gabled({
      x: [-4.6, 3.4],
      z: [-2.9, 2.8],
      y: [0, 3.4, 6],
      walls: stone,
      over: [0.9, 0.9, 0.3],
      roof: LINE,
      thick: 0.3,
    }),
    ...steps(0.3, 3.4, 0.62).flatMap(([a], i) =>
      [-4.65, 3.35].flatMap((x) =>
        [-2.95, 2.55].flatMap((z) =>
          block(
            [x - (i % 2) * 0.08, x + 0.35],
            [a, a + 0.5],
            [z, z + 0.35 + (i % 2) * 0.1],
            mix(stone, 0xffffff, 0.08),
          ),
        ),
      ),
    ),
    ...chimney([2.2, 3.1], [0.6, 1.7], [4, 7.8], 0x4d4244),
    ...block([-1.6, 1.2], [5.05, 5.2], [-1.9, -0.7], 0x2c2526),
    ...hole('x', -4.64, [-0.7, 0.6], [0.2, 2.7], 0x3a302e),
    ...holes('z', [2.82], [[-2.6, -1.9]], [1.9, 2.6], 0x8a9296),
    ...boards([-4.8, 4.6], [3.2, 5.8], 0.5, { seed: 11 }),
    ...boards([-3.6, 4.6], [-6, -3.6], 0.5, { seed: 12 }),
    ...steps(-0.4, 2.4, 0.4).flatMap(([a, b], i) =>
      block(
        [-a - 0.4 - (b - a), -a - 0.44],
        [0.4, 2.8],
        [-3.3, -3.2],
        mix(0x7d6b58, 0, (i % 3) * 0.08),
      ),
    ),
  ];
};
/** A steep cabin with a green roof on high posts. */
export const steepGreenCabin = () => {
  const wood = 0x5f4638;
  const post = 0x67504a;
  return [
    ...stilts([-7.8, -6.2, -1.6, 1.2, 1.9, 4.6, 7.4], [-3.3, 0, 3.4], [0, 7], post, 0.2),
    ...block([-8.8, 8], [6.9, 7.2], [-3.8, 4.3], post, { lid: 0x7a625b }),
    ...[
      [-8.8, 4.2, 8, 4.2],
      [8, 4.2, 8, -3.7],
      [-6, -3.7, 8, -3.7],
    ].flatMap(([a, b, c, d]) => rail([a, 7.2, b], [c, 7.2, d], 1, post, { every: 1.5 })),
    ...stairs([-12.6, 5, -1.5], [-8.8, 7.1, -1.5], 1.8, post),
    ...gabled({
      x: [-7, 3.8],
      z: [-2.7, 2.7],
      y: [7.2, 10.8, 16.8],
      walls: wood,
      roof: 0x57664a,
      lid: 0x5f6f50,
      over: [0.7, 0.7, 1.4],
      thick: 0.22,
    }),
    ...[1, -1].flatMap((s) =>
      plate([-8.4, 5.2], [s * 3.4, 9.9], [s * 2.3, 11.7], 0.3, 0x57664a, SNOW),
    ),
    ...holes(
      'z',
      [2.72, -2.72],
      [
        [-5.4, -3.8],
        [-2, -0.6],
      ],
      [8.6, 9.5],
      0x3b3f42,
    ),
    ...holes(
      'x',
      [3.82, -7.02],
      [
        [-1.6, -0.8],
        [0.4, 1.4],
      ],
      [8.2, 9.8],
      0x3b3f42,
    ),
    ...hole('x', 3.82, [-0.6, 0.6], [11.4, 13], 0x3b3f42),
    ...tube([-0.9, 13.6, 1.6], [-0.9, 15.4, 1.6], 0.14, 0.14, 6, 0x33302f),
  ];
};
/** Its red neighbour with a side roof, on a forest of posts. */
export const steepRedCabin = () => {
  const wood = 0x5f4638;
  const post = 0x59483f;
  const red = 0x6e4a48;
  return [
    ...stilts(
      [-7.2, -5.4, -3.4, -1.4, 0.8, 2.8, 4.8, 6.8],
      [-6.4, -4.2, -1.8, 0.4, 2.2],
      [0, 4.1],
      post,
      0.16,
    ),
    ...block([-7.7, 7.2], [4.1, 4.5], [-6.9, 2.4], post, { lid: 0x6b5a50 }),
    ...gabled({
      x: [-6, 4.8],
      z: [-4.9, -1.3],
      y: [4.5, 7.4, 11.4],
      walls: wood,
      roof: red,
      lid: 0x7a5452,
      over: [0.4, 0.4, 0.8],
      thick: 0.2,
    }),
    ...block([-3, 4.6], [4.5, 6.8], [-1.3, 1.6], wood),
    ...plate([-3.4, 5], [2.1, 6.7], [-2, 9.2], 0.24, red, SNOW),
    ...plate([-6.8, 5.6], [-5.4, 6.7], [-4.4, 8.4], 0.26, red, SNOW),
    ...holes(
      'z',
      [1.62],
      [
        [0.8, 1.6],
        [2.3, 3.1],
      ],
      [5.4, 6.4],
      0x3b3f42,
    ),
    ...holes('x', [4.82, -6.02], [[-3.7, -2.6]], [4.6, 6.8], 0x3b3f42),
    ...holes('x', [4.82, -6.02], [[-3.5, -2.8]], [8, 9], 0x3b3f42),
    ...tube([3, 8, -4.3], [3, 9.9, -4.3], 0.14, 0.14, 6, 0x33302f),
    ...boards([-7.6, -6.2], [-7, -5], 4.6, { seed: 5 }),
  ];
};
/** The hall in which trains were repaired, with a ramp and patches of snow on a rusty roof. */
export const trainDepot = () => {
  const pale = 0x7e736e;
  const rust = 0x7a4630;
  const [z0, z1] = [-15.6, 11.8];
  const sheets = [
    [-21, -12, 0.08, 0.5],
    [-9, -1, 0.1, 0.42],
    [-2, 5, 0.5, 0.95],
    [-20, -13, 0.55, 0.95],
    [-11, -4, 0.6, 0.98],
  ];
  const slope = (u, side) => [-7.6 + side * 13.6 * (1 - u), 13 + 4.4 * u];
  return [
    ...block([-22, 5.8], [0, 3.1], [z0, z1], 0x565c62),
    ...block([5.8, 21], [0, 2.7], [1.4, 16.6], 0x565c62, { lid: mix(SNOW, 0x565c62, 0.2) }),
    ...block([-15.6, 5.8], [0, 2.7], [11.8, 16.6], 0x565c62, { lid: mix(SNOW, 0x565c62, 0.2) }),
    ...flip(
      gabled({
        x: [z0, z1],
        z: [-21.6, 5.6],
        y: [3.1, 13, 17.2],
        walls: pale,
        roof: rust,
        lid: rust,
        over: [0.9, 0.9, 0.8],
        thick: 0.35,
        ridge: -7.8,
      }),
    ),
    ...sheets.flatMap(([a, b, u0, u1], i) => {
      const side = i % 2 ? 1 : -1;
      const [x0, y0] = slope(u0, side);
      const [x1, y1] = slope(u1, side);
      return flip(plate([a + 5.4, b + 5.4], [x0, y0 + 0.3], [x1, y1 + 0.3], 0.18, SNOW, SNOW));
    }),
    ...steps(z0, z1, 5.5).flatMap(([a]) =>
      [-21.65, 5.5].flatMap((x) =>
        block([x, x + 0.18], [3.1, 13], [a, a + 0.35], mix(pale, 0xffffff, 0.12)),
      ),
    ),
    ...holes(
      'x',
      [-21.62, 5.62],
      [
        [-9.4, -6.4],
        [-3, 0],
        [3.4, 6.4],
      ],
      [8.4, 11],
      0x566673,
      0x9a8f88,
    ),
    ...hole('x', 5.64, [-14.2, -7.6], [3.2, 10.6], rust, LINE),
    ...hole('z', z1 + 0.02, [-8.6, -7.2], [3.2, 5.8], 0x211d1d, 0x5a3a30),
    ...hole('z', z1 + 0.02, [-8.6, -7.2], [8.2, 10.6], 0x211d1d, 0x5a3a30),
    ...holes(
      'z',
      [z1 + 0.02, z0 - 0.02],
      [
        [-14.6, -12],
        [-3.8, -1.4],
      ],
      [8.6, 10.4],
      0x566673,
      0x9a8f88,
    ),
    ...block([-9.2, -6.4], [8, 8.15], [11.8, 13.2], LINE),
    ...stairs([-1.6, 3.1, 12.5], [-6.4, 8.1, 12.5], 1.2, LINE),
    ...steps(6, 17, 0.7).flatMap(([a]) => block([a, a + 0.24], [2.5, 2.7], [-8.4, -5.4], LINE)),
  ];
};
/** What is left of a burnt hall: broken walls around a floor. */
export const burntHall = () => {
  const wood = 0x3f3431;
  const pale = 0x7d6f62;
  const corners = [
    [-20, 2],
    [6, -5],
    [13, 17],
    [-14, 24],
  ];
  const next = chance(21);
  return corners
    .flatMap(([ax, az], i) => {
      const [bx, bz] = corners[(i + 1) % 4];
      const l = Math.hypot(bx - ax, bz - az);
      const deg = (Math.atan2(bz - az, bx - ax) * 180) / Math.PI;
      const at = (t) => [ax + (bx - ax) * t, az + (bz - az) * t];
      return steps(0, l, 3.4).flatMap(([a, b]) => {
        const t = (a + b) / 2 / l;
        const high = 6.6 + next() * next() * 6.5;
        const isOpen = next() < 0.18;
        return [
          ...boxAt(
            at(t),
            [b - a, 0.35],
            deg,
            isOpen ? [5.2, 6.2] : [2.2, high - 1.5 * next()],
            mix(wood, 0xffffff, next() * 0.08),
          ),
          ...(next() < 0.45 && !isOpen ? boxAt(at(t), [1.7, 0.42], deg, [3, 4.8], 0xb9bec2) : []),
          ...boxAt(at(a / l), [0.5, 0.5], deg, [2, high], wood),
          ...(i % 2
            ? boxAt(at(a / l), [0.7, 0.7], deg, [0, 2.4], pale)
            : boxAt(at(a / l), [0.6, 0.6], deg, [0, 2.4], wood)),
        ];
      });
    })
    .concat(
      boxAt([8.4, 6], [15, 5], 72, [6.1, 6.4], 0x5a4a42, SNOW),
      boxAt([-10.6, 20.6], [12, 5], -15.6, [6.1, 6.4], 0x5a4a42, SNOW),
      boxAt([0.6, 18.6], [9, 4], -15.6, [6, 6.3], 0x5a4a42, SNOW),
      beam([5.6, 6, -3.4], [9.6, 17.6, 5], 0.5, 0x6b5c52),
      beam([9.6, 6, 6], [6.4, 13.6, 1], 0.4, 0x6b5c52),
      beam([6, 6, -4.6], [6, 13.4, -4.6], 0.5, wood),
    );
};
/** The large workshop of the mine under a roof of which half is gone. */
export const mineWorkshop = () => {
  const brown = 0x6b5d50;
  const pink = 0x8a4f55;
  const next = chance(9);
  return [
    ...block([-16.6, 13.2], [0, 2.1], [-10, 10], 0x4a4746),
    ...block([13.2, 17], [0, 2.1], [-9.4, -4.4], 0x4a4746),
    ...block([-16.4, 13], [2.1, 8.2], [-9.8, 9.8], brown),
    ...wall(
      'x',
      [-16.4, -16],
      [
        [-9.8, 8.2],
        [9.8, 8.2],
        [0, 13.6],
      ],
      brown,
    ),
    ...wall(
      'x',
      [12.6, 13],
      [
        [-9.8, 8.2],
        [9.8, 8.2],
        [0, 13.6],
      ],
      brown,
    ),
    ...steps(-16.6, 13.2, 3.3).flatMap(([a, b]) =>
      [1, -1].flatMap((s) =>
        [
          [10.4, 7.9, 5.2, 10.8],
          [5.2, 10.8, 0, 13.7],
        ].flatMap(([z0, y0, z1, y1]) => {
          const q = next();
          return q < 0.3
            ? beam([a, y0, s * z0], [a, y1, s * z1], 0.28, LINE)
            : plate([a, b], [s * z0, y0], [s * z1, y1], 0.25, 0x5d5453, q < 0.75 ? SNOW : 0x5d5453);
        }),
      ),
    ),
    ...[10.2, -10.3].flatMap((z) => block([-16.8, 13.4], [7.7, 8], [z - 0.05, z + 0.1], pink)),
    ...holes(
      'z',
      [9.84],
      [
        [-6.2, -3],
        [0, 3.2],
        [5.6, 8.8],
      ],
      [4.6, 6.6],
      0x8a9aa6,
      pink,
    ),
    ...holes(
      'z',
      [-9.84],
      [
        [-12, -10],
        [-7, -5],
        [-1, 1],
        [5, 7],
        [9, 11],
      ],
      [6.4, 7.2],
      0x8a9aa6,
      pink,
    ),
    ...hole('x', 13.04, [-5.4, -1.2], [2.2, 6.8], pink, 0xa3767a),
    ...hole('x', 13.04, [1.2, 3.6], [2.2, 6.2], 0x2d2826, brown),
    ...hole('x', -16.44, [-1.8, 0.6], [2.2, 6.2], 0x2d2826, brown),
    ...hole('z', -9.86, [6.4, 8.4], [2.2, 4.8], 0x3f3733, 0x4f463f),
  ];
};
/** A loading place with a long open roof and a house of two floors at its end. */
export const mineLoading = () => {
  const brown = 0x6b5d50;
  const pink = 0x8a5358;
  return [
    ...block([-16.8, 12.2], [1.8, 4], [-6.8, 6.8], 0x4a4746, { lid: 0x5d5a58 }),
    ...block([-15, -6.6], [4, 13], [-6.4, 6], brown),
    ...block([-15.3, -6.3], [13, 13.6], [-6.8, 6.4], pink, { lid: SNOW }),
    ...plate([-15, 12.2], [7, 8.6], [-6.8, 9.6], 0.35, LINE, SNOW),
    ...[-0.6, 5.4, 11.6].flatMap((x) =>
      [-6.2, 0, 6].flatMap((z) =>
        block([x - 0.16, x + 0.16], [4, 8.8], [z - 0.16, z + 0.16], 0x7d7063),
      ),
    ),
    ...rail([-6, 4, -6.6], [12, 4, -6.6], 1, LINE, { every: 0.8 }),
    ...holes(
      'z',
      [-6.42],
      [
        [-13.6, -11.4],
        [-10, -7.8],
      ],
      [10.6, 12],
      0x8a9aa6,
      pink,
    ),
    ...hole('z', -6.42, [-13.4, -10], [4.2, 7], 0x7d6c5e, pink),
    ...hole('z', -6.42, [-8.4, -7.2], [4.1, 6.6], 0x3f3733),
    ...[
      [13.2, 2.6],
      [13.9, 4],
    ].flatMap(([a, z]) => beam([a - 1.6, 12, z - 1.4], [a + 3, 2, z], 0.2, 0x4f3430)),
    ...steps(0, 1, 0.12).flatMap(([t]) =>
      beam(
        [11.6 + 4.6 * t, 12 - 10 * t, 1.2 + 1.4 * t],
        [12.3 + 4.6 * t, 12 - 10 * t, 2.6 + 1.4 * t],
        0.12,
        0x5d403a,
      ),
    ),
  ];
};
/** The radar station: a green hut, and a ball of plates on a red house with eight sides. */
export const radarStation = () => {
  const red = 0x7a4030;
  const green = 0x3c5745;
  const at = [11, 0];
  const r8 = (y, r) => ring(8, y, r, 0.5, at);
  const ball = [-0.9, -0.5, 0, 0.5, 0.9].map((h) =>
    ring(10, 12.6 + h * 4.6, Math.sqrt(1 - h * h) * 4.7, 0, at),
  );
  return [
    ...gabled({
      x: [-14.4, -5.4],
      z: [-5.6, 3],
      y: [2.2, 6, 9],
      walls: green,
      base: 2.3,
      foot: 0x3d3b3c,
      over: [0.8, 0.8, 0.8],
      thick: 0.35,
    }),
    ...block([-14.4, -5.4], [0.2, 2.3], [-5.6, 3], 0x3d3b3c),
    ...plate([-19, -14], [2.4, 5.6], [-3.4, 6.2], 0.3, LINE, SNOW),
    ...[-18.8, -16.6].flatMap((x) =>
      [-3, 2].flatMap((z) => block([x - 0.1, x + 0.1], [0.4, 5.6], [z - 0.1, z + 0.1], LINE)),
    ),
    ...block([-18.9, -14.4], [1.8, 2.1], [-3.2, 2.4], LINE),
    ...hole('z', 3.02, [-11.6, -9.8], [2.4, 4.8], 0x8a7a46),
    ...holes(
      'z',
      [-5.62],
      [
        [-12, -10.8],
        [-8.6, -7.4],
      ],
      [4, 4.9],
      GLASS,
    ),
    ...block([-5.4, 1.6], [2, 2.25], [1.4, 3], LINE),
    ...rail([-5, 2.25, 3], [1.6, 2.25, 3], 1, LINE, { every: 1.4 }),
    ...stairs([1.6, 2.2, 2.4], [5.8, 5, 2.4], 1.6, LINE),
    ...stilts([8, 11, 14], [-3, 0, 3], [2.2, 4.4], LINE, 0.25),
    ...between(r8(4, 4.6), r8(4.4, 5.9), { sides: 0x3b3837 }),
    ...between(r8(4.4, 5.6), r8(9, 5.6), { sides: red }),
    ...between(r8(9, 6), r8(9.4, 6), { sides: LINE, lid: mix(SNOW, LINE, 0.2) }),
    ...r8(9.4, 5.9).flatMap((p, i, all) => rail(p, all[(i + 1) % 8], 0.9, LINE, { every: 2.2 })),
    ...ball.slice(1).flatMap((b, i) => between(ball[i], b, { sides: i % 2 ? 0x8b8584 : 0x827b7a })),
    ...tip(ball.at(-1), [at[0], 17.1, at[1]], SNOW),
    ...hole('z', 5.2, [9.8, 11.4], [6.4, 7.2], GLASS),
    ...boxAt([at[0] - 5.3, 1.4], [0.2, 1.2], 0, [5, 7.2], 0x55453f),
  ];
};
/** A dark cabin under a huge roof of snow. */
export const buriedCabin = () => {
  const dark = 0x3b3230;
  return [
    ...gabled({
      x: [-7.2, 5.6],
      z: [-3.7, 3.9],
      y: [1, 5, 11],
      walls: dark,
      over: [1.5, 1.5, 1.3],
      thick: 0.55,
      ridge: 0.4,
    }),
    ...plate([-9.8, -6.6], [5, 4.4], [-3.6, 4.7], 0.35, LINE, SNOW),
    ...[-9.4, -8.6].flatMap((x) =>
      [-3.4, -0.6, 2, 4.6].flatMap((z) => beam([x - 0.3, 0, z], [x + 0.2, 4.6, z], 0.2, LINE)),
    ),
    ...plate([-0.4, 5], [-6, 4.2], [-3.6, 5], 0.25, LINE, SNOW),
    ...[0, 2.4, 4.8].flatMap((x) => block([x - 0.1, x + 0.1], [1, 4.4], [-5.6, -5.4], LINE)),
    ...stilts([-6, -2, 2, 5], [-3, 3.4], [-0.1, 1], LINE, 0.12),
    ...chimney([-5.4, -4.2], [-3.4, -2.4], [7.6, 10.6], 0x5c5452),
    ...hole('z', 3.94, [-5.2, -4.2], [2.6, 3.6], 0x5f7f99),
    ...hole('z', 3.94, [-0.8, 0.1], [2.4, 3.8], 0xa9b4bb),
    ...hole('x', 5.64, [-2, -1], [1.2, 3.7], 0x1f1b1a),
    ...hole('x', 5.64, [0.1, 1], [2.4, 3.6], 0x8fa8b8),
    ...holes('x', [5.64, -7.24], [[-0.1, 0.8]], [6.4, 7.8], 0x8fa8b8),
  ];
};
/** An emergency shelter: hardly more than a steep roof. */
export const shelterHut = () => {
  const log = 0x55483f;
  const m = 0.7;
  return [
    ...block([-2.9, 3.2], [0, 1.1], [-1.7, 3.1], 0x403632),
    ...wall(
      'x',
      [-2.7, 3.1],
      [
        [-1.8, 1.1],
        [3.2, 1.1],
        [m, 6.6],
      ],
      log,
    ),
    ...[1.6, 2.4, 3.2, 4, 4.8].flatMap((y) => {
      const half = ((6.6 - y) / 5.5) * 2.5;
      return block([-2.78, 3.18], [y, y + 0.12], [m - half, m + half], mix(log, 0, 0.3));
    }),
    ...plate([-3.2, 4.2], [4.1, 0.9], [m, 7.1], 0.24, 0x3f3633, 0x3f3633),
    ...plate([-3.1, 4.1], [3.9, 1.5], [2.7, 3.6], 0.4, SNOW, SNOW),
    ...plate([-3.1, 4.1], [1.9, 5.1], [m, 7.4], 0.35, SNOW, SNOW),
    ...plate([-3.2, 4.2], [-2.7, 0.9], [m, 7.1], 0.24, 0x3f3633, SNOW),
    ...hole('x', 3.14, [0.2, 1.3], [2.1, 3.2], 0x3d4a53),
    ...hole('x', -2.74, [0.1, 1.3], [1.2, 3.2], 0x2c2a2b, 0x7a6a60),
    ...[-2.7, 3.7].flatMap((x) =>
      [3.2, 6].flatMap((y) => block([x - 0.3, x + 0.4], [y, y + 0.35], [m - 0.18, m + 0.18], log)),
    ),
  ];
};
/** The low waiting hall of the airfield. */
export const airTerminal = () => {
  const pale = 0x6f695c;
  return [
    ...block([-8.4, 3.2], [0, 4.4], [-10.2, 0.8], pale, { lid: 0x59656f }),
    ...block([3.2, 6.9], [0, 4.4], [-6.4, -1], pale, { lid: 0x59656f }),
    ...block([-6.4, 3.4], [0, 4.4], [0.8, 7.4], pale, { lid: 0x59656f }),
    ...[
      [-8.5, 3.3, -10.3, 0.9],
      [-6.5, 3.5, 0.8, 7.5],
    ].flatMap(([a, b, c, d]) =>
      block([a, b], [4.2, 4.5], [c, d], mix(pale, 0, 0.2), { lid: SNOW }),
    ),
    ...hole('z', 7.42, [-1.4, -0.2], [0.1, 2.4], 0x2f2b28),
    ...hole('z', -10.22, [-1.4, -0.2], [0.1, 2.4], 0x2f2b28),
    ...holes('x', [3.42, -6.42], [[2, 4.6]], [0.3, 2.3], 0x38393a),
    ...holes(
      'x',
      [-8.42],
      [
        [-8.8, -6.4],
        [-5, -2.6],
      ],
      [0.3, 2.3],
      0x38393a,
    ),
  ];
};
/** The tower of the airfield: a red-rimmed house, a shaft and a room of glass with aerials. */
export const controlTower = () => {
  const pale = 0x857c76;
  const red = 0x7d2f2a;
  const c = [4.6, -3.4];
  const r8 = (y, r) => ring(8, y, r, 0.5, c);
  return [
    ...block([0.4, 11.2], [0, 1.4], [-5.8, 7.4], 0x626466),
    ...block([0.5, 11.1], [1.4, 7], [-5.7, 7.3], pale),
    ...block([0.1, 11.5], [7, 7.6], [-6.1, 7.7], red, { lid: SNOW }),
    ...block([-7.6, 0.4], [0.3, 1.4], [-1.6, 2.8], 0x626466),
    ...block([-7.6, -4], [1.4, 5.4], [-1.6, 2.8], pale),
    ...block([-4, 0.5], [4.6, 5.4], [-1.6, 2.8], pale),
    ...block([-7.9, 0.4], [5.4, 5.9], [-1.9, 3.1], red, { lid: SNOW }),
    ...block([1.6, 7.8], [7, 17.6], [-6.4, -0.4], pale),
    ...block([1.2, 8.2], [17.4, 18.2], [-6.8, 0], red, { lid: SNOW }),
    ...between(r8(18.2, 3.1), r8(19, 3.2), { sides: pale }),
    ...between(r8(19, 3.2), r8(22.2, 3.9), { sides: 0x4a6272 }),
    ...r8(19, 3.25).flatMap((p, i) => beam(p, r8(22.2, 3.95)[i], 0.24, red)),
    ...between(r8(22.2, 4.2), r8(23.6, 4.2), { sides: pale, lid: SNOW }),
    ...[
      [3.4, 26],
      [4.6, 28.4],
      [6, 27],
    ].flatMap(([x, y]) => tube([x, 23.6, c[1]], [x, y, c[1]], 0.07, 0.03, 5, LINE)),
    ...tube([3.4, 24.4, c[1]], [3.4, 25.2, c[1]], 0.6, 0.6, 8, 0x8d8d8d),
    ...holes(
      'z',
      [7.32],
      [
        [1.8, 3.2],
        [4.2, 5.4],
        [7.8, 9.8],
      ],
      [3.2, 4.4],
      0x3f3b3a,
      red,
    ),
    ...holes('z', [2.82, -1.62], [[-6.4, -5.4]], [3.2, 4.2], 0x9aa4aa, red),
    ...holes('x', [11.12], [[0.4, 5.4]], [5, 5.6], 0x55504e, red),
    ...hole('z', -0.38, [4, 4.7], [13.4, 14.2], 0x3f4a52),
  ];
};
/** The great hangar with a row of posts at its gate. */
export const hangar = () => {
  const pale = 0x8b817c;
  const grey = 0x5f6062;
  return [
    ...block([-28, 28], [0, 5.6], [-20.6, 21], grey),
    ...block([-28, 28], [5.6, 13], [-20.4, 20.8], pale),
    ...block([-28.3, 28.3], [13, 13.7], [-20.9, 21.2], mix(pale, 0xffffff, 0.15), { lid: SNOW }),
    ...block([-20.4, 21.6], [13.6, 17.2], [-20.4, 20.8], pale),
    ...plate([-21, 22.2], [21.3, 17], [21.2, 17], 0.1, pale),
    ...flip(
      gabled({
        x: [-20.4, 20.8],
        z: [-20.4, 21.6],
        y: [13.6, 17, 19.4],
        walls: pale,
        over: [0.8, 0.8, 0.8],
        thick: 0.5,
      }),
    ),
    ...hole('z', 20.84, [-11.4, 13.4], [5.7, 12.6], 0x3a332f, 0x6d6054),
    ...steps(-10.4, 13, 4).flatMap(([a]) =>
      block([a, a + 1.5], [5.6, 12.6], [20.4, 21.3], 0x7d6f60),
    ),
    ...[-20.42, 21.62].flatMap((x) =>
      steps(-18.6, 19.4, 7.6).flatMap(([a, b]) =>
        hole('x', x, [a, b - 1], [14.4, 16], 0x5b6d7a, 0x9a938f),
      ),
    ),
    ...[-28.02, 28.02].flatMap((x) => [
      ...holes(
        'x',
        [x],
        [
          [-15, -13],
          [-10, -8.4],
          [-4, 1.4],
          [6, 8],
          [12, 13.4],
        ],
        [10.2, 12],
        0x5b6d7a,
        0x9a938f,
      ),
      ...holes(
        'x',
        [x],
        [
          [-13, -9],
          [-4.4, 1.6],
          [5.4, 9.6],
        ],
        [7, 8],
        0x5b6d7a,
        0x9a938f,
      ),
    ]),
    ...stairs([6, 5.6, -21.6], [-0.6, 10.4, -21.6], 1.2, 0x3b3938),
    ...block([-2.6, -0.6], [10.2, 10.4], [-22.3, -20.4], 0x3b3938),
    ...hole('z', -20.44, [-2.2, -1], [10.5, 12.8], 0x2f2b2a),
    ...[-22, 23.6].flatMap((x) =>
      block([x - 1.6, x + 1.6], [13.7, 14.6], [8, 13], 0x6a7075, { lid: SNOW }),
    ),
  ];
};
/** An open shed of blue sheets for a tank with pressed air. */
export const blueShed = () => {
  const blue = 0x43526f;
  const grey = 0x4f5652;
  return [
    ...block([-11.8, 10], [1, 4.8], [-7.8, 8.4], grey),
    ...block([-11.6, 9.8], [4.8, 9.8], [7.9, 8.3], blue),
    ...[-11.6, 9.4].flatMap((x) => [
      ...block([x, x + 0.4], [4.8, 9.8], [-7.6, 8.3], blue),
      ...wall(
        'x',
        [x, x + 0.4],
        [
          [-7.6, 9.8],
          [8.3, 9.8],
          [8.3, 10],
          [0.3, 10.2],
        ],
        blue,
      ),
    ]),
    ...flip(
      gabled({
        x: [-7.6, 8.3],
        z: [-11.6, 9.8],
        y: [9.7, 9.8, 12],
        walls: blue,
        over: [0.7, 0.7, 0.6],
        thick: 0.5,
        roof: 0x6b5a50,
      }),
    ),
    ...steps(-11.4, 9.8, 4.2).flatMap(([a]) =>
      block([a, a + 0.24], [4.8, 10.4], [-7.6, -7.36], 0x6b5a50),
    ),
    ...[6.6, 8.6].flatMap((y) => block([-11.4, 9.6], [y, y + 0.16], [-7.6, -7.44], 0x6b5a50)),
    ...beam([-9.8, 0, -8.6], [-11.2, 9.6, -7.4], 0.26, 0x6b5a50),
  ];
};
/** The yellow rescue helicopter, nose at -x. */
export const rescueHelicopter = () => {
  const yellow = 0xa87f34;
  const red = 0x7d2f2c;
  const dark = 0x3a3d40;
  const section = (x, y, h, w) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = ((i + 0.5) / 8) * 2 * Math.PI;
      return [x, y + Math.sin(a) * h, Math.cos(a) * w];
    });
  const parts = [
    [-8.4, 1.6, 0.45, 0.6],
    [-7.6, 1.75, 1, 1.1],
    [-5.8, 2.1, 1.7, 1.45],
    [-4.4, 2.35, 1.95, 1.55],
    [1.8, 2.35, 1.95, 1.55],
    [4.4, 3, 1.3, 1.1],
    [9.6, 3.6, 0.65, 0.5],
  ];
  const tone = [dark, 0x4a5a66, red, yellow, yellow, yellow];
  return [
    ...parts
      .slice(1)
      .flatMap((b, i) => between(section(...parts[i]), section(...b), { sides: tone[i] })),
    ...between(section(-3.4, 4.4, 0.7, 1), section(3.4, 4.4, 0.6, 0.8), {
      sides: mix(yellow, 0, 0.1),
    }),
    ...wall(
      'z',
      [-0.14, 0.14],
      [
        [9, 3.4],
        [10.6, 3.6],
        [12.6, 6.6],
        [11.2, 6.7],
      ],
      red,
    ),
    ...block([10.4, 11.8], [3.6, 3.75], [-1.9, 1.9], red),
    ...[-1.7, 1.7].flatMap((z) => [
      ...block([-1.8, 2.6], [0.6, 1.5], [z - 0.55, z + 0.55], yellow),
      ...hole('z', z * 0.925, [-3.4, -1.6], [2, 3.4], dark, red),
      ...hole('z', z * 0.925, [0.6, 1.4], [2.3, 3], 0x4a5a66),
    ]),
    ...[
      [-6.3, 0],
      [0.4, -1.7],
      [0.4, 1.7],
    ].flatMap(([x, z]) => [
      ...tube([x, 0.45, z - 0.18], [x, 0.45, z + 0.18], 0.45, 0.45, 9, 0x27282a),
      ...beam([x, 0.5, z], [x, 1.2, z], 0.14, dark),
    ]),
    ...tube([-1.8, 4.8, 0], [-1.8, 5.5, 0], 0.35, 0.25, 8, dark),
    ...rotor([-1.8, 5.35, 0], 5, 8.8, { tip: red }),
  ];
};
/** Blades around a point: they hang down a little towards their ends. */
export const rotor = (
  [x, y, z],
  count = 4,
  long = 6,
  { tip: end = 0x4a4d50, droop = 0.09, turn = 0.3 } = {},
) =>
  Array.from({ length: count }, (_, i) => turn + (i / count) * 2 * Math.PI).flatMap((a) => {
    const at = (f) => [
      x + Math.cos(a) * long * f,
      y - long * f * f * droop,
      z + Math.sin(a) * long * f,
    ];
    return [
      ...beam(at(0.04), at(0.5), 0.5, 0x3a3d40, 0.07),
      ...beam(at(0.5), at(0.9), 0.5, 0x3a3d40, 0.06),
      ...beam(at(0.9), at(1), 0.5, end, 0.06),
    ];
  });

/** A frame of timber that carries a railway: two legs that lean, sills, and crosses between them. Its broad side is along x. */
export const trestleBent = ({ x, y, z }, color = 0x55463f) => {
  const m = mid(z);
  const d = Math.min(0.5, size(z) * 0.4);
  const half = size(x) / 2;
  const c = mid(x);
  const levels = Math.max(1, Math.round(size(y) / 5));
  const at = (h) => half * (1 - 0.42 * h) - 0.25;
  const p = (s, h, k = 1) => [c + s * at(h) * k, y[0] + size(y) * h, m];
  return [
    ...[-1, 1].flatMap((s) => [
      ...beam(p(s, 0), p(s, 1), d, color),
      ...beam(p(s, 0, 0.45), p(s, 1, 0.45), d, color),
    ]),
    ...block(
      [c - at(0) - 0.4, c + at(0) + 0.4],
      [y[0], y[0] + 0.4],
      [m - d * 0.6, m + d * 0.6],
      mix(color, 0, 0.15),
    ),
    ...block(
      [c - at(1) - 0.6, c + at(1) + 0.6],
      [y[1] - 0.45, y[1]],
      [m - d * 0.6, m + d * 0.6],
      mix(color, 0, 0.1),
    ),
    ...Array.from({ length: levels }, (_, i) => i / levels).flatMap((h) => {
      const u = h + 1 / levels;
      return [
        ...beam(p(-1, h), p(1, u), d * 0.4, mix(color, 0xffffff, 0.06)),
        ...beam(p(1, h), p(-1, u), d * 0.4, mix(color, 0xffffff, 0.06)),
        ...(h ? beam(p(-1.05, h), p(1.05, h), d * 0.6, color) : []),
      ];
    }),
  ];
};
/** Beams that tie two such frames together, along the shorter way z. */
export const trestleTies = ({ x, y, z }, color = 0x55463f) => {
  const levels = Math.max(1, Math.round(size(y) / 5));
  return [-1, 1].flatMap((s) =>
    Array.from({ length: levels }, (_, i) => {
      const [a, b] = [i / levels, (i + 1) / levels].map((h) => ({
        x: mid(x) + s * (size(x) / 2) * (1 - 0.3 * h) * 0.92,
        y: y[0] + size(y) * h,
      }));
      return [
        ...beam([a.x, a.y, z[0]], [b.x, b.y, z[1]], 0.24, color),
        ...beam([a.x, a.y, z[1]], [b.x, b.y, z[0]], 0.24, color),
        ...beam([b.x, b.y - 0.1, z[0]], [b.x, b.y - 0.1, z[1]], 0.26, color),
      ];
    }).flat(),
  );
};
/** A stretch of a bridge deck: long beams with sleepers over them; the way is along z, or along x when it is longer. */
export const bridgeDeck = (room, { color = 0x55463f, railing = false, snow = false } = {}) => {
  const isX = size(room.x) > size(room.z);
  const [a, b] = isX ? [room.x, room.z] : [room.z, room.x];
  const put = (u, y, v, c, o) => (isX ? block(u, y, v, c, o) : block(v, y, u, c, o));
  const [y0, y1] = room.y;
  const top = railing ? y0 + size(room.y) * 0.62 : y1;
  const m = mid(b);
  return [
    ...[-0.3, -0.1, 0.1, 0.3].flatMap((f) =>
      put(a, [y0, top - 0.3], [m + f * size(b) - 0.22, m + f * size(b) + 0.22], mix(color, 0, 0.1)),
    ),
    ...steps(...a, 0.75).flatMap(([u, v]) =>
      put(
        [u + 0.1, v - 0.1],
        [top - 0.3, top],
        [b[0] + 0.2, b[1] - 0.2],
        mix(color, 0xffffff, 0.06),
        { lid: snow ? SNOW : mix(color, 0xffffff, 0.12) },
      ),
    ),
    ...(railing
      ? [b[0] + 0.25, b[1] - 0.25].flatMap((v) => [
          ...put(a, [y1 - 0.14, y1], [v - 0.07, v + 0.07], color),
          ...steps(...a, 2.4).flatMap(([u]) =>
            put([u, u + 0.14], [top, y1], [v - 0.07, v + 0.07], color),
          ),
        ])
      : []),
  ];
};
/** A piece of a railway bridge between two girders: `deck` is how high its sleepers lie in the room, `girder` how high the girders go. */
export const girderBridge = (room, { deck, girder = 1, color = 0x5a5044, railing = false }) => {
  const isX = size(room.x) > size(room.z);
  const [a, b] = isX ? [room.x, room.z] : [room.z, room.x];
  const put = (u, y, v, c, o) => (isX ? block(u, y, v, c, o) : block(v, y, u, c, o));
  const [y0, y1] = room.y;
  const at = (part) => y0 + size(room.y) * part;
  const wide = 0.7;
  const top = at(deck);
  return [
    ...[b[0], b[1] - wide].flatMap((v) => put(a, [y0, at(girder)], [v, v + wide], color)),
    ...[0.3, 0.7].flatMap((f) => {
      const v = b[0] + size(b) * f;
      return put(a, [y0, top - 0.25], [v - 0.15, v + 0.15], mix(color, 0, 0.25));
    }),
    ...steps(...a, 0.62).flatMap(([u, v]) =>
      put(
        [u + 0.1, v - 0.1],
        [top - 0.25, top],
        [b[0] + wide, b[1] - wide],
        mix(color, 0x4a3b34, 0.5),
      ),
    ),
    ...(railing
      ? [b[0] + 0.12, b[1] - 0.12].flatMap((v) => [
          ...put(a, [y1 - 0.12, y1], [v - 0.06, v + 0.06], color),
          ...steps(...a, 1.8).flatMap(([u]) =>
            put([u, u + 0.12], [at(girder), y1], [v - 0.05, v + 0.05], color),
          ),
        ])
      : []),
  ];
};
/** A pillar of stone under a bridge, a little wider at its foot. */
export const bridgePier = ({ x, y, z }, color = 0x5e6266) => {
  const loop = (h, f) =>
    [
      [x[0], z[0]],
      [x[1], z[0]],
      [x[1], z[1]],
      [x[0], z[1]],
    ].map(([a, b]) => [mid(x) + (a - mid(x)) * f, h, mid(z) + (b - mid(z)) * f]);
  const top = y[1] - size(y) * 0.1;
  return [
    ...between(loop(y[0], 0.94), loop(top, 0.76), { sides: color }),
    ...between(loop(top, 0.9), loop(y[1], 0.9), { sides: mix(color, 0xffffff, 0.1), lid: SNOW }),
  ];
};
/** An iron tower on both sides of the lifting part of a bridge. */
export const liftTower = ({ x, y, z }, color = 0x4c5458) => [
  ...[x[0] + 0.4, x[1] - 0.4].flatMap((a) =>
    [z[0] + 0.4, z[1] - 0.4].flatMap((b) =>
      block([a - 0.3, a + 0.3], y, [b - 0.3, b + 0.3], color),
    ),
  ),
  ...steps(...y, 5.2).flatMap(([a, b]) =>
    [z[0] + 0.4, z[1] - 0.4].flatMap((w) => [
      ...cross4([x[0] + 0.4, x[1] - 0.4], [w, w], [a, b], color),
      ...beam([x[0], b, w], [x[1], b, w], 0.26, color),
    ]),
  ),
  ...steps(...y, 5.2).flatMap(([, b]) =>
    [x[0] + 0.4, x[1] - 0.4].flatMap((u) =>
      b < y[0] + 8 ? [] : beam([u, b, z[0]], [u, b, z[1]], 0.26, color),
    ),
  ),
  ...block([x[0], x[1]], [y[1] - 0.5, y[1]], z, mix(color, 0, 0.15), { lid: SNOW }),
];
/** A tunnel of concrete that is open at both ends: `mouth` gives it a broad front. The way is along z, or along x when that is longer. */
export const railTunnel = (room, { color = 0x55585c, mouth = false } = {}) => {
  const isX = size(room.x) > size(room.z) * 1.2;
  const [a, b] = isX ? [room.x, room.z] : [room.z, room.x];
  const { y } = room;
  const [w, m] = [size(b) / 2, mid(b)];
  const arch = (f, h) =>
    Array.from({ length: 9 }, (_, i) => {
      const t = (i / 8) * Math.PI;
      return [
        m - Math.cos(t) * w * f,
        y[0] + size(y) * h * (0.35 + 0.65 * Math.sin(t)) * (i === 0 || i === 8 ? 0 : 1),
      ];
    });
  const at = (u, [v, h]) => (isX ? [u, h, v] : [v, h, u]);
  const [out, inn] = [arch(1, 1), arch(0.84, 0.88)];
  const sides = out.slice(1).flatMap((q, i) => {
    const p = out[i];
    const [r, s] = [inn[i], inn[i + 1]];
    const face = (list, c) => [
      { color: c, p: list },
      { color: c, p: [...list].reverse() },
    ];
    const quad = (g, c) => [...face([g[0], g[1], g[2]], c), ...face([g[0], g[2], g[3]], c)];
    return [
      ...quad(
        [at(a[0], p), at(a[1], p), at(a[1], q), at(a[0], q)],
        i > 1 && i < 6 ? mix(SNOW, color, 0.35) : color,
      ),
      ...quad([at(a[0], r), at(a[1], r), at(a[1], s), at(a[0], s)], mix(color, 0, 0.3)),
      ...a.flatMap((u) =>
        quad([at(u, p), at(u, q), at(u, s), at(u, r)], mix(color, 0xffffff, 0.12)),
      ),
    ];
  });
  const front = mouth
    ? [-1, 1].flatMap((s) => {
        const v = s > 0 ? [m + w * 0.82, m + w] : [m - w, m - w * 0.82];
        const u = [a[1] - 0.8, a[1]];
        return isX
          ? block(u, [y[0], y[1]], v, mix(color, 0xffffff, 0.1), { lid: SNOW })
          : block(v, [y[0], y[1]], u, mix(color, 0xffffff, 0.1), { lid: SNOW });
      })
    : [];
  return [...sides, ...front];
};
/** A platform beside the rails. */
export const railPlatform = ({ x, y, z }, color = 0x5d4d46) => [
  ...block(
    [x[0] + 0.1, x[1] - 0.1],
    [y[1] - 0.5, y[1] - 0.2],
    [z[0] + 0.1, z[1] - 0.1],
    mix(color, 0, 0.2),
  ),
  ...steps(...x, 0.5).flatMap(([a, b], i) =>
    block([a + 0.02, b - 0.03], [y[1] - 0.2, y[1]], z, mix(color, 0xffffff, (i % 3) * 0.05)),
  ),
  ...steps(...x, size(x) / 2)
    .flatMap(([a, b]) => [a + 0.2, b - 0.2])
    .flatMap((u) =>
      [z[0] + 0.2, z[1] - 0.2].flatMap((v) =>
        block([u - 0.13, u + 0.13], [y[0], y[1] - 0.4], [v - 0.13, v + 0.13], color),
      ),
    ),
];
/** A silo or a tank that stands, with bands around it. */
export const standingTank = (
  { x, y, z },
  { color = 0x5a4a42, bands = 4, cap = 0.12, legs = 0 } = {},
) => {
  const c = [mid(x), mid(z)];
  const r = Math.min(size(x), size(z)) / 2;
  const [y0, y1] = [y[0] + size(y) * legs, y[1] - size(y) * cap];
  const loop = (h, f = 1) => ring(12, h, r * f, 0, c);
  return [
    ...between(loop(y0, 0.97), loop(y1, 0.97), { sides: color }),
    ...Array.from({ length: bands }, (_, i) => y0 + ((y1 - y0) * (i + 0.5)) / bands).flatMap((h) =>
      between(loop(h), loop(h + 0.18), { sides: mix(color, 0, 0.2) }),
    ),
    ...(cap > 0.03
      ? tip(loop(y1, 1), [c[0], y[1], c[1]], SNOW, mix(color, 0, 0.2))
      : between(loop(y1), loop(y[1]), { sides: mix(color, 0, 0.15), lid: SNOW })),
    ...(legs
      ? [0, 1, 2, 3].flatMap((i) => {
          const a = ((i + 0.5) / 4) * 2 * Math.PI;
          return beam(
            [c[0] + Math.cos(a) * r * 0.85, y[0], c[1] + Math.sin(a) * r * 0.85],
            [c[0] + Math.cos(a) * r * 0.85, y0 + 0.1, c[1] + Math.sin(a) * r * 0.85],
            0.26,
            mix(color, 0, 0.25),
          );
        })
      : []),
  ];
};

/** A small plane with its wing on top and a propeller at -x, on floats or on wheels. */
export const bushPlane = ({ floats = true, paint = 0x4d4a45 } = {}) => {
  const y = floats ? 2.9 : 2.2;
  const dark = mix(paint, 0, 0.35);
  const at = (x, h, w, lift = 0) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = ((i + 0.5) / 8) * 2 * Math.PI;
      return [x, y + lift + Math.sin(a) * h, Math.cos(a) * w];
    });
  const parts = [
    at(-3, 0.6, 0.6),
    at(-1.9, 0.72, 0.7),
    at(-1.5, 0.8, 0.66),
    at(1, 0.85, 0.62),
    at(5.6, 0.32, 0.18, -0.15),
  ];
  return [
    ...parts.slice(1).flatMap((b, i) => between(parts[i], b, { sides: i ? paint : dark })),
    ...plate([-1.5, -0.9], [-0.55, y + 0.35], [0.55, y + 0.35], 0.6, 0x5d6d78),
    ...block([-0.9, 1], [y + 0.2, y + 0.65], [-0.64, 0.64], 0x5d6d78),
    ...[-1, 1].flatMap((s) => [
      ...plate(
        [-1.1, 0.8],
        s > 0 ? [8, y + 1.05] : [-8, y + 1.05],
        [0, y + 0.95],
        0.16,
        paint,
        mix(SNOW, paint, 0.4),
      ),
      ...beam([-0.2, y - 0.6, s * 0.55], [-0.2, y + 0.95, s * 3.2], 0.1, dark),
      ...plate([4.4, 5.4], [s * 2.5, y + 0.05], [0, y + 0.05], 0.1, paint),
    ]),
    ...wall(
      'z',
      [-0.06, 0.06],
      [
        [4, y + 0.1],
        [5.7, y + 0.1],
        [5.9, y + 1.5],
        [5.2, y + 1.5],
      ],
      paint,
    ),
    ...[0.5, 2.6, 4.7].flatMap((a) =>
      beam([-3.25, y, 0], [-3.25, y + Math.sin(a) * 1.25, Math.cos(a) * 1.25], 0.2, 0x77736c, 0.08),
    ),
    ...tube([-3.4, y, 0], [-3, y, 0], 0.14, 0.2, 6, 0x77736c),
    ...(floats
      ? [-1.35, 1.35].flatMap((z) => [
          ...between(
            [
              [-3.6, 0.55, z - 0.1],
              [-3.6, 0.55, z + 0.1],
              [-3.6, 0.85, z + 0.1],
              [-3.6, 0.85, z - 0.1],
            ],
            [
              [-2.4, 0.1, z - 0.36],
              [-2.4, 0.1, z + 0.36],
              [-2.4, 0.9, z + 0.36],
              [-2.4, 0.9, z - 0.36],
            ],
            { sides: dark },
          ),
          ...block([-2.4, 3], [0.1, 0.9], [z - 0.36, z + 0.36], dark),
          ...[-1.3, 0.7].flatMap((x) => [
            ...beam([x, 0.9, z], [x + 0.5, y - 0.7, z * 0.35], 0.12, dark),
            ...beam([x + 1, 0.9, z], [x + 0.5, y - 0.7, z * 0.35], 0.1, dark),
          ]),
        ])
      : [
          ...[-1.3, 1.3].flatMap((z) => [
            ...beam([-1.4, 0.5, z], [-1, y - 0.6, z * 0.4], 0.16, paint),
            ...tube([-1.4, 0.42, z - 0.14], [-1.4, 0.42, z + 0.14], 0.42, 0.42, 9, 0x26282a),
          ]),
          ...tube([5.2, 0.9, -0.08], [5.2, 0.9, 0.08], 0.25, 0.25, 7, 0x26282a),
          ...beam([5.2, 0.9, 0], [5.1, 1.9, 0], 0.1, dark),
        ]),
  ];
};
/** A house of stones without its roof: `gap` are the places where the walls are down. */
export const stoneRuin = () => {
  const stone = 0x5f5955;
  const next = chance(14);
  const high = (u) =>
    Math.max(0.5, 2.5 - 1.9 * Math.exp(-(((u + 0.8) / 1.6) ** 2)) + (next() - 0.5) * 0.4);
  return [
    ...steps(-5.4, 6.4, 0.6).flatMap(([a, b]) =>
      [
        [-2.6, -2.2],
        [2.4, 2.8],
      ].flatMap((z, i) => {
        const m = (a + b) / 2;
        if (i && m > -0.6 && m < 4.4) return [];
        return block(
          [a, b + 0.02],
          [0, high(m) + (i ? 0 : 0.3)],
          z,
          mix(stone, 0xffffff, next() * 0.08),
          { lid: mix(SNOW, stone, 0.3) },
        );
      }),
    ),
    ...steps(-2.2, 2.4, 0.6).flatMap(([a, b]) =>
      block([6, 6.4], [0, 1.6 + next() * 0.6], [a, b + 0.02], mix(stone, 0xffffff, next() * 0.08), {
        lid: mix(SNOW, stone, 0.3),
      }),
    ),
    ...block([-5.5, -4.8], [0, 3], [0.2, 2.2], stone),
    ...block([-5.4, -4.8], [3, 6.7], [0.6, 1.9], stone, { lid: SNOW }),
    ...block([-4.85, -4.7], [0.2, 1.3], [0.7, 1.7], 0x201e1e),
  ];
};
export const ruinTimbers = () => {
  const w = 0x5b4a3d;
  return [
    ...[-2.6, 2.6].flatMap((z) => block([-6, 6.5], [0, 0.16], [z - 0.1, z + 0.1], w)),
    ...[-6, 6.3].flatMap((x) => block([x, x + 0.2], [0, 0.16], [-2.6, 2.6], w)),
    ...[
      [-5.7, -2.6, 4.6],
      [-1.8, -2.6, 1.7],
      [1.4, -2.6, 3.7],
      [4, -2.6, 4],
      [6.4, -2.6, 3.2],
      [6.4, 2.6, 3.6],
      [-5.7, 2.6, 3.6],
    ].flatMap(([x, z, h]) => block([x - 0.1, x + 0.1], [0, h], [z - 0.1, z + 0.1], w)),
    ...block([-6, -3.2], [3.3, 3.5], [-2.7, -2.5], w),
    ...block([0.4, 5.8], [3.3, 3.5], [-2.7, -2.5], w),
    ...block([6.3, 6.5], [3.3, 3.5], [-2.6, 2.6], w),
    ...hole('z', -2.6, [2, 3.2], [1.2, 2.4], 0x2d2925, w),
    ...block([-7, -5.9], [0.4, 2.3], [-0.9, -0.8], w),
  ];
};
/** The hut of a guard with a blue lean-to roof. */
export const blueHut = () => [
  ...block([-1.9, 1.5], [-2.2, 1.5], [-1.5, 1.5], 0x4b5654),
  ...block([-2, 1.6], [-2.25, -1.95], [-1.6, 1.6], 0x4b2626),
  ...plate([-2.1, 1.7], [1.8, 1.4], [-1.8, 2.05], 0.18, 0x35415f, 0x3c4a6b),
  ...wall(
    'x',
    [-1.9, 1.5],
    [
      [-1.5, 1.4],
      [1.5, 1.4],
      [1.5, 1.5],
      [-1.5, 2],
    ],
    0x4b5654,
  ),
  ...holes('z', [1.52, -1.52], [[-0.3, 0.2]], [-0.7, 0.5], 0x7b98a4, 0x35415f),
  ...hole('x', 1.52, [-0.7, 0.4], [-1.9, 0.6], 0x56625f, 0x35415f),
  ...rail([2.1, -2.2, 0.8], [1.6, -1.1, 0.8], 0.6, 0x5a2a2a, { every: 0.5 }),
];
/** A gate of tree trunks that lean, with a guard's hut at one side. */
export const trunkGate = () => {
  const log = 0x3e4854;
  const side = (x, h) =>
    tube([x, 1.6, -4.4], [x, h, 4.3], 0.85, 0.6, 7, log).concat(
      tube([x + 1.1, 2, -1.8], [x + 1.1, h - 6, 1.6], 0.75, 0.6, 7, mix(log, 0, 0.1)),
    );
  return [
    ...side(-17.2, 19),
    ...side(3.6, 19),
    ...tube([-18.2, 15.3, 1], [4.4, 15.3, 3], 0.6, 0.6, 7, log),
    ...tube([-18, 15.2, 2.6], [4.4, 15.2, 0.8], 0.55, 0.55, 7, mix(log, 0xffffff, 0.05)),
    ...beam([-16.4, 12.8, 1.6], [-12.4, 16, 2], 0.6, log),
    ...beam([2.8, 12.8, 1.6], [-1, 16, 2], 0.6, log),
    ...block([-1.6, 2.4], [0.4, 3.8], [-2.2, 1.4], 0x47525a),
    ...block([-1.8, 2.6], [3.8, 4.3], [-2.4, 1.6], 0x47525a, { lid: SNOW }),
    ...hole('z', 1.42, [-1, 0.6], [1.6, 3], 0x5a3f42),
  ];
};
/** The bunkhouses of the mine on high posts: `z` is their width, `open` leaves the front without a wall. */
export const bunkhouse = ({
  x = [-9, 9.4],
  z = [-4.4, 3.6],
  floor = 10.6,
  eaves = 14.4,
  ridge = 18.4,
  open = true,
  broad = false,
} = {}) => {
  const wood = 0x75553d;
  const post = 0x5c5146;
  const xs = Array.from(
    { length: broad ? 5 : 7 },
    (_, i) => x[0] + 0.3 + ((size(x) - 0.6) * i) / (broad ? 4 : 6),
  );
  const zs = [0, 1, 2, 3].map((i) => z[0] + 0.3 + ((size(z) - 0.6) * i) / 3);
  return [
    ...stilts(xs, zs, [0, floor], post, 0.24),
    ...[x[0], x[1] - 0.2].flatMap((a) =>
      cross4([a + 0.1, a + 0.1], [z[0], mid(z)], [floor - 1.6, floor], post).concat(
        cross4([a + 0.1, a + 0.1], [mid(z), z[1]], [floor - 1.6, floor], post),
      ),
    ),
    ...block([x[0] - 0.2, x[1] + 0.2], [floor, floor + 0.35], [z[0] - 0.2, z[1] + 0.2], post),
    ...block(x, [floor + 0.35, eaves], [z[0], z[0] + 0.25], wood),
    ...(open
      ? xs.flatMap((a) => block([a - 0.12, a + 0.12], [floor, eaves], [z[1] - 0.25, z[1]], post))
      : block(x, [floor + 0.35, eaves], [z[1] - 0.25, z[1]], wood)),
    ...x.flatMap((a, i) => {
      const e = i ? [a - 0.25, a] : [a, a + 0.25];
      return [
        ...block(e, [floor + 0.35, eaves], z, wood),
        ...wall(
          'x',
          e,
          [
            [z[0], eaves],
            [z[1], eaves],
            [mid(z), ridge - 0.5],
          ],
          wood,
        ),
      ];
    }),
    ...plate([x[0] - 1.3, x[1] + 1.3], [z[1] + 1, eaves - 0.5], [mid(z), ridge], 0.45, post, SNOW),
    ...plate([x[0] - 1.3, x[1] + 1.3], [z[0] - 1, eaves - 0.5], [mid(z), ridge], 0.45, post, SNOW),
    ...steps(x[0] + 0.6, x[1] - 3.4, 2.4).flatMap(([a]) =>
      hole('z', z[0] - 0.02, [a, a + 1.4], [floor + 1.5, floor + 2.6], 0x8b8f8d, wood),
    ),
    ...holes(
      'x',
      [x[1] + 0.02],
      [
        [z[0] + 1, z[0] + 2.2],
        [z[1] - 2.2, z[1] - 1],
      ],
      [floor + 1.6, floor + 2.7],
      0x8b8f8d,
      wood,
    ),
    ...hole(
      'x',
      x[1] + 0.04,
      [mid(z) - 0.6, mid(z) + 0.6],
      [floor + 0.4, floor + 2.7],
      0x2f2a28,
      wood,
    ),
    ...boards([x[1], x[1] + 3], [mid(z) - 1.2, mid(z) + 1.2], floor - 0.1, { seed: 5 }),
    ...(broad
      ? [
          ...boards([x[0] - 2, x[1] + 1], [z[1] + 0.2, z[1] + 2.6], floor - 0.4, { seed: 6 }),
          ...boards([0, x[1] + 2], [z[0] - 2.6, z[0] - 0.2], floor - 0.4, { seed: 7 }),
        ]
      : []),
  ];
};
/** A yellow truck for ore, nose at +x. */
export const mineTruck = () => {
  const yellow = 0x8a7228;
  const dark = 0x2b2a2c;
  const wheel = (x, z, w) => [
    ...tube([x, 1.15, z - w], [x, 1.15, z + w], 1.15, 1.15, 10, 0x2a2928),
    ...tube([x, 1.15, z - w - 0.04], [x, 1.15, z + w + 0.04], 0.5, 0.5, 8, yellow),
  ];
  const bed = (y, k) => [
    [-4.8 * (k ? 1 : 0.86), y[0], -2.3],
    [1.4, y[1], -2.3],
    [1.4, y[1], 2.3],
    [-4.8 * (k ? 1 : 0.86), y[0], 2.3],
  ];
  return [
    ...[-2.2, 2.2].flatMap((z) => [...wheel(-3, z, 0.55), ...wheel(2.5, z, 0.42)]),
    ...block([-4, 3.9], [1, 2.6], [-1.1, 1.1], dark),
    ...block([2, 4.6], [1.2, 3], [-1.9, 1.9], yellow),
    ...block([4.6, 4.75], [1.5, 2.8], [-1, 1], dark),
    ...block([1.6, 3.5], [3, 4.7], [-1.8, 0.7], yellow),
    ...block([1.7, 3.56], [3.6, 4.5], [-1.7, 0.6], 0x3a4146),
    ...between(bed([2.9, 2.3]), bed([5.1, 4.7], true), {
      sides: yellow,
      lid: mix(yellow, 0, 0.35),
    }),
    ...steps(-4.6, 1.4, 1.2).flatMap(([a]) =>
      [-2.36, 2.3].flatMap((z) =>
        beam(
          [a + 0.3, 2.8 - (a + 4.6) * 0.08, z],
          [a, 4.95 - (a + 4.6) * 0.05, z],
          0.2,
          mix(yellow, 0, 0.25),
        ),
      ),
    ),
    ...[[-2.4, 2.4]].flatMap(([z, end]) =>
      between(
        [
          [1.1, 4.5, z],
          [4.3, 5.9, z],
          [4.3, 5.9, end],
          [1.1, 4.5, end],
        ],
        [
          [1.1, 4.75, z],
          [4.3, 6.1, z],
          [4.3, 6.1, end],
          [1.1, 4.75, end],
        ],
        { sides: yellow, lid: yellow },
      ),
    ),
    ...[-1.7, 1.7].flatMap((z) => block([4.6, 4.8], [2.2, 2.6], [z - 0.2, z + 0.2], 0xb0a98f)),
  ];
};
/** The mill of the mine: terraces down a slope on red frames, and a shaft tower to which covered ways lead. */
export const concentrator = () => {
  const pale = 0x8b7a70;
  const grey = 0x868c90;
  const iron = 0x4c565c;
  const red = 0x7a2f2f;
  const turn = 4;
  const terraces = [
    [50, 35, 40, 78],
    [35, 20, 34, 71],
    [20, 6, 30, 57],
    [6, -8, 18, 46],
    [-8, -24, 12, 32],
    [-24, -40, 6, 21],
    [-40, -54, 0, 11],
  ];
  const yard = (x, z) => [55 + (x - 55) * 0.998 - z * 0.06, z];
  return [
    ...terraces.flatMap(([a, b, y0, y1], i) => {
      const c = yard(55, (a + b) / 2);
      const w = 42 - (i % 2) * 1.5;
      return [
        ...boxAt(c, [w, a - b], turn, [y0, y1], mix(pale, i % 2 ? 0 : 0xffffff, 0.04)),
        ...boxAt(c, [w + 1.4, a - b + 1], turn, [y1, y1 + 0.9], 0x6b5c4c, SNOW),
        ...boxAt(c, [w + 0.5, a - b + 0.4], turn, [y0 - 0.6, y0 + 0.8], 0x7a6a45),
        ...[-0.4, -0.2, 0, 0.2, 0.4].flatMap((u) =>
          boxAt([c[0] + u * w, c[1]], [2.6, a - b + 0.5], turn, [y1 - 5.4, y1 - 3], GLASS),
        ),
        ...[-0.25, 0.25].flatMap((u) =>
          boxAt([c[0], c[1] + u * (a - b)], [w + 0.5, 2.6], turn, [y1 - 5.4, y1 - 3], GLASS),
        ),
      ];
    }),
    ...boxAt(yard(55, 47), [44, 20], turn, [36, 49], iron, mix(iron, 0xffffff, 0.1)),
    ...[56, 40, 28].flatMap((z, i) =>
      steps(35, 75, 8).flatMap(([a]) => {
        const [x, w] = yard(a + 1, z - 8);
        const top = [36, 34, 30][i];
        const foot = [16, 12, 8][i];
        return [
          ...beam([x, foot, w], [x, top, w], 0.9, red),
          ...beam([x, foot, w], [x + 7, top, w], 0.5, red),
          ...beam([x + 7, foot, w], [x, top, w], 0.5, red),
        ];
      }),
    ),
    ...block([-90, -62], [0, 22], [-28, -6], grey, { lid: SNOW }),
    ...block([-84, -70], [22, 34], [-26, -12], grey),
    ...[-83, -71].flatMap((x) =>
      [-25, -13].flatMap((z) => beam([x, 30, z], [x, 38, z], 0.7, 0x5b4f47)),
    ),
    ...block([-84, -70], [37, 46], [-26, -12], 0x8f7b45),
    ...tip(
      [
        [-85, 46, -27],
        [-69, 46, -27],
        [-69, 46, -11],
        [-85, 46, -11],
      ],
      [-77, 52, -19],
      SNOW,
      0x5b4f47,
    ),
    ...block([-16, 2], [0, 19], [-30, -10], grey, { lid: SNOW }),
    ...block([-14, -2], [19, 23], [-28, -14], grey, { lid: SNOW }),
    ...between(
      [
        [-66, 24, -20],
        [-66, 24, -14],
        [-66, 29, -14],
        [-66, 29, -20],
      ],
      [
        [-16, 10, -22],
        [-16, 10, -16],
        [-16, 15, -16],
        [-16, 15, -22],
      ],
      { sides: grey },
    ),
    ...between(
      [
        [2, 12, -22],
        [2, 12, -16],
        [2, 17, -16],
        [2, 17, -22],
      ],
      [
        [36, 26, -16],
        [36, 26, -10],
        [36, 31, -10],
        [36, 31, -16],
      ],
      { sides: grey },
    ),
    ...[
      [-50, 19],
      [-34, 14.6],
      [12, 16],
      [24, 21],
    ].flatMap(([x, y]) => [-20.5, -15].flatMap((z) => beam([x, 0, z], [x, y, z], 0.8, 0x5b4f47))),
    // Old pipes in the snow, and the braces of the shaft tower.
    ...[
      [-27, 12, -16, 9],
      [-22, 16, -11, 15],
      [-24, 20, -13, 20],
      [-9, 12, -4, 22],
      [-34, 15, -27, 26],
      [-30, 30, -18, 34],
    ].flatMap(([a, b, c, d], n) => [
      ...tube([a, 1.6 + (n % 3) * 0.7, b], [c, 1.8 + (n % 2) * 0.9, d], 1.15, 1.15, 8, 0x6b5638),
      ...tube(
        [c, 1.8 + (n % 2) * 0.9, d],
        [c + (c - a) * 0.06, 1.8 + (n % 2) * 0.9, d + (d - b) * 0.06],
        1.35,
        1.35,
        8,
        0x57462f,
      ),
    ]),
    ...[-25, -14].flatMap((z) => [
      ...beam([-71, 40, z], [-54, 20, z], 0.8, 0x6b5638),
      ...beam([-71, 34, z], [-60, 20, z], 0.6, 0x6b5638),
      ...[0.2, 0.45, 0.7].flatMap((t) =>
        beam([-71 + 17 * t, 40 - 20 * t, z], [-71 + 11 * t, 34 - 14 * t, z], 0.4, 0x6b5638),
      ),
    ]),
    ...boxAt([-80, 48], [16, 9], 40, [2, 8], 0x574a43, SNOW),
  ];
};
/** A hall of the works whose side stands open, with a floor of boards before it. */
export const openHall = () => {
  const cream = 0x8a7c75;
  const green = 0x3a4a3a;
  const rust = 0x7a452c;
  return [
    ...block([-15.6, 6.2], [2, 2.5], [-11, 9.4], 0x5b6266),
    ...flip(
      gabled({
        x: [-11, 9.4],
        z: [-15.6, -3.6],
        y: [2.5, 8.6, 8.7],
        walls: cream,
        over: [0, 0, 0],
      }),
    ).slice(0, 12),
    ...[-11, 9].flatMap((z) =>
      wall(
        'z',
        [z, z + 0.4],
        [
          [-15.6, 8.6],
          [6.2, 8.6],
          [-4.7, 14.2],
        ],
        cream,
      ),
    ),
    ...flip(plate([-11.6, 0], [-16.4, 8.2], [-4.7, 14.7], 0.35, rust, SNOW)),
    ...flip(plate([0, 10], [-16.4, 8.2], [-4.7, 14.7], 0.35, rust, rust)),
    ...flip(plate([-11.6, -3], [7, 8.2], [-4.7, 14.7], 0.35, rust, SNOW)),
    ...flip(plate([3, 10], [7, 8.2], [-4.7, 14.7], 0.35, rust, SNOW)),
    ...steps(-3, 3, 2).flatMap(([a]) => beam([6.8, 8.3, a], [-4.7, 14.5, a], 0.3, green)),
    ...[-10.8, -5.8, -0.8, 4.2, 9.2].flatMap((z) =>
      block([5.8, 6.2], [2.5, 8.6], [z - 0.2, z + 0.2], green),
    ),
    ...[-15.62].flatMap((x) =>
      holes(
        'x',
        [x],
        [
          [-8, -4.6],
          [2, 5.4],
        ],
        [3.8, 6.6],
        0xb6babc,
        green,
      ),
    ),
    ...holes('z', [9.42], [[-13.4, -11.6]], [2.6, 5], 0x5b3f33, green),
    ...boards([7, 15.6], [-6, 15], 1.6, { along: 'z', wide: 0.8, seed: 8 }),
  ];
};
/** A wagon with a tank for grain, on its frame. */
export const tankWagon = () => {
  const tank = 0x676a5e;
  const iron = 0x3a2422;
  return [
    ...block([-7.6, 7.6], [1.6, 2.4], [-1.9, 1.9], iron),
    ...[-5.6, 5.6].flatMap((x) =>
      [-1.1, 1.1].flatMap((s) =>
        [-1, 1].flatMap((z) =>
          tube([x + s, 0.7, z * 1.5 - 0.1], [x + s, 0.7, z * 1.5 + 0.1], 0.7, 0.7, 9, 0x2a2020),
        ),
      ),
    ),
    ...tube([-7.2, 4.2, 0], [7.2, 4.2, 0], 1.95, 1.95, 10, tank),
    ...[-5, -1.8, 1.8, 5].flatMap((x) =>
      tube([x - 0.12, 4.2, 0], [x + 0.12, 4.2, 0], 2.02, 2.02, 10, mix(tank, 0, 0.25)),
    ),
    ...tube([0, 6, 0], [0, 6.9, 0], 0.8, 0.8, 8, tank),
  ];
};
/** A round hut of iron sheets, green below and pink above, with a gate at +x. */
export const roundHut = () => {
  const arch = (r, k = 1) =>
    [
      [-1, 0],
      [-1, 0.42],
      [-0.86, 0.72],
      [-0.52, 0.94],
      [0, 1],
      [0.52, 0.94],
      [0.86, 0.72],
      [1, 0.42],
      [1, 0],
    ].map(([u, v]) => [-0.8 + u * 5.1 * r, 2.6 + v * 6.2 * k]);
  const shell = arch(1);
  const lid = arch(1.05, 1.05);
  return [
    ...block([-6.2, 5], [0, 2.6], [-5.8, 4.4], 0x45403f),
    ...block([5, 7.4], [0, 2], [-3.4, 2.4], 0x45403f, { lid: SNOW }),
    ...wall('x', [-6, 4.8], shell, 0x8d706a),
    ...shell.slice(1).flatMap((b, i) =>
      i < 1 || i > 6
        ? []
        : between(
            [
              [-6.1, ...shell[i]],
              [5, ...shell[i]],
              [5, ...b],
              [-6.1, ...b],
            ].map(([x, z, y]) => [x, y, z]),
            [
              [-6.1, ...lid[i]],
              [5, ...lid[i]],
              [5, ...lid[i + 1]],
              [-6.1, ...lid[i + 1]],
            ].map(([x, z, y]) => [x, y, z]),
            { sides: SNOW },
          ),
    ),
    ...[-5.95, 4.25].flatMap((z) => block([-6.05, 4.9], [2.6, 5.4], [z, z + 0.1], 0x47654e)),
    ...[-6.06, 4.8].flatMap((x) => block([x, x + 0.08], [2.6, 5.2], [-5.8, 4.2], 0x47654e)),
    ...hole('x', 4.9, [-3.2, 1.6], [2.7, 6], 0x6b332c, 0x55403a),
    ...holes('z', [4.36, -5.96], [[-4.2, -1.4]], [5, 6], 0x9fb2ba),
    ...holes(
      'x',
      [4.96],
      [
        [-2.9, -1],
        [-0.6, 1.3],
      ],
      [4.8, 5.6],
      0x9fb2ba,
    ),
    ...tube([-6.1, 2, -0.6], [-6.1, 12, -0.6], 0.09, 0.05, 5, LINE),
  ];
};
/** Steps with a railing on both sides from the lower to the upper end of a room, along x: up towards -x. */
export const flight = ({ x, y, z }, { color = 0x5b504b, snow = true } = {}) => {
  const top = y[1] - 1.1;
  return [
    ...stairs([x[1], y[0], mid(z)], [x[0], top, mid(z)], size(z) * 0.86, color),
    ...[z[0] + 0.08, z[1] - 0.08].flatMap((w) => [
      ...beam([x[1], y[0] + 0.15, w], [x[0], top + 0.15, w], 0.12, color, 0.26),
      ...beam(
        [x[1], y[0] + 1.05, w],
        [x[0], y[1] - 0.05, w],
        0.1,
        snow ? mix(SNOW, color, 0.3) : color,
      ),
      ...steps(0, 1, 0.12).flatMap(([t]) => {
        const [u, h] = [x[1] + (x[0] - x[1]) * t, y[0] + (top - y[0]) * t];
        return beam([u, h + 0.1, w], [u, h + 1.05, w], 0.07, color);
      }),
    ]),
  ];
};
/** A trawler: a dark red hull along z with its bow at -z, a house in the middle and a mast with two booms. */
export const trawler = ({ x, y, z }) => {
  const red = 0x4b211f;
  const pale = 0x7f888c;
  const m = mid(x);
  const w = size(x) / 2;
  const half = [
    [0, 0],
    [0.08, 0.36],
    [0.2, 0.74],
    [0.34, 0.95],
    [0.55, 1],
    [0.86, 0.96],
    [1, 0.8],
  ];
  const loop = (h, k, from = 0, to = 1) => {
    const at = ([u, v], s) => [m + s * v * w * k, h, z[0] + size(z) * (from + (to - from) * u)];
    return [
      ...half.map((p) => at(p, 1)),
      ...half
        .slice(1)
        .reverse()
        .map((p) => at(p, -1)),
    ].reverse();
  };
  const d = size(z) / 75;
  const h0 = y[0];
  const mast = [m, y[1], z[0] + size(z) * 0.55];
  const boom = 0x6b6f71;
  return [
    ...between(loop(h0, 0.2, 0.12, 0.94), loop(h0 + 6 * d, 0.8, 0.05, 0.97), { sides: red }),
    ...between(loop(h0 + 6 * d, 0.8, 0.05, 0.97), loop(h0 + 13 * d, 0.98, 0.01, 1), { sides: red }),
    ...between(loop(h0 + 13 * d, 0.98, 0.01, 1), loop(h0 + 16.4 * d, 1), {
      sides: pale,
      lid: 0x5e5145,
    }),
    ...between(loop(h0 + 16.4 * d, 1, 0, 0.44), loop(h0 + 21 * d, 0.98, 0.01, 0.42), {
      sides: pale,
      lid: SNOW,
    }),
    ...block(
      [m - 7 * d, m + 7 * d],
      [h0 + 21 * d, h0 + 28 * d],
      [z[0] + 13 * d, z[0] + 34 * d],
      pale,
      { lid: SNOW },
    ),
    ...block(
      [m - 4.5 * d, m + 4.5 * d],
      [h0 + 28 * d, h0 + 32 * d],
      [z[0] + 19 * d, z[0] + 28 * d],
      pale,
      { lid: SNOW },
    ),
    ...block(
      [m - 7.1 * d, m + 7.1 * d],
      [h0 + 24 * d, h0 + 26.4 * d],
      [z[0] + 15 * d, z[0] + 32 * d],
      0x3a5462,
    ),
    ...tube([mast[0], h0 + 16 * d, mast[2]], mast, 0.9 * d, 0.5 * d, 7, boom),
    ...beam([m, h0 + 17 * d, mast[2]], [m, y[1] - 8 * d, z[1] - 10 * d], 0.8 * d, boom),
    ...beam([m, y[1] - 4 * d, mast[2]], [m, h0 + 21 * d, z[0] + 5 * d], 0.14 * d, LINE),
    ...[-1, 1].flatMap((s) =>
      beam([m, y[1] - 2 * d, mast[2]], [m + s * w * 0.9, h0 + 17 * d, mast[2]], 0.14 * d, LINE),
    ),
    ...beam([m, y[1] - 1 * d, mast[2]], [m, y[1] - 8 * d, z[1] - 10 * d], 0.14 * d, LINE),
    ...block(
      [m - 0.8 * d, m + 0.8 * d],
      [h0 + 1 * d, h0 + 10 * d],
      [z[1] - 3 * d, z[1] - 0.5 * d],
      red,
    ),
  ];
};
/** The tank that takes the dust from the air of the mine, on an iron frame with wide pipes. */
export const dustTank = ({ y }) => {
  const mint = 0x7ba08d;
  const iron = 0x3e3d40;
  const pipe = 0x55585b;
  const bend = (points) => points.slice(1).flatMap((b, i) => tube(points[i], b, 1, 1, 8, pipe));
  return [
    ...[-3.4, 3.4].flatMap((x) =>
      [-3.4, 3.4].flatMap((z) =>
        block([x - 0.22, x + 0.22], [y[0], 15], [z - 0.22, z + 0.22], iron),
      ),
    ),
    ...[
      [1, 7.6],
      [8, 14.8],
    ].flatMap((h) =>
      [-3.4, 3.4].flatMap((s) => [
        ...cross4([-3.4, 3.4], [s, s], h, iron),
        ...cross4([s, s], [-3.4, 3.4], h, iron),
        ...beam([-3.4, h[1], s], [3.4, h[1], s], 0.4, iron),
        ...beam([s, h[1], -3.4], [s, h[1], 3.4], 0.4, iron),
      ]),
    ),
    ...between(ring(8, 4, 0.7), ring(8, 13, 3.1), { sides: mint }),
    ...between(ring(8, 13, 3.2), ring(8, 21.4, 3.2), { sides: mint, lid: SNOW }),
    ...bend([
      [0, 17, -2.6],
      [0, 17, -5.6],
      [0, 24.6, -5.6],
      [5, 24.6, -5.6],
    ]),
    ...bend([
      [0, 18, 2.6],
      [0, 18, 6.4],
      [0, 7, 6.4],
      [5, 7, 6.4],
    ]),
  ];
};
/** The low house of concrete over two pumps. */
export const pumpBase = () => [
  ...between(
    [
      [-6, -0.4, -4.1],
      [6, -0.4, -4.1],
      [6, -0.4, 10.2],
      [-6, -0.4, 10.2],
    ],
    [
      [-6, 1.8, -4.1],
      [6, 1.8, -4.1],
      [6, 1.8, 8.6],
      [-6, 1.8, 8.6],
    ],
    { sides: 0x454c45 },
  ),
  ...[-1.9, 1.7].flatMap((x) => tube([x, 1.8, 4], [x, 2.3, 4], 1.7, 1.7, 10, 0x4c2f30)),
  ...[-3.9, 3.6].flatMap((x) => block([x - 0.1, x + 0.1], [1.8, 10], [-1, -0.8], LINE)),
  ...rail([-6, 1.8, -4], [6, 1.8, -4], 1.2, LINE, { every: 2 }),
  ...[-6, 6].flatMap((x) => rail([x, 1.8, -4], [x, 1.8, 8.4], 1.2, LINE, { every: 2 })),
];
/** A portal of concrete, wide enough for trucks. */
export const minePortal = ({ y, z }) => {
  const c = 0x55585a;
  const s = (k) =>
    wall(
      'z',
      z,
      [
        [k * 6.8, y[0]],
        [k * 4.4, y[0]],
        [k * 3.9, y[1] - 1.7],
        [k * 5.6, y[1]],
      ],
      c,
    );
  return [...s(1), ...s(-1), ...block([-5.6, 5.6], [y[1] - 1.7, y[1]], z, c, { lid: SNOW })];
};
/** A ramp of boards that leads into the water. */
export const slipway = () => {
  const c = 0x4a302b;
  const deck = [
    ...plate([-5.2, 5.2], [-13.5, 0.2], [1.2, 4.6], 0.3, c, mix(c, 0xffffff, 0.08)),
    ...block([-5.2, 5.2], [4.3, 4.6], [1.2, 6.2], c, { lid: mix(c, 0xffffff, 0.08) }),
    ...[-4.4, 0, 4.4].flatMap((x) => beam([x, 0, -13.2], [x, 4.3, 1.2], 0.4, mix(c, 0, 0.2))),
    ...steps(-12, 1, 3.2).flatMap(([a]) =>
      beam([-5, 0.3 + (a + 13.5) * 0.3, a], [5, 0.3 + (a + 13.5) * 0.3, a], 0.3, mix(c, 0, 0.2)),
    ),
  ];
  return deck;
};
/** The steam engine with its cab in front, at -z, and the boiler behind it. */
export const steamEngine = () => {
  const green = 0x2f4242;
  const dark = 0x1f2429;
  const blue = 0x232b3a;
  const wheel = (z, r) =>
    [-0.72, 0.72]
      .flatMap((x) => [
        ...tube([x - 0.1, r + 0.3, z], [x + 0.1, r + 0.3, z], r, r, 12, 0x2b2627),
        ...tube([x - 0.13, r + 0.3, z], [x + 0.13, r + 0.3, z], r * 0.72, r * 0.72, 12, 0x3d3a3b),
        ...tube([x - 0.16, r + 0.3, z], [x + 0.16, r + 0.3, z], r * 0.2, r * 0.2, 6, 0x2b2627),
      ])
      .concat(beam([-0.7, r + 0.3, z], [0.7, r + 0.3, z], 0.16, dark));
  return [
    ...[-2.3, 0, 2.3].flatMap((z) => wheel(z, 1)),
    ...[-6, -4.2, 4.2, 6].flatMap((z) => wheel(z, 0.5)),
    ...block([-0.6, 0.6], [1.5, 2.1], [-6.8, 7.2], dark),
    ...tube([0, 3.4, -0.8], [0, 3.4, 7.2], 1.38, 1.3, 12, green),
    ...[0.6, 2.8, 5, 7].flatMap((z) =>
      tube([0, 3.4, z - 0.06], [0, 3.4, z + 0.06], 1.42, 1.42, 12, dark),
    ),
    ...tube([0, 4.6, 6.2], [0, 5.9, 6.2], 0.32, 0.42, 8, dark),
    ...tube([0, 4.6, 2.6], [0, 5.2, 2.6], 0.45, 0.4, 8, green),
    ...block([-1.5, 1.5], [2.2, 3.4], [-6.9, -0.7], green),
    ...block([-1.5, 1.5], [4.3, 4.7], [-6.9, -0.7], green),
    ...[-6.9, -5.6, -4.4, -2.5, -0.9].flatMap((z) =>
      [-1.5, 1.38].flatMap((x) => block([x, x + 0.12], [3.4, 4.3], [z, z + 0.2], green)),
    ),
    ...[-1.46, 1.42].flatMap((x) => block([x, x + 0.05], [3.4, 4.3], [-6.8, -0.8], GLASS)),
    ...block([-1.4, 1.4], [3.4, 4.3], [-6.92, -6.85], GLASS),
    ...[-1.52, 1.48].flatMap((x) => block([x, x + 0.05], [2.1, 4.2], [-5.5, -4.5], dark)),
    ...[1, -1].flatMap((s) =>
      between(
        [
          [0, 5, -7.4],
          [0, 5, 0],
          [s * 1.85, 4.5, 0],
          [s * 1.85, 4.5, -7.4],
        ].slice(...(s > 0 ? [0] : [0])),
        [
          [0, 5.12, -7.4],
          [0, 5.12, 0],
          [s * 1.85, 4.62, 0],
          [s * 1.85, 4.62, -7.4],
        ],
        { sides: green, lid: mix(SNOW, green, 0.35) },
      ),
    ),
    ...tube([0, 5.2, -7.5], [0, 5.2, -6.6], 0.3, 0.26, 8, 0x8b8a80),
    ...between(
      [
        [-1.6, 0.4, -8.3],
        [1.6, 0.4, -8.3],
        [1.6, 0.4, -6.6],
        [-1.6, 0.4, -6.6],
      ],
      [
        [-1.6, 2, -7.1],
        [1.6, 2, -7.1],
        [1.6, 2, -5.6],
        [-1.6, 2, -5.6],
      ],
      { sides: blue },
    ),
    ...[-1.2, -0.4, 0.4, 1.2].flatMap((x) =>
      beam([x, 0.45, -8.34], [x, 1.95, -7.14], 0.1, 0x3d4a5e),
    ),
  ];
};
/** A lookout of timber with a railing and a tall pole. */
export const lookout = () => {
  const w = 0x64564c;
  return [
    ...[-1.4, 1.2, 2.8].flatMap((x) =>
      [-3.2, 1.6].flatMap((z) => [
        ...block([x - 0.16, x + 0.16], [0, 6.2], [z - 0.16, z + 0.16], w),
        ...beam([x, 4.6, z], [x, 6, z + (z < 0 ? 1.2 : -1.2)], 0.14, w),
      ]),
    ),
    ...boards([-3, 3], [-3.8, 2], 6.4, { color: w, wide: 0.5, missing: 0.04 }),
    ...block([-3, 3], [6, 6.25], [-3.4, -3.1], w),
    ...block([-3, 3], [6, 6.25], [1.3, 1.6], w),
    ...[
      [-3, -3.7, 3, -3.7],
      [-3, 1.9, 1.4, 1.9],
      [-3, -3.7, -3, 1.9],
      [3, -3.7, 3, 0],
    ].flatMap(([a, b, c, d]) => rail([a, 6.4, b], [c, 6.4, d], 1.1, w, { every: 1.4 })),
    ...tube([-3.4, 6, -0.9], [-3.4, 16.5, -0.9], 0.09, 0.05, 5, w),
  ];
};
/** The hidden shed over the platform of the train: one long roof that leans, on a wall of concrete. */
export const trainShed = () => {
  const stone = 0x4a5353;
  const wood = 0x5f504a;
  return [
    ...block([-19, 19.4], [0, 6.3], [-9.6, 0.8], stone),
    ...block([-19, 19.4], [6.3, 8.4], [-9.6, 0.4], wood),
    ...block([-19, 19.4], [0, 5.4], [9.6, 11.8], stone),
    ...block([-19, 19.4], [5, 5.4], [0.8, 9.6], 0x3a3230, { lid: 0x57483f }),
    ...plate([-19.6, 19.6], [12.6, 11.6], [-11.6, 16], 0.4, 0x857b72, 0x8b8178),
    ...steps(-19, 19.4, 5.4).flatMap(([a]) => [
      ...block([a, a + 0.35], [5.4, 11.6], [10.4, 10.75], wood),
      ...block([a, a + 0.35], [8.4, 14.6], [-9.4, -9], wood),
      ...beam([a, 9, -9], [a, 14.6, -12.6], 0.3, wood),
      ...beam([a, 11.4, 4], [a, 15, -8], 0.3, wood),
      ...beam([a, 5, 11.4], [a, 9.4, 14.6], 0.3, wood),
    ]),
    ...rail([-19, 5.4, 2.2], [19.4, 5.4, 2.2], 3.4, wood, { every: 1.2 }),
  ];
};
/** A wagon for ore: a trough on two ladders with hoppers below. */
export const oreWagon = () => {
  const c = 0x33201d;
  return [
    ...between(
      [
        [-1.4, 0.2, -5.2],
        [1.4, 0.2, -5.2],
        [1.4, 0.2, 5.2],
        [-1.4, 0.2, 5.2],
      ],
      [
        [-1.5, 3.3, -6.8],
        [1.5, 3.3, -6.8],
        [1.5, 3.3, 6.8],
        [-1.5, 3.3, 6.8],
      ],
      { sides: c, lid: 0x1d1413 },
    ),
    ...[-6.7, 6.5].flatMap((z) =>
      [-1.6, 1.45].flatMap((x) => block([x, x + 0.15], [0, 3.3], [z, z + 0.2], c)),
    ),
    ...[-1.4, 1.4].flatMap((z) =>
      tip(
        [
          [-1.4, 0.2, z - 1.2],
          [1.4, 0.2, z - 1.2],
          [1.4, 0.2, z + 1.2],
          [-1.4, 0.2, z + 1.2],
        ].reverse(),
        [0, -1, z],
        mix(c, 0, 0.2),
      ),
    ),
    ...block([-1.6, 1.6], [3.2, 3.4], [-6.9, 6.9], mix(c, 0xffffff, 0.08), { lid: 0x1d1413 }),
  ];
};
/** An open shed with a roof that leans to the back, under thick snow; its ends are closed with boards. */
export const leanShed = ({ x, y, z }) => {
  const w = 0x4d3a33;
  const high = y[1] - size(y) * 0.1;
  const low = y[0] + size(y) * 0.64;
  return [
    ...[x[0] + 0.5, mid(x), x[1] - 0.7].flatMap((a) => [
      ...block([a, a + 0.35], [y[0], high - 0.5], [z[1] - 1, z[1] - 0.65], w),
      ...block([a, a + 0.35], [y[0], low], [z[0] + 0.6, z[0] + 0.95], w),
    ]),
    ...[x[0] + 0.5, x[1] - 0.7].flatMap((a) =>
      wall(
        'x',
        [a, a + 0.25],
        [
          [z[0] + 0.7, y[0] + 0.3],
          [z[1] - 0.8, y[0] + 0.3],
          [z[1] - 0.8, high - 0.6],
          [z[0] + 0.7, low],
        ],
        mix(w, 0xffffff, 0.08),
      ),
    ),
    ...[0.5, 0.9].flatMap((f) =>
      block(
        [x[0] + 0.5, x[1] - 0.5],
        [y[0] + (high - y[0]) * f - 0.3, y[0] + (high - y[0]) * f],
        [z[1] - 0.95, z[1] - 0.7],
        w,
      ),
    ),
    ...plate(x, [z[1], high - 0.1], [z[0], low], 0.3, w, w),
    ...plate(
      [x[0] + 0.1, x[1] - 0.1],
      [z[1] - 0.1, y[1] - 0.3],
      [z[0] + 0.1, low + 0.4],
      0.5,
      SNOW,
      SNOW,
    ),
  ];
};
/** The yellow tank from which steam engines take water, on a red iron foot. */
export const yellowTank = ({ x, y, z }) => {
  const c = [mid(x), mid(z)];
  const h = size(y);
  const at = (f) => y[0] + h * f;
  const red = 0x5c2f2b;
  const yellow = 0x8f7a2c;
  const loop = (f, r) => ring(8, at(f), r, 0.5, c);
  return [
    ...between(loop(0, 0.85), loop(0.42, 0.75), { sides: red }),
    ...[-1, 1].flatMap((s) =>
      [-1, 1].flatMap((t) =>
        beam(
          [c[0] + s * 1.5, y[0], c[1] + t * 1.5],
          [c[0] + s * 1.3, at(0.44), c[1] + t * 1.3],
          0.16,
          red,
        ),
      ),
    ),
    ...[0.14, 0.3].flatMap((f) =>
      [-1.45, 1.45].flatMap((s) => [
        ...beam([c[0] - 1.45, at(f), c[1] + s], [c[0] + 1.45, at(f), c[1] + s], 0.12, red),
        ...beam([c[0] + s, at(f), c[1] - 1.45], [c[0] + s, at(f), c[1] + 1.45], 0.12, red),
      ]),
    ),
    ...between(loop(0.42, 1.2), loop(0.5, 1.7), { sides: red }),
    ...between(loop(0.5, 1.7), loop(0.86, 1.7), { sides: yellow }),
    ...loop(0.5, 1.72).flatMap((p, i) => beam(p, loop(0.86, 1.72)[i], 0.14, mix(yellow, 0, 0.35))),
    ...tip(loop(0.86, 2), [c[0], y[1], c[1]], SNOW, red),
  ];
};
/** A tank of boards on four legs, with a spout to one side. */
export const boardTank = ({ x, y, z }) => {
  const c = [x[0] + 2.2, mid(z)];
  const h = size(y);
  const at = (f) => y[0] + h * f;
  const wood = 0x5f4c37;
  const loop = (f, r) => ring(10, at(f), r, 0, c);
  return [
    ...[-1.4, 1.4].flatMap((s) =>
      [-1.4, 1.4].flatMap((t) =>
        beam([c[0] + s * 1.1, y[0], c[1] + t * 1.1], [c[0] + s, at(0.42), c[1] + t], 0.36, wood),
      ),
    ),
    ...[-1.45, 1.45].flatMap((s) => [
      ...cross4([c[0] - 1.45, c[0] + 1.45], [c[1] + s, c[1] + s], [at(0.04), at(0.38)], wood),
      ...cross4([c[0] + s, c[0] + s], [c[1] - 1.45, c[1] + 1.45], [at(0.04), at(0.38)], wood),
    ]),
    ...block([c[0] - 2.1, c[0] + 2.1], [at(0.42), at(0.46)], [c[1] - 2.1, c[1] + 2.1], wood, {
      lid: SNOW,
    }),
    ...between(loop(0.46, 1.6), loop(0.82, 1.55), { sides: mix(wood, 0xffffff, 0.06) }),
    ...[0.54, 0.64, 0.74].flatMap((f) =>
      between(loop(f, 1.66), loop(f + 0.012, 1.66), { sides: mix(wood, 0, 0.4) }),
    ),
    ...tip(loop(0.82, 2), [c[0], y[1], c[1]], SNOW, wood),
    ...beam([c[0] + 1.6, at(0.76), c[1] + 0.6], [c[0] + 2.4, at(0.4), c[1] + 1], 0.3, wood),
    ...beam([c[0] + 2.4, at(0.4), c[1] + 1], [x[1], at(0.32), z[1] - 0.2], 0.3, wood),
  ];
};
/** A shed over the rails that snow slides broke: leaning frames below what is left of its snowy roof. */
export const brokenSnowShed = () => {
  const wood = 0x7b736b;
  const dark = 0x635b51;
  return [
    ...[-11.8, -7.2, -2.6, 2, 6.6, 11.6].flatMap((x, i) => {
      const lean = [0.5, 1.6, -0.8, 2.2, 0.6, -0.4][i];
      const high = [9.5, 11.2, 12.4, 10.8, 12.8, 11.4][i];
      return [
        ...beam([x, 0, -5], [x + lean, high, -4.4], 0.42, wood),
        ...beam([x, 0, 5.8], [x + lean * 0.6, high - 1.6, 5.4], 0.42, wood),
        ...beam([x + lean, high - 0.4, -5.2], [x + lean * 0.6, high - 1.9, 6.2], 0.4, dark),
        ...beam([x + 0.2, 1.2, -4.8], [x + lean * 0.5, high * 0.6, 5.2], 0.26, dark),
      ];
    }),
    ...[2.4, 5.4, 8.4].flatMap((y) => beam([-11.6, y, -4.9], [11.4, y + 0.6, -4.6], 0.3, dark)),
    ...[2, 4.6].flatMap((y) => beam([1, y, 5.7], [11.8, y + 0.3, 5.6], 0.3, wood)),
    ...beam([-10, 0.2, 7.6], [-4.4, 5.8, 3.6], 0.32, wood),
    ...beam([-1.6, 0.2, 8.4], [1.8, 6.4, 4.2], 0.32, dark),
    ...beam([5, 0.2, -6.8], [9.6, 4.2, 1.4], 0.32, wood),
  ];
};
/** The hut of a telegraph line on short posts: a sloping snowy roof, a door with steps, and a boardwalk. */
export const telegraphHut = () => {
  const pale = 0xb6b0ad;
  const wood = 0x86766d;
  const base = 0x625a64;
  return [
    ...wall(
      'x',
      [-2.2, 2.2],
      [
        [-3.4, 1.6],
        [1.4, 1.6],
        [1.4, 4.7],
        [-3.4, 5.5],
      ],
      pale,
    ),
    ...block([-2.3, 2.3], [1, 1.7], [-3.5, 1.5], base),
    ...[-2.1, 1.7].flatMap((x) =>
      [-3.2, -0.9, 1].flatMap((z) => block([x, x + 0.4], [0, 1], [z, z + 0.4], base)),
    ),
    ...plate([-2.45, 2.5], [-3.75, 5.54], [1.8, 4.62], 0.16, 0x8b5d46, 0x9e674b),
    ...plate([-2.35, 2.3], [-3.85, 5.7], [1.2, 4.86], 0.5, SNOW, SNOW),
    ...hole('x', 2.22, [-1.6, -0.5], [1.75, 3.9], 0x3c4446, 0x9a9492),
    ...hole('z', -3.42, [-1, 0.5], [3.9, 4.5], 0x9bb0be, 0x6d6663),
    ...[0.7, 1.05, 1.4].flatMap((y, i) =>
      block([2.3, 3.3 - i * 0.32], [y, y + 0.1], [-1.8, -0.4], wood),
    ),
    ...[2.4, 3.3, 4.2, 5.1, 6, 6.9].flatMap((x) =>
      block([x, x + 0.75], [0.6, 0.72], [-2.5, 0.1], wood),
    ),
    ...[-2.1, -0.3].flatMap((z) => block([2.3, 7.65], [0.42, 0.6], [z, z + 0.18], base)),
    ...[0, 0.75, 1.5, 2.25, 3].flatMap((y, i) =>
      block([-0.75, 2.2], [y, y + 0.75], [-3.75 - (i % 2) * 0.1, -3.6], i % 2 ? wood : 0x918275),
    ),
    ...block([0.2, 1.4], [0.7, 3.1], [1.45, 1.6], wood),
    ...block([-0.6, 0.1], [0.7, 2.6], [1.45, 1.6], base),
    ...beam([2, 0.7, 3.8], [4.8, 0.7, 1.6], 0.3, wood),
  ];
};
/** A fishing hut that lost its roof: jagged green walls with snow on their tops, and a scrap of the roof over a corner. */
export const rooflessHut = () => {
  const green = 0x436a43;
  const inner = 0x33261e;
  const foot = 0x4a3228;
  const [x0, x1, z0, z1] = [-3.3, 0.35, -2.15, 1.05];
  // The top of a wall in steps: [where it starts, where it ends, its height at both ends].
  const jagged = (side, at, tops) =>
    tops.flatMap(([a, b, ha, hb]) => {
      const profile = (low, ya, yb) => [
        [a, low],
        [b, low],
        [b, yb],
        [a, ya],
      ];
      const slab = (from, to, shape, color) => wall(side, [from, to], shape, color);
      return [
        ...slab(at - 0.06, at + 0.06, profile(0.2, ha, hb), green),
        ...slab(
          at - 0.1,
          at + 0.1,
          [
            [a, ha],
            [b, hb],
            [b, hb + 0.12],
            [a, ha + 0.12],
          ],
          SNOW,
        ),
      ];
    });
  return [
    ...block([x0 - 0.05, x1 + 0.05], [0, 0.22], [z0 - 0.05, z1 + 0.05], foot, { lid: inner }),
    ...jagged('z', z1, [
      [x0, -2.6, 1.9, 1.8],
      [-2.6, -1.5, 1.8, 2.2],
      [-1.5, -0.6, 2.2, 2.8],
      [-0.6, x1, 2.8, 2.8],
    ]),
    ...jagged('z', z0, [
      [x0, -2.3, 2.7, 2.4],
      [-2.3, -1.2, 2.4, 2.1],
      [-1.2, x1, 2.1, 2.7],
    ]),
    ...jagged('x', x0, [
      [z0, -1.2, 2.7, 2.3],
      [-1.2, z1, 2.3, 1.9],
    ]),
    ...jagged('x', x1, [
      [z0, -1.1, 2.7, 2.2],
      [0.2, z1, 2.4, 2.9],
    ]),
    ...block([x1 - 0.1, x1 + 0.12], [0.2, 2.3], [-1.25, -1.05], foot),
    ...block([x1 - 0.1, x1 + 0.12], [0.2, 2.3], [0.15, 0.35], foot),
    ...block([x1 - 0.1, x1 + 0.12], [2.2, 2.4], [-1.25, 0.35], foot, { lid: SNOW }),
    ...[-3.1, -1.55].flatMap((x) => block([x, x + 0.14], [1.8, 2.9], [z1 - 0.2, z1 - 0.06], foot)),
    ...[-1.25, -0.8, -0.35, 0.1].flatMap((x) =>
      plate([x, x + 0.34], [-0.45, 3.6], [1.45, 2.8], 0.12, foot, SNOW),
    ),
    ...[0.1, 1].flatMap((z) =>
      beam([-1.3, 3.55 - (z + 0.45) * 0.42, z], [0.45, 3.55 - (z + 0.45) * 0.42, z], 0.12, foot),
    ),
  ];
};
/** A small concrete works on a high base: a raised skylight, three chutes at +x, and an annex at -x. */
export const pumpWorks = () => {
  const grey = 0x676d72;
  const base = 0x565e5e;
  const rust = 0x5e3a35;
  return [
    ...block([-6.1, 3.7], [0, 2.5], [-4.7, 3.9], base),
    ...block([-8.3, -6.1], [0, 2.7], [-4.5, 2.6], base, { lid: SNOW }),
    ...block([3.7, 5.6], [0, 2.6], [-3.9, 4.6], base, { lid: SNOW }),
    ...block([-5.9, 3.4], [2.5, 6.1], [-4.4, 3.6], grey),
    ...block([-6.1, 3.7], [6.1, 6.45], [-4.7, 3.9], mix(grey, 0, 0.15), { lid: SNOW }),
    ...wall(
      'z',
      [-4.5, 0.4],
      [
        [-1.5, 6.4],
        [3.6, 6.4],
        [3.6, 7.1],
        [-1.5, 6.6],
      ],
      0x5b7284,
    ),
    ...beam([-1.8, 6.75, -2.05], [3.8, 7.35, -2.05], 5.3, SNOW, 0.35),
    ...hole('z', 3.62, [-4.9, -2.6], [4.8, 5.5], 0x5c7488, 0x4b4f53),
    ...hole('z', -4.42, [-5, -2.7], [4.8, 5.5], 0x5c7488, 0x4b4f53),
    ...hole('x', 3.42, [1.3, 2.7], [2.6, 4.7], 0x6b4a43, 0x44393a),
    ...block([3.4, 4.3], [4.9, 5.15], [1, 2.9], grey, { lid: SNOW }),
    ...hole('x', -5.92, [1, 2.2], [2.6, 4.8], 0x6b4a43, 0x44393a),
    ...block([-7.9, -5.9], [2.7, 4], [-4, -0.7], 0x6c5a4c, { lid: SNOW }),
    ...hole('x', -7.92, [-1.8, -0.9], [2.9, 3.8], 0x2a2a2b, 0x4b4f53),
    ...[-3.3, -2.3, -1.3].flatMap((z) => [
      ...beam([3.5, 4.8, z], [6.3, 2.9, z], 0.6, rust),
      ...block([3.8, 4.4], [2.6, 3.2], [z - 0.3, z + 0.3], rust, { lid: SNOW }),
    ]),
    ...[-3.8, -0.7].flatMap((z) =>
      [3.8, 5.4].flatMap((x) =>
        block([x, x + 0.16], [2.6, x < 5 ? 5.4 : 4.1], [z, z + 0.16], rust),
      ),
    ),
    ...block([3.8, 3.96], [5.3, 5.45], [-3.8, -0.6], rust),
  ];
};
/** Patches of snow on a roof that falls from its ridge along z or x: [from, to] along it, and how far down they start and end. */
const roofSnow = (axis, [low, high], eaves, patches) =>
  patches.flatMap(([side, a, b, from, to]) => {
    const spot = (along, part, up) => {
      const out = mid([eaves[0], eaves[1]]) + side * (size(eaves) / 2) * part;
      const h = high - (high - low) * part + up;
      return axis === 'x' ? [along, h, out] : [out, h, along];
    };
    const four = (up) => [spot(a, from, up), spot(b, from, up), spot(b, to, up), spot(a, to, up)];
    return between(four(0.02), four(0.3), { sides: mix(SNOW, 0, 0.12), lid: SNOW });
  });
/** The engine hall of a mine: brown boards on a stone base, red trims, a wide door in both ends. */
export const engineHall = () => {
  const brown = 0x7b6a59;
  const base = 0x5b585c;
  const red = 0x94595c;
  const roof = 0x5f5b57;
  const [x0, x1, z0, z1] = [-12, 10.2, -8.3, 11];
  const m = mid([z0, z1]);
  const slope = (s) =>
    between(
      [
        [x0 - 0.3, 10.5, m + s * 10.4],
        [x1 + 0.3, 10.5, m + s * 10.4],
        [x1 + 0.3, 16.5, m],
        [x0 - 0.3, 16.5, m],
      ],
      [
        [x0 - 0.3, 10.9, m + s * 10.4],
        [x1 + 0.3, 10.9, m + s * 10.4],
        [x1 + 0.3, 16.9, m],
        [x0 - 0.3, 16.9, m],
      ],
      { sides: red, lid: roof },
    );
  return [
    ...block([x0 - 0.3, x1 + 0.2], [0, 4.5], [z0 - 0.2, z1 + 0.3], base),
    ...block([x0, x1], [4.5, 10.6], [z0, z1], brown),
    ...wall(
      'x',
      [x0, x1],
      [
        [z0, 10.6],
        [z1, 10.6],
        [m, 16.4],
      ],
      brown,
    ),
    ...block([x0 - 0.1, x1 + 0.1], [10.3, 10.6], [z0 - 0.1, z1 + 0.1], red),
    ...slope(1),
    ...slope(-1),
    ...roofSnow(
      'x',
      [10.9, 16.9],
      [m - 10.4, m + 10.4],
      [
        [1, -12.2, -4, 0.02, 0.98],
        [1, -3.6, 9.6, 0.55, 0.98],
        [1, 2, 10.2, 0.02, 0.3],
        [-1, -6, 3, 0.02, 0.5],
        [-1, 4.5, 10.2, 0.05, 0.95],
        [-1, -12, -7, 0.6, 0.98],
      ],
    ),
    ...[-6.3, 4.1].flatMap((x) => [
      ...hole('z', z1 + 0.02, [x - 1.6, x + 1.6], [6.4, 8.6], 0x7f97a6, red),
      ...hole('z', z0 - 0.02, [x - 1.6, x + 1.6], [6.4, 8.6], 0x7f97a6, red),
    ]),
    ...[x0 - 0.02, x1 + 0.02].flatMap((x) => [
      ...hole('x', x, [-2, 3.4], [4.6, 9], 0x8a7768, red),
      ...hole('x', x, [0.6, 2], [12.4, 13.7], 0x7f97a6, red),
    ]),
    ...hole('x', x0 - 0.02, [-5, -3.9], [4.6, 6.8], 0x2f2b2a),
    ...[-5.9, -4.3].flatMap((z) => beam([x1 + 3.6, 2.8, z], [x1, 13.2, z], 0.2, 0x5b3b33)),
    ...[0.12, 0.3, 0.48, 0.66, 0.84].flatMap((p) => {
      const at = [x1 + 3.6 - 3.6 * p, 2.8 + 10.4 * p];
      return beam([...at, -5.9], [...at, -4.3], 0.16, 0x5b3b33);
    }),
    ...[-1.7, 1.7].flatMap((x) => [
      ...tube([x, 4.5, -10], [x, 9, -10], 1.2, 1.2, 8, 0x5b4234),
      ...tube([x, 6.2, -10], [x, 7.4, -10], 1.25, 1.25, 8, 0x8a5a35),
    ]),
  ];
};
/** The main hall of a mine with a lower wing at both sides; its roof has holes. */
export const mineHall = () => {
  const brown = 0x7d6d5b;
  const base = 0x63625f;
  const roof = 0x5e5f5d;
  const [z0, z1] = [-16.6, 13.8];
  const slope = (a, b, span) => {
    const four = (up) => [
      [a[0], a[1] + up, span[0]],
      [a[0], a[1] + up, span[1]],
      [b[0], b[1] + up, span[1]],
      [b[0], b[1] + up, span[0]],
    ];
    return between(four(0), four(0.35), { sides: mix(roof, 0, 0.2), lid: roof });
  };
  const main = [
    [13, 12.2],
    [1.5, 18],
    [-11.6, 11.4],
  ];
  return [
    ...block([-18, 18.2], [0, 4.4], [z0, z1], base),
    ...block([-10.4, 12], [4.4, 11.8], [z0, z1], brown),
    ...block([-18, -10.4], [4.4, 8.8], [z0, z1], brown),
    ...block([12, 18.2], [4.4, 9.2], [-10.6, 7.2], brown),
    ...block([12, 18.2], [4.35, 4.5], [z0, z1], base, { lid: SNOW }),
    ...wall(
      'z',
      [z0, z1],
      [
        [-10.4, 11.8],
        [12, 11.8],
        [1.5, 17.8],
      ],
      brown,
    ),
    ...slope(main[1], main[0], [z0 - 0.3, z1 + 0.3]),
    ...slope(main[2], main[1], [z0 - 0.3, z1 + 0.3]),
    ...slope([-18.4, 9.1], [-10.3, 11], [z0 - 0.3, z1 + 0.3]),
    ...slope([12, 11.6], [18.6, 9.3], [-10.9, 7.5]),
    ...roofSnow(
      'z',
      [11.9, 18.3],
      [-10.6, 13.6],
      [
        [1, -16.8, -9, 0.02, 0.98],
        [1, -8, 4, 0.55, 0.98],
        [1, 5, 14, 0.05, 0.7],
        [-1, -16.8, -6, 0.02, 0.9],
        [-1, -4.5, 4, 0.1, 0.55],
        [-1, 6, 14, 0.4, 0.95],
      ],
    ),
    ...block([12.4, 18.2], [9.7, 10.9], [-10, 6.6], SNOW),
    // The light and the holes of the roof, as dark and pale squares on its slope.
    ...[-10, -3, 7].flatMap((z) =>
      [
        [5.4, 16.15],
        [-3.4, 15.7],
      ].flatMap(([x, y]) =>
        beam(
          [x - 0.9, y + (x > 0 ? 0.55 : -0.45), z],
          [x + 0.9, y - (x > 0 ? 0.45 : -0.55), z],
          3,
          0x8aa1ae,
          0.5,
        ),
      ),
    ),
    ...[
      [-8, 13.5, 9],
      [8, 14.9, 10.5],
    ].flatMap(([x, y, z]) =>
      beam(
        [x - 1.6, y + (x > 0 ? 0.85 : -0.85), z],
        [x + 1.6, y - (x > 0 ? 0.85 : -0.85), z],
        3.4,
        0x2b2927,
        0.3,
      ),
    ),
    ...[-4.2, 1.8, 7.6].flatMap((x) =>
      hole('z', z1 + 0.02, [x - 1.3, x + 1.3], [10, 11.7], 0x7f97a6, 0x6b5a4a),
    ),
    ...hole('z', z1 + 0.02, [-15.6, -12.6], [7.8, 8.6], 0x7f97a6, 0x6b5a4a),
    ...hole('z', z1 + 0.02, [13.6, 15.8], [6, 7.2], 0x7f97a6, 0x6b5a4a),
    ...hole('z', z0 - 0.02, [-8, -1.4], [4.5, 9.9], 0x6f6050, 0x55483b),
    ...hole('z', z0 - 0.02, [4, 10.2], [4.5, 9.9], 0x2e2a27, 0x55483b),
    ...hole('z', z0 - 0.02, [13.6, 15.8], [4.5, 6.6], 0x3b3531, 0x55483b),
    ...[-6.5, 3].flatMap((z) => hole('x', 18.22, [z - 2.6, z + 2.6], [6, 7.3], 0x7f97a6, 0x6b5a4a)),
    ...[-11.4, -4.6, 1.6].flatMap((z) =>
      hole('x', -18.02, [z - 1.7, z + 1.7], [5.4, 7.6], 0x56636b, 0x6b5a4a),
    ),
  ];
};
