import {
  beam,
  between,
  block,
  chance,
  COLORS,
  lattice,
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
  steps,
  swung,
  tube,
  wall,
} from './kit.mjs';
import { drift, rock } from './rocks.mjs';
import { front, left, rear, right } from './houses.mjs';
import { car } from './vehicles.mjs';

// What stands along the roads and in the valleys of Keeper's Pass, Hushed River Valley and Forlorn Muskeg, drawn by hand.

const SNOW = COLORS.snowBlue;
const LOG = 0x565f70;

/** A long wooden bridge along x on trestles, with a rope as a railing. */
export function trestleBridge(room) {
  const long = size(room.x) / 69.1;
  const X = (u) => mid(room.x) + u * long;
  const [y0, z] = [room.y[0], 4];
  const frames = [-23.5, 23.5];
  return [
    ...steps(room.x[0], room.x[1], 1.6).flatMap(([a, b], i) =>
      block(
        [a + 0.03, b - 0.03],
        [6.5, 6.9],
        [-4.4, 4.4],
        mix(0x7a7f8a, i % 2 ? 0 : 0xffffff, 0.06),
      ),
    ),
    ...[-4.2, 4.2].flatMap((w) => [
      ...beam([room.x[0], 7.1, w], [room.x[1], 7.1, w], 0.45, LOG),
      ...beam([X(-31), 4.7, w * 0.62], [X(31), 4.7, w * 0.62], 0.7, LOG),
      ...[-31, -24, -16.5, -9, 0, 9, 16.5, 24, 31].slice(1).flatMap((u, i) => {
        const from = X([-31, -24, -16.5, -9, 0, 9, 16.5, 24][i]);
        const c = mid([from, X(u)]);
        return [
          ...beam([from, 8.7, w], [c, 8.2, w], 0.09, 0x6f6457),
          ...beam([c, 8.2, w], [X(u), 8.7, w], 0.09, 0x6f6457),
        ];
      }),
      ...[-31, -24, -16.5, -9, 0, 9, 16.5, 24, 31].flatMap((u) =>
        block([X(u) - 0.12, X(u) + 0.12], [6.9, 8.8], [w - 0.12, w + 0.12], LOG),
      ),
    ]),
    ...[-31, -24, -16.5, -9, 0, 9, 16.5, 24, 31].flatMap((u) => [
      ...beam([X(u), 6.1, room.z[0]], [X(u), 6.1, room.z[1]], 0.8, LOG),
      ...beam([X(u), 4.7, -4.4], [X(u), 4.7, 4.4], 0.6, mix(LOG, 0, 0.1)),
    ]),
    ...frames.flatMap((u) => [
      ...[-2.6, 0, 2.6].flatMap((w) =>
        tube([X(u), y0, w], [X(u), 4.6, w], 0.45, 0.42, 7, LOG, { face: 0x6f625f }),
      ),
      ...[-6, -0.7].flatMap((y) => beam([X(u), y, -3.6], [X(u), y, 3.6], 0.6, mix(LOG, 0, 0.1))),
      ...lattice(
        [
          [X(u), y0 + 1, -2.6],
          [X(u), 4.4, -2.6],
        ],
        [
          [X(u), y0 + 1, 2.6],
          [X(u), 4.4, 2.6],
        ],
        2,
        0.35,
        LOG,
        { rungs: false },
      ),
      ...[-2.6, 2.6].flatMap((w) => beam([X(u), -6.2, w], [X(Math.sign(u) * 9), 4.5, w], 0.5, LOG)),
      ...[-2.6, 2.6].flatMap((w) =>
        beam([X(Math.sign(u) * 16.5), 4.5, w], [X(Math.sign(u) * 16.5), -1, w], 0.35, LOG),
      ),
    ]),
    ...[
      [-26, 3],
      [-5, -2.5],
      [1, 2.4],
      [18, 3],
    ].flatMap(([u, w]) =>
      block([X(u) - 1.6, X(u) + 1.8], [6.9, 7.05], [w - 0.9, w + 0.9], SNOW, {
        top: { x: [X(u) - 1, X(u) + 1.2], z: [w - 0.5, w + 0.5] },
      }),
    ),
  ];
}
const tyre = ([x, y, z], r, wide, axis = 'x') => {
  const at = (d) => (axis === 'x' ? [x + d, y, z] : [x, y, z + d]);
  return [
    ...tube(at(-wide / 2), at(wide / 2), r, r, 8, 0x2d2b2a),
    ...tube(at(-wide / 2 - 0.03), at(wide / 2 + 0.03), r * 0.52, r * 0.52, 8, 0x716a66),
  ];
};
/** The trailer of a truck along z: a box on three axles. */
export function semiTrailer(room = { x: [-2.05, 1.8] }, { paint = 0x7d4644, snow = false } = {}) {
  const c = mid(room.x);
  const [x0, x1] = [c - 1.85, c + 1.85];
  const dark = 0x3a2b2a;
  return [
    ...block([x0, x1], [1.95, 5.5], [-6.6, 6.3], paint),
    ...steps(-6.6, 6.3, 0.72).flatMap(([z]) =>
      [left(x0), right(x1)].flatMap((face) =>
        onWall(face, [z + 0.3, z + 0.42], [2.1, 5.4], 0.05, mix(paint, 0, 0.12)),
      ),
    ),
    ...[1.95, 5.38].flatMap((y) =>
      block([x0 - 0.06, x1 + 0.06], [y, y + 0.16], [-6.7, 6.4], mix(paint, 0, 0.2)),
    ),
    ...onWall(rear(-6.6), [c - 0.04, c + 0.04], [2.1, 5.4], 0.06, dark),
    ...block([c - 0.75, c + 0.75], [1.15, 1.8], [-6.2, 4.3], dark),
    ...block([x0, x1], [1.7, 1.95], [-6.6, 6.4], mix(paint, 0, 0.45)),
    ...[-5.2, -3.6, -2].flatMap((z) =>
      [x0 + 0.3, x1 - 0.3].flatMap((x) => tyre([x, 0.72, z], 0.72, 0.6)),
    ),
    ...[c - 1.2, c + 1.2].flatMap((x) => [
      ...beam([x, 1.5, 4], [x, 0.1, 4], 0.14, 0x8a8785),
      ...block([x - 0.16, x + 0.16], [0, 0.1], [3.85, 4.15], 0x7d4644),
    ]),
    ...(snow
      ? block([x0 + 0.1, x1 - 0.1], [5.5, 6], [-6.4, 6.1], SNOW, {
          top: { x: [x0 + 0.5, x1 - 0.5], z: [-5.8, 5.4] },
        })
      : []),
  ];
}
/** A truck on its side, with a car on its roof behind it. */
export function truckWreck() {
  const violet = 0x4a2f7d;
  const dark = 0x2f2a2b;
  const steel = 0x9c999b;
  const truck = [
    ...block([-4.6, 2.4], [0.9, 1.3], [-0.55, 0.55], dark),
    ...[-3.9, -2.3].flatMap((u) =>
      [-1.15, 1.15].flatMap((z) => tyre([u, 0.72, z], 0.75, 0.65, 'z')),
    ),
    ...[4.2].flatMap((u) => [-1.15, 1.15].flatMap((z) => tyre([u, 0.72, z], 0.72, 0.4, 'z'))),
    ...block([-0.2, 2.3], [1.2, 4.1], [-1.35, 1.35], violet, { top: { x: [-0.1, 2] } }),
    ...block([2.3, 5], [1, 2.5], [-1.1, 1.1], violet, { top: { x: [2.3, 4.9], z: [-0.95, 0.95] } }),
    ...onWall(right(2.25), [-1.1, 1.1], [2.65, 3.8], 0.06, 0x5d6b75),
    ...[front(1.35), rear(-1.35)].flatMap((f) =>
      pane(f, 1.1, 3.1, [1.1, 0.9], { frame: dark, cross: false }),
    ),
    ...onWall(right(5), [-0.75, 0.75], [1.05, 2.3], 0.08, steel),
    ...block([4.9, 5.25], [0.5, 0.95], [-1.3, 1.3], steel),
    ...[-1.15, 1.15].flatMap((z) => [
      ...tube([-0.4, 1.3, z], [-0.4, 4.8, z], 0.13, 0.13, 6, steel),
      ...tube([-1.9, 1, z], [-0.5, 1, z], 0.42, 0.42, 8, steel),
    ]),
  ];
  return [
    ...moved(leaning(leaning(truck, 'x', 2.35, [0, 1.6, 0]), 'z', 0.42), [3.1, 1.9, -0.3]),
    ...moved(
      leaning(
        leaning(
          car({ x: [-2.8, 2.8], y: [0, 2.05], z: [-1.1, 1.1] }, { paint: 0x4a6d8c, snow: false }),
          'x',
          Math.PI,
          [0, 1, 0],
        ),
        'z',
        0.32,
      ),
      [-4, 0.5, -1.1],
    ),
  ];
}
/** Steps between two walls that slope with them, rising towards -x. */
export const concreteSteps = () => {
  const c = 0x5f574a;
  const outline = [
    [-1.63, -1.5],
    [1.03, -1.5],
    [1.03, 0.25],
    [-0.85, 1.2],
    [-1.63, 1.3],
  ];
  return [
    ...[-1.66, 1.24].flatMap((z) => wall('z', [z, z + 0.42], outline, c)),
    ...Array.from({ length: 6 }, (_, i) =>
      block(
        [-1.6 + i * 0.4, -1.2 + i * 0.4],
        [-1.5, 1 - i * 0.18],
        [-1.25, 1.25],
        mix(0x736b60, i % 2 ? 0 : 0xffffff, 0.05),
      ),
    ).flat(),
  ];
};
/** The railing beside such steps, and the snow on it. */
export const stepRailing = () =>
  [-1.45, 1.55].flatMap((z) => [
    ...beam([0.15, 2, z], [1.3, 1.95, z], 0.09, 0x25292b),
    ...beam([1.3, 1.95, z], [2.95, 1.05, z], 0.09, 0x25292b),
    ...[
      [0.3, 0.8],
      [1.5, 0.6],
      [2.75, -0.45],
    ].flatMap(([x, y]) =>
      beam([x, y, z], [x, x > 1.3 ? 1.95 - (x - 1.3) * 0.55 : 1.97, z], 0.07, 0x25292b),
    ),
  ]);
export const railingSnow = () => [
  ...beam([0.2, 2.1, -1.45], [1.2, 2.05, -1.45], 0.18, SNOW, 0.12),
  ...beam([1.9, 1.75, 1.55], [2.9, 1.2, 1.55], 0.18, SNOW, 0.12),
  ...beam([0.3, 2.1, 1.55], [0.9, 2.08, 1.55], 0.16, SNOW, 0.1),
];
export const stepsSnow = () => [
  ...Array.from({ length: 6 }, (_, i) =>
    block(
      [-1.55 + i * 0.4, -1.28 + i * 0.4],
      [1 - i * 0.18, 1.1 - i * 0.18],
      [-1.1 + (i % 3) * 0.25, 1.1 - (i % 2) * 0.5],
      SNOW,
    ),
  ).flat(),
  ...[-1.45, 1.45].flatMap((z) => [
    ...beam([-1.6, 1.34, z], [-0.8, 1.26, z], 0.34, SNOW, 0.16),
    ...beam([-0.8, 1.26, z], [0.95, 0.38, z], 0.32, SNOW, 0.14),
  ]),
];
/** A board with a map under a small roof, seen from both sides along x. */
export const infoStand = () => {
  const c = 0x655c4d;
  return [
    ...[-1.17, 1.17].flatMap((z) => [
      ...block([-0.06, 0.06], [0, 2.75], [z - 0.06, z + 0.06], c),
      ...beam([-0.8, 2.2, z], [0.8, 2.2, z], 0.08, c),
      ...[-0.75, 0.75].flatMap((x) => beam([0, 1.8, z], [x, 2.18, z], 0.07, c)),
    ]),
    ...block([-0.05, 0.05], [0.75, 2.05], [-1.15, 1.15], c),
    ...[-0.6, 0.55].flatMap((z) => block([-0.08, 0.08], [0.9, 1.9], [z - 0.5, z + 0.5], 0x74484a)),
    ...[-1, 1].flatMap((s) => {
      const at = (up) => [
        [0, 2.8 + up, -1.38],
        [0, 2.8 + up, 1.38],
        [s, 2.15 + up, 1.38],
        [s, 2.15 + up, -1.38],
      ];
      return between(at(0), at(0.09), { sides: c, lid: 0x776f63 });
    }),
  ];
};
/** Poles beside the road: with a cross arm and wires' insulators, with a transformer, or with a lamp. */
export const wirePole = (room) => [
  ...tube([0, room.y[0], 0], [0, room.y[1], 0], 0.24, 0.17, 7, 0x5a6b6c),
  ...block([-2.85, 2.85], [12.55, 12.8], [0.25, 0.45], 0x667879),
  ...[-1.1, 1.1].flatMap((x) => beam([x, 12.6, 0.3], [0, 11.6, 0.15], 0.1, 0x667879)),
  ...[-2.5, -1.3, 1.3, 2.5].flatMap((x) =>
    block([x - 0.05, x + 0.05], [12.8, 13.1], [0.3, 0.4], 0x8f9c9b),
  ),
];
export const plainPole = (room) => [
  ...tube([0, room.y[0], 0], [0, room.y[1], 0], 0.23, 0.16, 7, 0x3f4a4c),
  ...[8.8, 9.9].flatMap((y) => block([-0.26, 0.26], [y, y + 0.1], [-0.04, 0.04], 0x5f7072)),
  ...block([0.25, 0.48], [8.9, 9.6], [-0.1, 0.1], COLORS.dark),
];
export const roadLamp = (room, color = 0x3f4547) => {
  const [low, top] = room.y;
  return [
    ...tube([0, low, 0], [0, top, 0], 0.09, 0.07, 6, color),
    ...beam([0, top - 0.5, 0], [-0.7, top - 0.12, 0], 0.07, color),
    ...block([-1.2, -0.65], [top - 0.22, top - 0.08], [-0.1, 0.1], mix(color, 0xffffff, 0.15)),
  ];
};
/** A low railing of iron tubes on three feet, along x. */
export const tubeRailing = (room, { color = 0x86665a, posts = 3, braces = true } = {}) => {
  const [a, b] = room.x;
  const top = room.y[1] - 0.05;
  const at = Array.from(
    { length: posts },
    (_, i) => a + 0.06 + ((size(room.x) - 0.12) * i) / (posts - 1),
  );
  const z = mid(room.z);
  return [
    ...beam([a, top, z], [b, top, z], 0.09, color),
    ...at.flatMap((x) => [
      ...block([x - 0.05, x + 0.05], [0, top], [z - 0.05, z + 0.05], color),
      ...block([x - 0.1, x + 0.1], [room.y[0], 0.05], [z - 0.1, z + 0.1], mix(color, 0, 0.3)),
    ]),
    ...(braces
      ? at
          .slice(1)
          .flatMap((x, i) => [
            ...beam([at[i], 0.15, z], [mid([at[i], x]), top - 0.1, z], 0.05, color),
            ...beam([x, 0.15, z], [mid([at[i], x]), top - 0.1, z], 0.05, color),
          ])
      : []),
  ];
};
/** Barriers of cast concrete: long ones that narrow, short blocks on a foot, round ones and the end of a row. */
export const castBarrier = (room, kind = 'long', color = 0x4f5a59) => {
  const [x, y, z] = [room.x, room.y, room.z];
  const cz = mid(z);
  const w = size(z);
  if (kind === 'round')
    return [
      ...tube([mid(x), y[0], cz], [mid(x), y[0] + size(y) * 0.72, cz], w / 2, w * 0.43, 9, color),
      ...tube(
        [mid(x), y[0] + size(y) * 0.72, cz],
        [mid(x), y[1], cz],
        w * 0.45,
        w * 0.36,
        9,
        mix(color, 0xffffff, 0.06),
      ),
    ];
  if (kind === 'short')
    return [
      ...block(x, [y[0], y[0] + size(y) * 0.2], z, mix(color, 0, 0.12)),
      ...block(
        [x[0] + 0.07, x[1] - 0.07],
        [y[0] + size(y) * 0.2, y[1]],
        [z[0] + 0.07, z[1] - 0.07],
        color,
        { top: { x: [x[0] + 0.12, x[1] - 0.12], z: [z[0] + 0.12, z[1] - 0.12] } },
      ),
    ];
  const end = kind === 'end';
  return [
    ...block(x, [y[0], y[0] + size(y) * 0.3], z, color, {
      top: { z: [cz - w * 0.36, cz + w * 0.36] },
    }),
    ...between(
      [
        [x[0], y[0] + size(y) * 0.3, cz - w * 0.36],
        [x[1], y[0] + size(y) * 0.3, cz - w * 0.36],
        [x[1], y[0] + size(y) * 0.3, cz + w * 0.36],
        [x[0], y[0] + size(y) * 0.3, cz + w * 0.36],
      ],
      [
        [x[0], y[1], cz - w * 0.2],
        [end ? mid(x) - 0.1 : x[1], y[1], cz - w * 0.2],
        [end ? mid(x) - 0.1 : x[1], y[1], cz + w * 0.2],
        [x[0], y[1], cz + w * 0.2],
      ],
      { sides: mix(color, 0xffffff, 0.04) },
    ),
  ];
};
/** A tyre that stands or lies, by its thin side. */
export const looseTyre = (room) => {
  const s = [size(room.x), size(room.y), size(room.z)];
  const k = s.indexOf(Math.min(...s));
  const c = [mid(room.x), mid(room.y), mid(room.z)];
  const r = Math.max(...s) / 2;
  const [u, v] = [0, 1, 2].filter((i) => i !== k);
  const at = (far, i, side) => {
    const p = [...c];
    p[u] += Math.cos((i / 9) * 2 * Math.PI) * far;
    p[v] += Math.sin((i / 9) * 2 * Math.PI) * far;
    p[k] += (side * s[k]) / 2;
    return p;
  };
  return Array.from({ length: 9 }, (_, i) =>
    between(
      [at(r, i, -1), at(r, i + 1, -1), at(r * 0.58, i + 1, -1), at(r * 0.58, i, -1)],
      [at(r, i, 1), at(r, i + 1, 1), at(r * 0.58, i + 1, 1), at(r * 0.58, i, 1)],
      { sides: i % 2 ? 0x2b2b2b : 0x333333 },
    ),
  ).flat();
};
/** A bale of hay with two strings. */
export const hayBale = (room, color = 0xb98a3a) => [
  ...block(room.x, room.y, room.z, color, { lid: mix(color, 0xffffff, 0.08) }),
  ...[0.33, 0.68].flatMap((f) => {
    const x = room.x[0] + size(room.x) * f;
    return block(
      [x - 0.03, x + 0.03],
      [room.y[0] - 0.01, room.y[1] + 0.015],
      [room.z[0] - 0.015, room.z[1] + 0.015],
      0x8d99a0,
    );
  }),
];
/** A fence of pickets along x; some of them lean or are gone. */
export function picketFence(room, { seed = 1, color = 0x84796f, snow = true } = {}) {
  const next = chance(seed);
  const count = Math.round(size(room.x) / 0.52);
  const z = mid(room.z);
  const high = room.y[1] - 0.05;
  return [
    ...[0.62, 1.2].flatMap((y) =>
      beam(
        [room.x[0], y + (next() - 0.5) * 0.08, z],
        [room.x[1], y + (next() - 0.5) * 0.08, z],
        0.09,
        color,
        0.22,
      ),
    ),
    ...Array.from(
      { length: count },
      (_, i) => room.x[0] + 0.35 + (i * (size(room.x) - 0.7)) / (count - 1),
    ).flatMap((x) => {
      if (next() < 0.14) return [];
      const lean = (next() - 0.5) * 0.28;
      const tall = high - next() * 0.2;
      const w = 0.12;
      const at = (d) => [
        [x - w, -0.1, z + d],
        [x + w, -0.1, z + d],
        [x + w + lean, tall - 0.28, z + d],
        [x + lean * 1.1, tall, z + d],
        [x - w + lean, tall - 0.28, z + d],
      ];
      return between(at(0.07), at(0.14), { sides: mix(color, next() < 0.5 ? 0 : 0xffffff, 0.07) });
    }),
    ...(snow
      ? [
          ...beam([room.x[0] + 0.4, 1.36, z], [mid(room.x), 1.36, z], 0.17, SNOW, 0.1),
          ...beam([mid(room.x) + 0.3, 1.36, z], [room.x[1] - 0.2, 1.36, z], 0.17, SNOW, 0.1),
        ]
      : []),
  ];
}
/** A furnace on legs with its pipes, a door and a hand wheel. */
export const furnace = () => {
  const c = 0x3b3c3a;
  const brown = 0x5c5142;
  return [
    ...tube([-0.12, 0.42, 0.08], [-0.12, 1.25, 0.08], 0.42, 0.42, 10, c, { face: 0x545553 }),
    ...tube([-0.12, 0.2, 0.08], [-0.12, 0.42, 0.08], 0.24, 0.42, 10, mix(c, 0, 0.15)),
    ...[
      [-0.4, 0.3],
      [0.12, 0.3],
      [-0.15, -0.2],
    ].flatMap(([x, z]) => block([x - 0.05, x + 0.05], [0, 0.38], [z - 0.05, z + 0.05], c)),
    ...tube([0.3, 0.75, 0.05], [0.55, 0.75, 0.05], 0.09, 0.09, 7, c),
    ...tube([0.55, 0.75, 0.05], [0.59, 0.75, 0.05], 0.13, 0.13, 8, brown),
    ...[
      [-0.6, 1.5, -0.25],
      [0.18, 1.38, 0.28],
    ].flatMap(([x, y, z]) => tube([x, 1.2, z], [x, y, z], 0.05, 0.05, 6, brown)),
    ...onWall(rear(-0.33), [-0.3, 0.06], [0.55, 0.9], 0.03, 0x2a2a29),
    ...block([-0.62, -0.55], [0.55, 1.05], [0.03, 0.12], brown),
  ];
};
/** Pipes of a furnace: one with two elbows, one with an elbow at its top. */
export const stovePipe = (room, color = 0x4d3531) => {
  const [y, z] = [room.y, room.z];
  const x = mid(room.x);
  const r = Math.min(size(room.x), 0.34) / 2;
  const back = z[0] + r;
  const fore = z[1] - r;
  return [
    ...tube([x, y[0], back], [x, y[1] - r, back], r, r, 8, color),
    ...tube(
      [x, y[1] - r, back - r * 0.4],
      [x, y[1] - r * 1.2, fore],
      r,
      r,
      8,
      mix(color, 0xffffff, 0.06),
    ),
    ...tube([x, y[1] - 0.1, back], [x, y[1], back], r * 1.15, r * 1.15, 8, color),
  ];
};
/** An iron wheel that lies flat. */
export const flatWheel = (room, color = 0x4d2f31) => {
  const y = [room.y[0] + size(room.y) * 0.35, room.y[0] + size(room.y) * 0.65];
  const r = Math.min(size(room.x), size(room.z)) / 2;
  const c = [mid(room.x), mid(room.z)];
  const p = (far, i, h) => [
    c[0] + Math.cos((i / 8) * 2 * Math.PI) * far,
    h,
    c[1] + Math.sin((i / 8) * 2 * Math.PI) * far,
  ];
  return [
    ...Array.from({ length: 8 }, (_, i) =>
      between(
        [p(r, i, y[0]), p(r, i + 1, y[0]), p(r * 0.84, i + 1, y[0]), p(r * 0.84, i, y[0])],
        [p(r, i, y[1]), p(r, i + 1, y[1]), p(r * 0.84, i + 1, y[1]), p(r * 0.84, i, y[1])],
        { sides: mix(color, i % 2 ? 0 : 0xffffff, 0.05) },
      ),
    ).flat(),
    ...[0.5, 1.9, 3.2, 4.5, 5.9, 7.2].flatMap((i) =>
      beam(p(r * 0.15, i, mid(y)), p(r * 0.88, i, mid(y)), 0.13, color),
    ),
    ...tube(
      [c[0], room.y[0], c[1]],
      [c[0], room.y[1], c[1]],
      r * 0.17,
      r * 0.17,
      8,
      mix(color, 0, 0.12),
    ),
  ];
};

/** An arch of ice and rock over a way through. */
export function iceArch() {
  const c = 0x54505e;
  const outer = [
    [-14, -0.5],
    [-13, 3],
    [-10.5, 9.5],
    [-5.5, 15.2],
    [0, 16],
    [5.5, 14.8],
    [9.5, 11.5],
    [12.6, 8.5],
    [13.6, 3],
    [13, -0.5],
  ];
  const inner = [
    [-5.6, -0.8],
    [-5.2, 1.5],
    [-4.6, 5],
    [-3, 8],
    [-1.5, 8.8],
    [0.3, 7.8],
    [1.8, 6.4],
    [2.8, 4],
    [3.1, 1],
    [3, -0.8],
  ];
  const next = chance(6);
  const bulge = outer.map(() => [-4.4 - next() * 1.2, 4.2 + next() * 2.6]);
  return outer.slice(1).flatMap(([x, y], i) => {
    const [px, py] = outer[i];
    const [ix, iy] = inner[i + 1];
    const [jx, jy] = inner[i];
    const face = (k) => [
      [px, py, bulge[i][k]],
      [x, y, bulge[i + 1][k]],
      [ix, iy, k ? 3.4 : -3.6],
      [jx, jy, k ? 3.4 : -3.6],
    ];
    return between(face(0), face(1), {
      sides: mix(c, i % 3 === 0 ? 0x54718a : i % 2 ? 0 : 0xffffff, i % 3 === 0 ? 0.45 : 0.06),
    });
  });
}
/** A long flat boulder of ice, and a wall of it that stands at an angle. */
export const iceFloor = () => {
  const c = 0x3f5266;
  const list = [
    [-8.6, -5],
    [-6.6, -8.4],
    [-0.8, -8.3],
    [3.5, -6.8],
    [6, -3.4],
    [4.6, -0.6],
    [1, 5],
    [-1.6, 10.4],
    [-6.6, 15.4],
    [-9.7, 13],
    [-8, 2],
  ];
  const at = (k, y) =>
    list.map(([x, z], i) => [-2.4 + (x + 2.4) * k, y + (i % 3) * 0.1, 1.5 + (z - 1.5) * k]);
  return [
    ...between(at(0.9, -2.4), at(1, -0.4), { sides: mix(c, 0, 0.12), lid: null }),
    ...between(at(1, -0.4), at(0.86, 1), { sides: c, lid: mix(c, 0xffffff, 0.07), bottom: null }),
  ];
};
export const iceWall = () => {
  const c = 0x33485e;
  const line = [
    [-12, 15, 1.4, 4.4],
    [-9, 14, 0.4, 4.6],
    [-6.5, 12.6, 0, 6],
    [-4.6, 10.8, 0, 6.8],
    [-2.2, 10.2, 0, 7],
    [-1.6, 7.4, 0, 8.7],
    [-0.6, 6.6, 0.4, 7],
  ];
  return line.slice(1).flatMap(([x, z, y0, y1], i) => {
    const [px, pz, q0, q1] = line[i];
    const low = [
      [px, q0, pz],
      [x, y0, z],
      [x - 0.7, y0, z - 0.8],
      [px - 0.7, q0, pz - 0.8],
    ];
    const high = [
      [px, q1, pz],
      [x, y1, z],
      [x - 1.2, y1, z - 1.3],
      [px - 1.2, q1, pz - 1.3],
    ];
    return between(low, high, { sides: mix(c, i % 2 ? 0 : 0xffffff, 0.06) });
  });
};
/** The mast of a fallen radio tower along z, and the foot that still stands. */
export function fallenMast() {
  const tone = (i) => (i % 2 ? 0x9a9a92 : 0x8f4543);
  const legs = (z) => {
    const r = 3.6 - ((z + 20) / 38) * 2.2;
    return [
      [-r * 0.95, 0, z],
      [r * 0.55, r * 0.95, z],
      [r * 0.55, -r * 0.95, z],
    ];
  };
  const cuts = Array.from({ length: 10 }, (_, i) => -20 + i * 4.1);
  return [
    ...cuts.slice(1).flatMap((z, i) => {
      const [a, b] = [legs(cuts[i]), legs(z)];
      return a.flatMap((p, k) => [
        ...beam(p, b[k], 0.26, tone(i)),
        ...beam(b[k], b[(k + 1) % 3], 0.14, tone(i)),
        ...beam(p, b[(k + 1) % 3], 0.11, tone(i)),
      ]);
    }),
    ...legs(17.5).flatMap(([x, y], k) => {
      const out = [Math.sign(x) * 2.2, y * 1.6];
      return [
        ...beam([x, y, 17.5], [x + out[0], y + out[1], 17.5], 0.14, 0x8f4543),
        ...[0, 0.5, 1].flatMap((f) =>
          beam(
            [x + out[0] * f, y + out[1] * f, 17],
            [x + out[0] * f, y + out[1] * f, 21],
            0.12,
            k ? 0x9a9a92 : 0x8f4543,
          ),
        ),
      ];
    }),
  ];
}
export function mastFoot() {
  const legs = [
    [-4.2, -0.3],
    [1.9, -3.8],
    [1.9, 3.1],
  ];
  const top = [10, 11.1, 9.4];
  const red = 0x8f4543;
  const pale = 0x9a9a92;
  const at = ([x, z], y) => [x + (y / 11) * (x < 0 ? 0.35 : -0.2), y, z * (1 - y * 0.008)];
  return legs.flatMap((p, i) => {
    const q = legs[(i + 1) % 3];
    return [
      ...beam(at(p, 0), at(p, 6.6), 0.5, red),
      ...beam(at(p, 6.6), at(p, top[i]), 0.42, pale),
      ...block(
        [at(p, 6.6)[0] - 0.36, at(p, 6.6)[0] + 0.36],
        [6.4, 6.8],
        [at(p, 6.6)[2] - 0.36, at(p, 6.6)[2] + 0.36],
        pale,
      ),
      ...beam(at(p, 3.3), at(q, 3.3), 0.22, red),
      ...beam(at(p, 6.4), at(q, 6.4), 0.22, pale),
      ...beam(at(p, 3.3), at(q, i === 1 ? 6.4 : 8.8), 0.2, i === 1 ? red : pale),
    ];
  });
}
/** The body of a crashed helicopter that lies nose up along x, with its bent rotor. */
export function helicopterBody() {
  const dark = 0x20262d;
  const blue = 0x2a3650;
  const body = [
    [-3.6, 0.5, 0.25, 0.3],
    [-2.4, 0.4, 0.8, 0.85],
    [-0.6, 0.2, 1.25, 1.05],
    [1.2, 0.1, 1.3, 1.05],
    [2.6, -0.1, 0.9, 0.85],
    [3.4, -0.35, 0.3, 0.4],
  ].map(([x, y, h, w]) => ring(8, 0, 1, 0.5).map(([u, , v]) => [x, y + v * h, u * w]));
  const frame = [
    ...body.slice(1).flatMap((r, i) =>
      between(body[i], r, {
        sides: i % 2 ? dark : blue,
        lid: i === 4 ? dark : null,
        bottom: i ? null : dark,
      }),
    ),
    ...[1, -1].flatMap((s) => [
      ...block([0, 1.1], [-0.1, 0.85], [s * 1 - 0.05, s * 1 + 0.05], 0x4d6676),
      ...block([1.25, 2.1], [0, 0.75], [s * 0.93 - 0.05, s * 0.93 + 0.05], 0x4d6676),
      ...beam([-2.2, -1.75, s * 1.15], [2.6, -1.75, s * 1.15], 0.11, 0x6d655a),
      ...[-1.2, 1.4].flatMap((x) => beam([x, -1, s * 0.7], [x, -1.75, s * 1.15], 0.1, 0x6d655a)),
    ]),
    ...block([-2, 0.6], [1.1, 1.8], [-0.55, 0.55], dark, {
      top: { x: [-1.6, 0.3], z: [-0.4, 0.4] },
    }),
    ...tube([-0.6, 1.7, 0], [-0.6, 2.6, 0], 0.13, 0.13, 6, 0x4b4f52),
    ...tube([-0.6, 2.45, 0], [-0.6, 2.75, 0], 0.4, 0.4, 7, 0x3a3e41),
    ...block([-3.4, -1.2], [1, 1.15], [-0.3, 0.3], SNOW),
  ];
  const blade = (a, far, sag) => {
    const p = [-0.35 + Math.cos(a) * far, 4.45 + sag, 0.1 + Math.sin(a) * far];
    return beam([-0.35, 4.55, 0.1], p, 0.34, 0x2b2c2b, 0.06);
  };
  return [
    ...moved(leaning(frame, 'z', 0.42), [0.5, 2, 0.1]),
    ...blade(0.12, 6.4, -0.6),
    ...blade(1.72, 3.4, -1.2),
    ...blade(3.3, 7, -1.7),
    ...blade(4.95, 6.2, 1.2),
  ];
}
export const helicopterTail = () => {
  const c = 0x20262b;
  return [
    ...between(
      [
        [-0.24, 1.8, -3.1],
        [0.24, 1.8, -3.1],
        [0.24, 2.5, -3.1],
        [-0.24, 2.5, -3.1],
      ],
      [
        [-0.1, 2.15, -7.8],
        [0.1, 2.15, -7.8],
        [0.1, 2.45, -7.8],
        [-0.1, 2.45, -7.8],
      ],
      { sides: c },
    ),
    ...wall(
      'x',
      [-0.06, 0.06],
      [
        [-7.7, 2.5],
        [-8, 3.65],
        [-8.45, 3.65],
        [-8.55, 2.35],
        [-8.5, 1.2],
        [-8.05, 1.2],
      ],
      c,
    ),
    ...block([-1.45, 1.45], [2.12, 2.18], [-6.7, -6.1], mix(c, 0xffffff, 0.06)),
    ...beam([0, 1.15, -8.3], [0.3, 1.02, -9.6], 0.06, c),
  ];
};
export const tailRotor = (room) => {
  const [x, z] = [mid(room.x), mid(room.z)];
  const y = mid(room.y);
  return [
    ...beam([x, y, z], [x - 0.08, room.y[1], z], 0.16, 0x2b2c2b, 0.05),
    ...beam([x, y, z], [x + 0.08, room.y[0], z], 0.16, 0x2b2c2b, 0.05),
    ...tube([x - 0.15, y, z], [x + 0.2, y, z], 0.09, 0.09, 6, 0x4b4f52),
  ];
};
export const rotorBlade = (room) =>
  beam(
    [room.x[0], mid(room.y), mid(room.z) + 0.08],
    [room.x[1], mid(room.y), mid(room.z) - 0.05],
    0.3,
    0x2b2c2b,
    0.06,
  );
/** The board with instruments of a helicopter. */
export const cockpitPanel = (room) => [
  ...block(
    room.x,
    [room.y[0] + 0.1, room.y[1]],
    [mid(room.z) - 0.05, mid(room.z) + 0.08],
    0x24282a,
  ),
  ...[0.12, 0.37, 0.62, 0.87].flatMap((f) =>
    [0.35, 0.72].flatMap((g) => {
      const c = [room.x[0] + size(room.x) * f, room.y[0] + size(room.y) * g];
      return tube(
        [c[0], c[1], room.z[0] + 0.05],
        [c[0], c[1], mid(room.z)],
        0.06,
        0.06,
        7,
        0x6f7b7d,
      );
    }),
  ),
];
/** Snow in a few pieces along a log or a wall, along whichever way it is longest. */
export const snowPieces = (room, count = 3, seed = 1) => {
  const next = chance(seed);
  const alongX = size(room.x) >= size(room.z);
  const span = alongX ? room.x : room.z;
  const across = alongX ? room.z : room.x;
  const y = [room.y[0] + size(room.y) * 0.45, room.y[1]];
  return steps(...span, size(span) / count).flatMap(([a, b]) => {
    const long = [a + (b - a) * next() * 0.15, b - (b - a) * (0.05 + next() * 0.2)];
    const inner = [long[0] + size(long) * 0.12, long[1] - size(long) * 0.15];
    const wide = [across[0] + size(across) * 0.2, across[1] - size(across) * 0.2];
    const thin = [mid(across) - size(across) * 0.16, mid(across) + size(across) * 0.16];
    return alongX
      ? block(long, y, wide, SNOW, { top: { x: inner, z: thin } })
      : block(wide, y, long, SNOW, { top: { x: thin, z: inner } });
  });
};
/** A road sign on its post: a board, a disc with eight corners or a triangle, across its thin side. */
export const signPost = (room, { kind = 'board', face = 0x7d786f, post = 0x6f6b66 } = {}) => {
  const across = size(room.x) >= size(room.z);
  const [u, v] = across ? [room.x, room.z] : [room.z, room.x];
  const [c, d] = [mid(u), mid(v)];
  const w = size(u) / 2;
  const top = room.y[1];
  const high = kind === 'board' ? Math.min(0.55, w * 1.1) : w * 2;
  const m = top - high / 2 - 0.04;
  const outline = {
    board: [
      [c - w, m - high / 2],
      [c + w, m - high / 2],
      [c + w, m + high / 2],
      [c - w, m + high / 2],
    ],
    disc: Array.from({ length: 8 }, (_, i) => {
      const a = ((i + 0.5) / 8) * 2 * Math.PI;
      return [c + Math.cos(a) * w, m + Math.sin(a) * w];
    }),
    triangle: [
      [c - w, m - w * 0.8],
      [c + w, m - w * 0.8],
      [c, m + w],
    ],
  }[kind];
  const deep = (a, b) => [d + a, d + b];
  return [
    ...(across
      ? block([c - 0.04, c + 0.04], room.y, deep(-0.04, 0.04), post)
      : block(deep(-0.04, 0.04), room.y, [c - 0.04, c + 0.04], post)),
    ...wall(across ? 'z' : 'x', deep(0.04, 0.08), outline, face, mix(face, 0, 0.25)),
  ];
};
/** A wooden bin with a sloped lid. */
export const storeBin = (room, color = 0x5a4f42) => {
  const alongX = size(room.x) >= size(room.z);
  const [y0, h] = [room.y[0], size(room.y)];
  const top = alongX
    ? { z: [room.z[0], room.z[1] - size(room.z) * 0.3] }
    : { x: [room.x[0], room.x[1] - size(room.x) * 0.3] };
  const span = alongX ? room.x : room.z;
  return [
    ...block(room.x, [y0, y0 + h * 0.68], room.z, color),
    ...block(room.x, [y0 + h * 0.68, room.y[1]], room.z, mix(color, 0, 0.1), {
      top,
      lid: mix(color, 0xffffff, 0.08),
    }),
    ...[0.03, 0.5, 0.97].flatMap((f) => {
      const u = span[0] + size(span) * f;
      const at = [u - 0.03, u + 0.03];
      const out = alongX
        ? [room.z[0] - 0.02, room.z[1] + 0.02]
        : [room.x[0] - 0.02, room.x[1] + 0.02];
      return alongX
        ? block(at, [y0, y0 + h * 0.68], out, mix(color, 0, 0.2))
        : block(out, [y0, y0 + h * 0.68], at, mix(color, 0, 0.2));
    }),
  ];
};
/** Logs laid crosswise in a tower, ready to be lit as a signal. */
export const signalFire = (room) => {
  const c = [mid(room.x), mid(room.z)];
  const count = 9;
  const each = size(room.y) / count;
  return Array.from({ length: count }, (_, i) => {
    const far = (Math.min(size(room.x), size(room.z)) / 2) * (1 - (i / count) * 0.5);
    const y = room.y[0] + each * (i + 0.5);
    return [-1, 0, 1].flatMap((s) => {
      const off = s * far * 0.66;
      const [a, b] =
        i % 2
          ? [
              [c[0] - far, y, c[1] + off],
              [c[0] + far, y, c[1] + off],
            ]
          : [
              [c[0] + off, y, c[1] - far],
              [c[0] + off, y, c[1] + far],
            ];
      return tube(a, b, each * 0.56, each * 0.5, 6, mix(0x5b4334, s ? 0 : 0xffffff, 0.08), {
        face: 0x8a6d52,
      });
    });
  }).flat();
};
/** A rifle on its side: along z, with its stock at +z. */
export const rifle = (room) => {
  const [x, y] = [mid(room.x), mid(room.y)];
  const [a, b] = room.z;
  const at = (f) => a + (b - a) * f;
  const h = size(room.y);
  return [
    ...tube([x, y + h * 0.2, a], [x, y + h * 0.12, at(0.62)], 0.012, 0.018, 6, 0x33373a),
    ...block([x - 0.022, x + 0.022], [y - h * 0.08, y + h * 0.1], [at(0.24), at(0.66)], 0x6a4029),
    ...block([x - 0.024, x + 0.024], [y - h * 0.02, y + h * 0.2], [at(0.52), at(0.7)], 0x3c4043),
    ...beam([x, y, at(0.64)], [x, y - h * 0.18, b], 0.045, 0x6a4029, h * 0.42),
    ...beam([x + 0.02, y + h * 0.12, at(0.67)], [x + 0.06, y, at(0.69)], 0.014, 0x55595c),
  ];
};
