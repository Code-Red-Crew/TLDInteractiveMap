import {
  along,
  beam,
  between,
  block,
  chance,
  COLORS,
  fitted,
  lattice,
  mid,
  mix,
  mirrored,
  moved,
  plate,
  rail,
  ring,
  size,
  stairs,
  steps,
  swung,
  tip,
  tube,
} from './kit.mjs';
import { rock } from './rocks.mjs';
import { trailer } from './houses.mjs';
import { boardwalk } from './things.mjs';

// Roads, fences, bridges, tunnels, docks and machines of the other maps, drawn by hand.

const SNOW = COLORS.snowBlue;
const LOG = 0x515c70;
const RUST = 0x5a4240;
/** A pipe that is open at both ends. */
const hollow = (a, b, far, thick, color, sides = 8) => [
  ...tube(a, b, far, far, sides, color, { ends: false }),
  ...tube(a, b, far - thick, far - thick, sides, mix(color, 0, 0.3), { ends: false }).map(
    ({ color: c, p }) => ({ color: c, p: [...p].reverse() }),
  ),
];
/** A shape from outlines along a path, seen from outside and from inside. */
const skin = (rings, color, inner = mix(color, 0, 0.25)) =>
  rings.slice(1).flatMap((next, n) =>
    next.slice(1).flatMap((_, i) => {
      const [a, b, c, d] = [rings[n][i], rings[n][i + 1], next[i + 1], next[i]];
      return [
        { color, p: [a, c, b] },
        { color, p: [a, d, c] },
        { color: inner, p: [a, b, c] },
        { color: inner, p: [a, c, d] },
      ];
    }),
  );

/** Logs that hold a slope, on top of each other between posts: along z. */
export function logRetainer(room, { rows = 6 } = {}) {
  const c = mid(room.x);
  const next = chance(rows);
  const high = size(room.y);
  const part = size(room.z) / 18.5;
  const y0 = rows > 1 ? room.y[0] + high * 0.04 : room.y[0] + high * 0.24;
  const each = rows > 1 ? (high * 0.9) / rows : high * 0.46;
  return [
    ...Array.from({ length: rows }, (_, i) => {
      const y = y0 + each * (i + 0.5);
      const cut = () => next() * 0.8 * part;
      return tube(
        [c, y, room.z[0] + cut()],
        [c, y, room.z[1] - cut()],
        each * 0.5,
        each * 0.47,
        7,
        mix(LOG, i % 2 ? 0 : 0xffffff, 0.07),
        { face: 0x6f625f },
      );
    }).flat(),
    ...[5.3, -6.4].flatMap((z) =>
      (rows > 1 ? [-1, 1] : [1]).flatMap((s) =>
        tube(
          [c + s * (each * 0.5 + 0.42 * part), room.y[0], z * part],
          [c + s * (each * 0.5 + 0.42 * part), room.y[1], z * part],
          0.36 * part,
          0.33 * part,
          6,
          mix(LOG, 0, 0.12),
          { face: 0x6f625f },
        ),
      ),
    ),
    ...(rows > 1
      ? [
          [2.6, 1],
          [5.6, -1],
        ]
      : []
    ).flatMap(([row, s]) =>
      beam(
        [c + s * each * 0.4, y0 + each * row, -4 * part],
        [c + s * each * 0.4, y0 + each * row, 1.5 * part],
        0.3,
        SNOW,
        0.12,
      ),
    ),
  ];
}
/** A crash barrier along x with its posts behind it. */
export function crashBarrier(room, { snow = false } = {}) {
  const steel = 0x858065;
  const posts = size(room.x) > 7 ? [0, -4.65] : [0];
  const wave = [
    [0.5, -0.12],
    [0.62, -0.22],
    [0.74, -0.12],
    [0.86, -0.22],
    [0.98, -0.12],
  ];
  return [
    ...skin(
      [room.x[0], room.x[1]].map((x) => wave.map(([y, z]) => [x, y, z])),
      steel,
    ),
    ...posts.flatMap((x) => block([x - 0.1, x + 0.1], [0, 1.1], [-0.1, 0.1], 0x5d7275)),
    ...(snow
      ? [
          [-8.4, -6.6],
          [-5.1, -1.5],
        ].flatMap(([a, b]) => beam([a, 1.02, -0.16], [b, 1.02, -0.16], 0.16, SNOW, 0.1))
      : []),
  ];
}
/** A concrete barrier, wider at its foot, with snow on it. */
export const concreteBarrier = (room) => [
  ...block(room.x, [0, 0.9], [-0.25, 0.25], 0x6c8482, { top: { z: [-0.13, 0.13] } }),
  ...block([room.x[0] + 0.3, room.x[1] - 0.3], [0.88, 1.1], [-0.16, 0.16], SNOW, {
    top: { x: [room.x[0] + 0.7, room.x[1] - 1], z: [-0.07, 0.07] },
  }),
];
/** Pieces of a road that broke apart and lie over each other. */
export function brokenRoad() {
  const next = chance(9);
  const grey = 0x8c979f;
  return [
    [-3.4, -2.6, 4.6, 4.6, 0.15, 0.1, 0.05],
    [3.6, -3, 5.2, 5.4, -0.2, 0.08, -0.12],
    [-4.2, 2.9, 4.4, 4.2, 0.3, -0.1, 0.16],
    [2.9, 2.9, 4.8, 5.6, 0.05, -0.09, -0.1],
    [0.2, -0.2, 3.6, 3.4, 0.6, 0.02, 0.03],
  ].flatMap(([x, z, wide, deep, turn, rise, roll], n) => {
    const y = n === 4 ? 0.55 : 0;
    const outline = Array.from({ length: 6 }, (_, i) => {
      const a = turn + ((i + 0.5) / 6) * Math.PI * 2;
      const k = 0.92 + next() * 0.24;
      return [Math.cos(a) * wide * 0.58 * k, Math.sin(a) * deep * 0.58 * k];
    });
    const at = (up) => outline.map(([u, w]) => [x + u, y + up + u * roll + w * rise, z + w]);
    return between(at(-0.32), at(0.1), {
      sides: mix(grey, 0, 0.35),
      lid: mix(grey, n % 2 ? 0 : 0xffffff, 0.06),
    });
  });
}

/** An iron fence with spikes along -z: bars that lean, are bent or are gone, as `kind` says. */
export function spikeFence(kind = 'A') {
  const iron = 0x4d4241;
  const next = chance(kind.charCodeAt(0));
  const wild = { A: 0, B: 0.55, C: 0.25, D: 0, E: 1 }[kind];
  const from = kind === 'D' ? 2.55 : 0.42;
  const isGone = (z) => kind === 'E' && z > 1.6 && z < 3.6;
  const count = Math.round((6 - from) / 0.43);
  const rails =
    kind === 'E'
      ? [
          [0.1, 0.5],
          [3.9, 6.3],
        ]
      : kind === 'D'
        ? [[2.2, 6.35]]
        : [[0, 6.35]];
  return [
    ...block([-0.09, 0.09], [0, 3.25], [-0.1, 0.1], iron),
    ...Array.from({ length: count + 1 }, (_, i) => from + i * 0.43)
      .filter((z) => !isGone(z))
      .flatMap((z) => {
        const lean = (next() - 0.5) * wild * 0.9;
        const out = -next() * wild * 0.8;
        const isShort = kind !== 'D' && next() < (kind === 'A' ? 0.4 : 0.12);
        const high = isShort ? 2.2 + next() * 0.7 : 3.45;
        const top = [out - 0.06, high, -z - lean];
        return [
          ...beam([-0.06, 0, -z], top, isShort ? 0.05 : 0.09, iron),
          ...(isShort ? [] : beam(top, [top[0] - 0.12, high + 0.22, top[2]], 0.06, iron)),
        ];
      }),
    ...rails.flatMap(([a, b]) =>
      [0.72, 3.05].flatMap((y) =>
        beam([0, y, -a], [kind === 'E' && a > 1 ? 0.1 : 0, y, -b], 0.1, iron),
      ),
    ),
    ...(kind === 'E'
      ? [
          ...beam([0, 0.72, -0.5], [1.2, 0.1, -1.8], 0.1, iron),
          ...beam([0.3, 2.95, -4.1], [1.7, 1.9, -4.4], 0.1, iron),
        ]
      : []),
    ...(kind === 'D'
      ? [
          ...block([-0.09, 0.09], [0, 3.6], [-2.2, -2], iron),
          ...block([-0.07, 0.07], [0, 0.14], [-2.1, 0], iron),
        ]
      : []),
    ...beam([0, 3.13, -4.6], [0, 3.13, -5.6], 0.14, SNOW, 0.07),
  ];
}
/** The gate of that fence. */
export function spikeGate() {
  const iron = 0x4d4241;
  return [
    ...[0.03, 2.72].flatMap((y) => block([-0.07, 0.07], [y, y + 0.16], [-1.68, 0], iron)),
    ...[0.25, 0.54, 0.83, 1.12, 1.4, 1.66].flatMap((z) => [
      ...beam([-0.05, 0, -z], [-0.05, 3.25, -z], 0.09, iron),
      ...beam([-0.05, 3.25, -z], [-0.16, 3.45, -z], 0.06, iron),
    ]),
    ...block([-0.11, 0.05], [0.95, 1.5], [-1.7, -1.15], iron),
    ...block([-0.13, 0.08], [1.18, 1.28], [-1.9, -1.2], 0x6a5b59),
  ];
}
/** A panel of a wire fence with its post, along +z. In a `torn` one the bars hang out of the frame. */
export function chainPanel({ torn = 0 } = {}) {
  const iron = 0x4b3f43;
  const next = chance(3 + torn);
  const [a, b] = [0.3, 3.7];
  return [
    ...tube([0, -0.5, 0.08], [0, 4.7, 0.08], 0.1, 0.1, 6, iron),
    ...[-0.1, 1.2, 2, 3, 3.9].flatMap((y) => block([-0.08, 0.08], [y, y + 0.14], [0, 0.32], iron)),
    ...[a, b].flatMap((z, i) =>
      torn > 1 && i
        ? beam([0, 0.15, z], [-1.6, 4.1, z + 0.5], 0.09, iron)
        : beam([0, 0.15, z], [0, 4.2, z], 0.09, iron),
    ),
    ...beam([0, 0.15, a], [0, 0.15, b], 0.08, iron),
    ...[a, ...(torn > 1 ? [] : [b])].flatMap((z) => beam([0, 4.15, z], [0.32, 4.6, z], 0.07, iron)),
    ...(torn
      ? Array.from({ length: 5 }, (_, i) => {
          const y = [0.9, 2.7, 3.4, 3.7, 4.1][i];
          const elbow = [(torn > 1 ? -0.5 : 0.3) - next() * 0.3, y - next() * 0.3, a + 0.7];
          return [
            ...beam([0, y, a], elbow, 0.05, iron),
            ...beam(
              elbow,
              [elbow[0] * 2.2, y - 0.4 - next() * 0.5, a + 1.5 + next() * 0.4],
              0.05,
              iron,
            ),
          ];
        }).flat()
      : [1.2, 3, 3.85].flatMap((y) => beam([0, y, a], [0, y, b], 0.06, iron))),
  ];
}
/** A barrier across a road: an arm along +z on its post, with a weight behind. */
export const roadGate = () => [
  ...block([0.12, 0.55], [-0.45, 0.85], [-0.14, 0.14], 0x7a4c22),
  ...block([0.18, 0.49], [0.85, 1.25], [-1.45, 0.3], 0x84532a),
  ...[-1.3, -1.02].flatMap((z) => block([0.05, 0.62], [0.8, 1.38], [z - 0.09, z + 0.09], 0x6a4120)),
  ...beam([0.34, 1.1, 0.2], [0.34, 1.16, 5.5], 0.13, 0x8a6a4c, 0.17),
];

/** A tank that stands on blocks. */
export function standingTank(
  room,
  { color = 0x8d9c94, legs = 0.62, block: stone = 0x7b5a4c } = {},
) {
  const [x, z] = [mid(room.x), mid(room.z)];
  const r = Math.min(size(room.x), size(room.z)) / 2 - 0.05;
  const [low, top] = room.y;
  return [
    ...tube([x, low + legs - 0.05, z], [x, top - 0.12, z], r, r, 10, color, {
      face: mix(color, 0xffffff, 0.08),
    }),
    ...tube([x, top - 0.12, z], [x, top, z], r, r * 0.4, 10, mix(color, 0xffffff, 0.08)),
    ...[low + legs + (top - low - legs) * 0.33, low + legs + (top - low - legs) * 0.66].flatMap(
      (y) =>
        tube([x, y, z], [x, y + 0.07, z], r + 0.03, r + 0.03, 10, mix(color, 0, 0.15), {
          ends: false,
        }),
    ),
    ...[-0.5, 0.5].flatMap((s) => [
      ...block(
        [x - r * 0.98, x + r * 0.98],
        [low + legs * 0.4, low + legs],
        [z + s - 0.16, z + s + 0.16],
        stone,
      ),
      ...(legs > 0.4
        ? [-0.65, 0.65].flatMap((u) =>
            block(
              [x + u * r - 0.2, x + u * r + 0.2],
              [low, low + legs * 0.4],
              [z + s - 0.22, z + s + 0.22],
              mix(stone, 0, 0.2),
            ),
          )
        : []),
    ]),
  ];
}
/** A wide pipe along z with its collars near z = 0. */
export function openPipe(room) {
  const way = Math.abs(room.z[0]) > Math.abs(room.z[1]) ? -1 : 1;
  const far = way > 0 ? room.z[1] : room.z[0];
  const c = 0x7f6659;
  const at = (z) => [0, 0, z];
  return [
    ...hollow(at(0), at(far), 0.98, 0.1, c),
    ...hollow(at(way), at(way * 1.45), 1.06, 0.12, mix(c, 0, 0.12)),
    ...hollow(at(way * 1.95), at(way * 2.08), 1.17, 0.22, mix(c, 0, 0.12)),
    ...[0, far].flatMap((z) =>
      hollow(at(z), at(z + (z ? -way : way) * 0.08), 1, 0.16, mix(c, 0xffffff, 0.1)),
    ),
  ];
}
/** A chute for a furnace that lies on its side along x. */
export const furnaceChute = () => {
  const c = 0x8f7a6c;
  const parts = [
    [-11.2, -7.4, 1.02, 1.02],
    [-7.4, -6.9, 1.7, 2.12],
    [-6.9, -2.8, 2.12, 2.12],
    [-2.8, -0.15, 2.12, 0.6],
    [-0.15, 0, 0.72, 0.72],
  ];
  return parts.flatMap(([a, b, from, to], i) =>
    tube([a, 0, 0], [b, 0, 0], from, to, 9, mix(c, i % 2 ? 0 : 0xffffff, 0.05), { face: 0x4f423c }),
  );
};

/** A wooden pier on many posts: `state` 0 is whole, 1 has lost most of its deck, 2 all of it. */
export function pier({ state = 0 } = {}) {
  const wood = 0x59616e;
  const low = state === 2 ? -6.4 : -4.6;
  const next = chance(state + 5);
  const lean = () => (state ? (next() - 0.5) * 0.9 : 0);
  const rows = [-4, -1.4, 2.6, 5.2];
  return [
    ...rows.flatMap((z, r) =>
      Array.from({ length: 7 }, (_, i) => -4.9 + i * 1.27)
        .filter((_, i) => state === 0 || (i + r) % 5 !== 3)
        .flatMap((x, i) => {
          const top = i === 0 || i === 4 ? 2.4 : state === 2 ? 0.4 + next() * 1.4 : 1.2;
          return beam(
            [x + lean(), low, z + lean() * 0.5],
            [x, top, z],
            0.42,
            mix(wood, i % 2 ? 0 : 0xffffff, 0.06),
          );
        }),
    ),
    ...rows.flatMap((z, r) => {
      const tilt = state === 2 ? (r % 2 ? 1.3 : -1.1) : state ? (r === 2 ? -0.9 : 0) : 0;
      return beam(
        [-5, 0.15 - (state === 2 ? 0.8 : 0) - tilt, z + 0.25],
        [4.9, 0.15 - (state === 2 ? 0.8 : 0) + tilt, z + 0.25 + (state === 2 ? 0.6 : 0)],
        0.36,
        mix(wood, 0, 0.12),
        0.5,
      );
    }),
    ...(state === 2
      ? []
      : steps(-5, state ? -3.2 : 5, 0.62).flatMap(([a, b], i) =>
          block(
            [a + 0.02, b - 0.02],
            [1.28, 1.72],
            [-4.5, state ? 5.6 - (i % 3) * 0.5 : 5.6],
            mix(0x727c89, i % 2 ? 0 : 0xffffff, 0.05),
          ),
        )),
    ...(state === 1
      ? [
          [-4, 0.6],
          [5.2, -1.5],
        ].flatMap(([z, to]) => block([-3.2, to + 4], [1.3, 1.7], [z - 0.25, z + 0.25], 0x6a7380))
      : []),
  ];
}
/** The side of a quay: a wall that is wider at its foot. */
export const quaySide = (room) => [
  ...between(
    [
      [-0.95, room.y[0], room.z[0]],
      [0.5, room.y[0], room.z[0]],
      [0.5, room.y[0], room.z[1]],
      [-0.95, room.y[0], room.z[1]],
    ],
    [
      [-0.3, 2.65, room.z[0]],
      [0.5, 2.65, room.z[0]],
      [0.5, 2.65, room.z[1]],
      [-0.3, 2.65, room.z[1]],
    ],
    { sides: 0x636c78, lid: 0x717b87 },
  ),
  ...[-4.4, 1.5].flatMap((z) => block([-0.36, 0.1], [1.4, 2.95], [z - 0.24, z + 0.24], 0x565e69)),
];
/** A winch: a drum between wheels, in a tall narrow frame. */
export const winch = () => [
  ...[-0.95, 0.95].flatMap((x) => [
    ...[-0.45, 0.45].flatMap((z) => beam([x, -0.1, z * 1.1], [x, 7.35, z * 0.55], 0.12, RUST)),
    ...[2.3, 3.2, 4.2, 5, 5.8].flatMap((y) => beam([x, y, -0.38], [x, y, 0.38], 0.06, RUST)),
  ]),
  ...block([-1.2, 1.2], [7.3, 7.5], [-0.32, 0.32], 0x6a504d),
  ...tube([-0.62, 1.1, 0], [0.62, 1.1, 0], 0.3, 0.3, 8, 0x4c3735),
  ...tube([-0.75, 1.1, 0], [-0.55, 1.1, 0], 0.82, 0.82, 8, RUST),
  ...tube([0.55, 1.1, 0], [0.68, 1.1, 0], 0.6, 0.6, 8, RUST),
  ...tube([-1, 1.1, 0], [1, 1.1, 0], 0.09, 0.09, 5, RUST),
];
/** An iron wheel with six spokes, facing z. */
export const gearWheel = () => {
  const at = (r, a, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
  const angle = (i, n) => ((i + 0.5) / n) * Math.PI * 2;
  return [
    ...Array.from({ length: 8 }, (_, i) => {
      const four = (r, z) => [at(r, angle(i, 8), z), at(r, angle(i + 1, 8), z)];
      const face = (z) => [...four(1.4, z), ...four(1.16, z).reverse()];
      return between(face(-0.2), face(0.2), { sides: i % 2 ? RUST : mix(RUST, 0, 0.1) });
    }).flat(),
    ...Array.from({ length: 6 }, (_, i) =>
      beam(at(0.2, angle(i, 6), 0), at(1.2, angle(i, 6), 0), 0.14, RUST),
    ).flat(),
    ...tube([0, 0, -0.2], [0, 0, 0.2], 0.27, 0.27, 6, mix(RUST, 0, 0.15)),
  ];
};

/** A swing for two, one seat of which hangs by a single chain. */
export const swingSet = () => {
  const steel = 0x53707b;
  const seat = 0x1f4655;
  return [
    ...[-1.6, 1.62].flatMap((z, i) =>
      [-1, 1].flatMap((s) => beam([s * 0.85, -0.15, z], [0, i ? 2.9 : 3.2, z], 0.12, steel)),
    ),
    ...beam([0, 3.2, -1.7], [-0.1, 2.88, 1.7], 0.12, steel),
    ...[-0.35, -1.05].flatMap((z) => beam([0, 3.05, z], [0, 0.5, z], 0.04, COLORS.dark)),
    ...block([-0.13, 0.13], [0.4, 0.5], [-1.1, -0.3], seat),
    ...beam([0, 2.95, 0.35], [-0.05, 0.6, 0.25], 0.04, COLORS.dark),
    ...beam([-0.2, 0.25, 0.8], [0, 0.6, 0.15], 0.28, seat, 0.09),
    ...beam([0, 2.95, 1.05], [0, 1.3, 1.05], 0.04, COLORS.dark),
  ];
};
/** A letter box on a post, looking along z. */
export const letterBox = () => [
  ...block([-0.05, 0.05], [-0.5, 1.45], [-0.17, -0.07], 0x5a3a24),
  ...block([-0.17, 0.17], [1.42, 1.78], [-0.52, 0.18], 0x7a4329),
  ...block([-0.17, 0.17], [1.78, 1.9], [-0.52, 0.18], 0x7a4329, { top: { x: [-0.07, 0.07] } }),
  ...block([-0.1, 0.12], [1.86, 1.97], [-0.55, 0.12], SNOW, {
    top: { x: [-0.05, 0.05], z: [-0.45, 0] },
  }),
  ...block([-0.2, -0.17], [1.6, 1.8], [-0.4, -0.2], 0x3f2618),
];

/** A bridge of logs over a gap along x, on struts. */
export function logBridge() {
  const logs = (axis, list, r) =>
    list.flatMap(([u, y, from, to], i) =>
      axis === 'z'
        ? tube([u, y, from], [u, y, to], r, r * 0.95, 7, mix(LOG, i % 2 ? 0 : 0xffffff, 0.06), {
            face: 0x6f625f,
          })
        : tube([from, y, u], [to, y, u], r, r * 0.95, 7, mix(LOG, i % 2 ? 0 : 0xffffff, 0.06), {
            face: 0x6f625f,
          }),
    );
  return [
    ...logs(
      'z',
      Array.from({ length: 19 }, (_, i) => [
        -11 + i * 1.19,
        -0.4,
        -7.6 + (i % 3) * 0.2,
        7.2 - (i % 2) * 0.3,
      ]),
      0.55,
    ),
    ...logs(
      'x',
      [
        [-7.2, 0.7, -11.5, 0.4],
        [-7.2, 0.7, 0.6, 11.2],
        [6.9, 0.7, -11.4, -3.4],
        [6.9, 0.7, -3.1, 11.4],
      ],
      0.55,
    ),
    ...logs(
      'x',
      [
        [-6.4, -1.6, -11.6, 11.2],
        [0, -1.6, -11.2, 11.4],
        [5.8, -1.6, -11.6, 11.3],
      ],
      0.62,
    ),
    ...logs(
      'z',
      [
        [-5.2, -2.6, -7.8, 7.3],
        [4.2, -2.6, -7.8, 7.3],
      ],
      0.5,
    ),
    ...[-5.4, 0.3, 5.6].flatMap((z) =>
      [-1, 1].flatMap((s) =>
        tube([s * 11.4, -6.6, z], [s * 5, -2.4, z], 0.55, 0.5, 7, LOG, { face: 0x6f625f }),
      ),
    ),
    ...[
      [-7.2, -10, -3],
      [-7.2, 2, 10],
      [6.9, -9, -4.2],
      [6.9, -1.5, 9.5],
    ].flatMap(([z, a, b]) => beam([a, 1.3, z], [b, 1.3, z], 0.75, SNOW, 0.25)),
  ];
}
/** A bridge of timber trusses on two piers of stone. In a broken one the middle is gone. */
export function trussBridge(room, { broken = false } = {}) {
  const wood = 0x69707f;
  const pale = 0x7c8493;
  const stone = 0x5f6363;
  const end = broken ? 0x7c5a3f : 0x4a3438;
  const gap = [-3.5, 3];
  const spans = broken
    ? [
        [-36, gap[0]],
        [gap[1], 36],
      ]
    : [[-36, 36]];
  const isThere = (a, b) =>
    !broken || Math.max(a, b) < gap[0] + 1.2 || Math.min(a, b) > gap[1] - 1.2;
  const clipped = (x0, x1) =>
    spans.map(([a, b]) => [Math.max(a, x0), Math.min(b, x1)]).filter(([a, b]) => b - a > 0.3);
  const next = chance(6);
  const model = [
    ...[-1, 1].flatMap((s) => [
      ...block([s * 27 - 4, s * 27 + 4], [-5.4, 10], [-6.7, 6.7], stone, { lid: 0x757a7c }),
      ...[-5, 5].flatMap((z) => beam([s * 23, 0, z], [s * 15.5, 10, z], 0.7, wood)),
    ]),
    ...clipped(-36, 36).flatMap(([a, b]) =>
      steps(a, b, 2.4).flatMap(([p, q], i, all) => {
        const isEdge = broken && (Math.abs(p - gap[1]) < 0.1 || Math.abs(q - gap[0]) < 0.1);
        void all;
        return block(
          [p + 0.05, q - 0.05],
          [10.2, 10.9],
          isEdge ? [-6.9 + next() * 5, 6.9 - next() * 5] : [-7.3, 7.3],
          mix(pale, i % 2 ? 0 : 0xffffff, 0.05),
        );
      }),
    ),
    ...[-7.8, 7.8].flatMap((z) => [
      ...clipped(-27, 27).flatMap(([a, b]) => beam([a, 11.2, z], [b, 11.2, z], 0.7, wood, 0.9)),
      ...clipped(-21, 21).flatMap(([a, b]) => beam([a, 23.6, z], [b, 23.6, z], 0.7, wood, 0.8)),
      ...[-1, 1].flatMap((s) => [
        ...beam([s * 26.5, 11, z], [s * 23.4, 17.5, z], 1, end),
        ...beam([s * 23.4, 17.5, z], [s * 20.6, 23.6, z], 0.9, wood),
      ]),
      ...Array.from({ length: 8 }, (_, i) => -20.6 + i * 5.15).flatMap((x) => [
        ...(isThere(x, x + 5.15) ? beam([x, 23.4, z], [x + 5.15, 11.2, z], 0.5, wood) : []),
        ...(isThere(x, x + 5.15)
          ? beam([x, 11.2, z + 0.1], [x + 5.15, 23.4, z + 0.1], 0.5, mix(wood, 0, 0.1))
          : []),
      ]),
    ]),
    ...[-20.6, -10.3, 0, 10.3, 20.6]
      .filter((x) => isThere(x, x))
      .flatMap((x) => [
        ...beam([x, 23.8, -8], [x, 23.8, 8], 0.6, pale),
        ...[-1, 1].flatMap((s) => beam([x, 21, s * 7.8], [x, 23.6, s * 4], 0.35, wood)),
      ]),
    ...(broken
      ? [
          ...beam([gap[0] - 0.5, 23.5, -7.8], [gap[0] + 2.6, 22.6, -7.6], 0.5, wood),
          ...beam([gap[1] + 0.4, 23.6, 7.8], [gap[1] - 2, 22.9, 7.7], 0.5, wood),
          ...beam([gap[0] + 0.5, 14, 7.8], [gap[0] - 2, 19, 7.9], 0.5, wood),
        ]
      : []),
  ];
  return fitted(model, room);
}
/** The snow that lies on such a broken bridge: on its beams and on what is left of the deck. */
export function trussSnow(room) {
  return fitted(
    [
      ...[-8, 8].flatMap((z) =>
        [
          [-20, -9],
          [-7.5, -3.4],
          [4, 10],
          [12, 20],
        ].flatMap(([a, b]) => beam([a, 24.4, z], [b, 24.4, z], 0.9, SNOW, 0.3)),
      ),
      ...[-10.3, 10.3].flatMap((x) => beam([x, 24.4, -6.5], [x, 24.4, 5], 0.7, SNOW, 0.25)),
      ...[
        [-33, -24, -7],
        [-30, -12, 7],
        [6, 22, -7],
        [15, 33, 7],
      ].flatMap(([a, b, z]) => beam([a, 11.3, z], [b, 11.5, z], 1.5, SNOW, 0.5)),
      ...block([-19, -9], [10.9, 11.2], [-3, 4], SNOW, { top: { x: [-17, -10], z: [-2, 3] } }),
      ...block([9, 18], [10.9, 11.2], [-4, 2.5], SNOW, { top: { x: [10, 17], z: [-3, 1.5] } }),
      ...block([-33, -32.6], [8, 11], [-7, -6], SNOW),
    ],
    room,
  );
}
/** A road bridge of concrete between two massive ends, with a rail that hangs off its side. */
export function roadBridge() {
  const pale = 0x76856f;
  const dark = 0x374c49;
  return [
    ...[-1, 1].flatMap((s) => [
      ...block([s * 29 - 12, s * 29 + 12], [-7.2, 8.6], [-9.2, 9.2], dark),
      ...[-9.6, 9.6].flatMap((z) =>
        block([s * 16.6 - 1, s * 16.6 + 1], [-7.2, 9.6], [z - 0.8, z + 0.8], pale),
      ),
      ...block([s * 16.6 - 0.9, s * 16.6 + 0.9], [-7.2, 9.6], [-9, 9], mix(pale, 0, 0.15)),
      ...block([s * 29 - 12.4, s * 29 + 12.4], [8.6, 10], [-10, 10], pale),
    ]),
    ...block([-44.5, 45], [10, 12.2], [-8.6, 8.6], 0x4f5b57, { lid: 0x9aa7ae }),
    ...[-9.4, 9.4].flatMap((z) => [
      ...block([-41, 41], [9.6, 13.4], [z - 0.8, z + 0.8], pale),
      ...[
        [-32, -8],
        [-3, 15],
        [20, 33],
      ].flatMap(([a, b]) => beam([a, 13.55, z], [b, 13.55, z], 1.1, SNOW, 0.4)),
      ...beam([-13, 9.7, z * 1.06], [7, 9.7, z * 1.06], 0.6, SNOW, 0.3),
    ]),
    ...rail([18, 13.4, -9.4], [24, 13.4, -9.4], 1.6, 0x7f8f87, { every: 1.5, thick: 0.2 }),
    ...beam([20, 15.5, -9.4], [21, 13, -15.4], 0.7, 0x7f8f87),
    ...beam([22, 15.8, -9.6], [21, 13.2, -15.2], 0.25, 0x7f8f87),
  ];
}

const ARCH = [
  [-3.95, 0],
  [-3.9, 5.6],
  [-3.1, 7.7],
  [-1.5, 8.9],
  [0, 9.2],
  [1.5, 8.9],
  [3.1, 7.7],
  [3.9, 5.6],
  [3.95, 0],
];
const WAY = [
  [0, -7, 0],
  [0, 17.4, 0],
  [0, 30, 0],
  [-0.9, 37, 0.24],
  [-3.4, 44, 0.44],
  [-8.6, 52.5, 0.58],
];
const TRIM = 0x5b5744;
const STONE = 0x514649;
const across = ([x, z, turn], [u, y], k = 1) => [
  x + Math.cos(turn) * u * k,
  y * (k > 1 ? 1.03 : 1),
  z + Math.sin(turn) * u * k,
];
/** The portal of a road tunnel, which looks to -z. */
export const tunnelPortal = () => [
  ...[-1, 1].flatMap((s) => [
    ...block(
      [s * 3.95, s * 9].sort((a, b) => a - b),
      [2.3, 12.9],
      [-6.6, 17.4],
      STONE,
    ),
    ...block(
      [s * 3.95, s * 9.25].sort((a, b) => a - b),
      [-0.4, 2.3],
      [-6.8, 17.5],
      TRIM,
    ),
    ...block([s * 6.3 - 0.95, s * 6.3 + 0.95], [-0.4, 3], [-7.9, -6.4], mix(TRIM, 0, 0.1)),
    ...block([s * 6.3 - 0.8, s * 6.3 + 0.8], [3, 15.2], [-7.6, -6.4], TRIM),
    ...block([s * 6.3 - 1, s * 6.3 + 1], [15.2, 15.6], [-7.8, -6.2], mix(TRIM, 0xffffff, 0.08)),
  ]),
  ...block([-9, 9], [9.2, 12.9], [-6.6, 17.4], STONE),
  ...block([-9.4, 9.4], [12.9, 14.1], [-7, 17.6], TRIM, { lid: 0x67634f }),
  ...block([-9.2, 9.2], [10.5, 11.5], [-6.9, 17.5], TRIM),
  // What is left above the arch, and the frame around it.
  ...ARCH.slice(2, -1).flatMap(([u, y], i) => {
    const [a, b] = ARCH[i + 1];
    const at = (z) => [
      [a, b, z],
      [u, y, z],
      [u, 9.3, z],
      [a, 9.3, z],
    ];
    return between(at(-6.6), at(17.4), { sides: STONE });
  }),
  ...ARCH.slice(1).flatMap(([u, y], i) =>
    beam(
      [ARCH[i][0] * 1.06, ARCH[i][1] * 1.02, -6.8],
      [u * 1.06, y * 1.02, -6.8],
      0.75,
      mix(TRIM, 0xffffff, 0.06),
      0.5,
    ),
  ),
];
/** The tunnel behind the portal, which bends, with a rib here and there. */
export const tunnelBend = () => [
  ...skin(
    WAY.slice(1).map((at) => ARCH.map((p) => across(at, p))),
    STONE,
  ),
  ...[1, 2, 4].flatMap((n) =>
    ARCH.slice(1).flatMap((p, i) =>
      beam(across(WAY[n], ARCH[i], 0.96), across(WAY[n], p, 0.96), 0.6, TRIM, 0.3),
    ),
  ),
];
export const tunnelRoad = () =>
  skin(
    WAY.map((at) =>
      [
        [-3.9, 0.06],
        [3.9, 0.06],
      ].map((p) => across(at, p)),
    ),
    0x454b4f,
    0x343a3d,
  );
/** The wall beside the portal, at an angle and lower at its far end; the other one is its mirror image. */
export function wingWall(way = 1) {
  const foot = [
    [0, 0.6],
    [4.9, 5.4],
    [18, -7.2],
    [12.8, -11.8],
  ];
  const inner = foot.map(([x, z]) => [9 + (x - 9) * 0.96, -3.2 + (z + 3.2) * 0.96]);
  /** High beside the portal; from 11 metres on it falls. */
  const high = (x, top) => (x > 10 ? top - 3.6 * Math.min(1, (x - 10) / 6) : top);
  const cut = (ringOf, y) => ringOf.map(([x, z]) => [x, y, z]);
  const split = (list) => {
    const [a, b, c, d] = list;
    const t = 0.55;
    const [p, q] = [along(a, d, t + 0.18), along(b, c, t - 0.18)];
    return [a, b, q, c, d, p];
  };
  const six = split(inner);
  const wide = split(foot);
  const top = (list, y, more = 0) => list.map(([x, z]) => [x, high(x, y) + more, z]);
  const model = [
    ...between(cut(foot, -1), cut(foot, 1.9), { sides: TRIM }),
    ...between(cut(six, 1.9), top(six, 11.2), { sides: STONE }),
    ...between(top(wide, 11.2), top(wide, 11.2, 0.95), { sides: TRIM, lid: 0x67634f }),
  ];
  return way > 0 ? model : mirrored(model, { x: [0, 0] }, 0);
}
export function wingSnow(way = 1) {
  const list = [
    [0.6, 0.6],
    [4.8, 4.6],
    [9.7, 0.2],
    [17.4, -7.2],
    [12.9, -11.4],
    [6.4, -5],
  ];
  const high = (x) => 12.15 - (x > 10 ? 3.6 * Math.min(1, (x - 10) / 6) : 0);
  const model = between(
    list.map(([x, z]) => [x, high(x), z]),
    list.map(([x, z]) => [9 + (x - 9) * 0.86, high(x) + 0.85, -3.2 + (z + 3.2) * 0.86]),
    { sides: SNOW },
  );
  return way > 0 ? model : mirrored(model, { x: [0, 0] }, 0);
}
/** Snow on the edge of the portal and on the frame of its arch. */
export const portalSnow = () => [
  ...beam([-8.6, 14.35, -17.1], [4.7, 14.35, -17.1], 0.45, SNOW, 0.45),
  ...[
    [-3.1, 8.3],
    [-1.6, 9.5],
    [0.2, 9.9],
    [2, 9.4],
    [3.3, 8.1],
  ]
    .slice(1)
    .flatMap(([x, y], i, all) => {
      const from = [[-3.1, 8.3], ...all][i];
      return beam([from[0], from[1], -17.1], [x, y, -17.1], 0.7, SNOW, 0.25);
    }),
];

/** A slipway of iron plates: level at +z, then down into the water. */
export const slipway = () => {
  const iron = 0x553f3e;
  const lay = (z0, y0, z1, y1, n) =>
    Array.from({ length: n }, (_, i) => {
      const [a, b] = [i / n, (i + 1) / n];
      return plate(
        [-4.9, 4.9],
        [z0 + (z1 - z0) * a, y0 + (y1 - y0) * a],
        [z0 + (z1 - z0) * b, y0 + (y1 - y0) * b],
        0.3,
        mix(iron, i % 2 ? 0 : 0xffffff, 0.06),
      );
    }).flat();
  return [
    ...lay(10.2, 1.1, 3.1, 1.1, 5),
    ...lay(3.05, 1.1, -10.2, -3.2, 9),
    ...[-4.6, -3.1, 3.3, 4.7].flatMap((x) => [
      ...beam([x, 1.5, 10.2], [x, 1.5, 3.1], 0.2, mix(iron, 0, 0.2)),
      ...beam([x, 1.5, 3.1], [x, -2.8, -10.1], 0.2, mix(iron, 0, 0.2)),
    ]),
  ];
};
/** A girder with a pattern of struts, along x. */
export const girder = (room, color = 0x7a6052) => {
  const [x, y, z] = [room.x, room.y, mid(room.z)];
  return [
    ...block(x, [y[0], y[0] + 0.12], room.z, color),
    ...block(x, [y[1] - 0.12, y[1]], room.z, color),
    ...lattice(
      [
        [x[0] + 0.1, y[0] + 0.1, z],
        [x[1] - 0.1, y[0] + 0.1, z],
      ],
      [
        [x[0] + 0.1, y[1] - 0.1, z],
        [x[1] - 0.1, y[1] - 0.1, z],
      ],
      4,
      0.16,
      mix(color, 0, 0.1),
      { both: false },
    ),
  ];
};
/** An I-beam along z. */
export const steelBeam = (room, color = 0x6d5a4f) => {
  const [y0, y1] = room.y;
  const c = mid(room.x);
  return [
    ...block(room.x, [y0, y0 + 0.13], room.z, color),
    ...block(room.x, [y1 - 0.13, y1], room.z, color),
    ...block([c - 0.13, c + 0.13], [y0 + 0.13, y1 - 0.13], room.z, mix(color, 0, 0.12)),
  ];
};
/** What is left of a broken fir: a trunk with a few boughs under snow. */
export function brokenFir(room) {
  const bark = 0x4d5566;
  const next = chance(8);
  return [
    ...tube([0, room.y[0], 0], [0.1, room.y[1] - 1, 0], 0.95, 0.6, 7, bark, { face: 0x6f625f }),
    ...tip(ring(5, room.y[1] - 1, 0.5, 0.3, [0.1, 0]), [0.35, room.y[1], 0.1], 0x6f625f),
    ...[
      [0.2, 7.2, 4],
      [2, 9, 4.6],
      [3.2, 7.8, 3.8],
      [4.4, 6.8, 4.3],
      [5.3, 9.6, 3.2],
    ].flatMap(([a, y, far]) => {
      const at = (r, up) => [Math.cos(a) * r, y + up, Math.sin(a) * r];
      return [
        ...beam(at(0.4, 0), at(far * 0.7, 0.5), 0.22, bark),
        ...moved(
          rock(
            { x: [-1.4, 1.4], y: [-0.4, 0.5], z: [-1.1, 1.1] },
            { seed: Math.round(y * 9 + next()), stone: 0x9db6c2, snow: 0.2 },
          ),
          at(far * 0.72, 0.35),
        ),
      ];
    }),
  ];
}
/** A plank or a timber, along whichever way it is longest. */
export const timber = (room, color = 0x676c7b) => [
  ...block(room.x, room.y, room.z, color, { lid: mix(color, 0xffffff, 0.07) }),
];

/** The skull of a whale along z, with its two long jaws. */
export const whaleSkull = (room) =>
  fitted(
    [
      ...between(
        [
          [-1.1, 0.1, -3],
          [1.1, 0.1, -3],
          [1.5, 0, -1.2],
          [-1.5, 0, -1.2],
        ],
        [
          [-0.7, 1.7, -2.8],
          [0.7, 1.7, -2.8],
          [0.9, 1.9, -1.3],
          [-0.9, 1.9, -1.3],
        ],
        { sides: 0x8a855b },
      ),
      ...[-1, 1].flatMap((s) => [
        ...beam([s * 1.3, 0.5, -1.6], [s * 1.5, 0.35, 0.6], 0.5, 0x969063, 0.6),
        ...beam([s * 1.5, 0.35, 0.6], [s * 0.25, 0.5, 3.1], 0.42, 0x969063, 0.45),
        ...beam([s * 0.35, 1.5, -1.4], [s * 0.3, 1.1, 1], 0.5, 0x8f8a5e, 0.35),
        ...beam([s * 0.3, 1.1, 1], [s * 0.1, 0.75, 3], 0.32, 0x8f8a5e, 0.25),
      ]),
    ],
    room,
  );
/** The lower jaw of a whale, set up as an arch upside down. */
export const whaleJaw = (room) => {
  const line = [
    [-3.2, 2.2],
    [-2.6, 0.6],
    [-1.5, -1.1],
    [-0.2, -2.1],
    [1.2, -1.7],
    [2.5, -0.5],
    [3.1, 0.9],
    [3.1, 1.5],
  ];
  return fitted(
    line
      .slice(1)
      .flatMap(([x, y], i) =>
        beam(
          [line[i][0], line[i][1], 0],
          [x, y, 0],
          0.32 + (i > 2 && i < 5 ? 0.14 : 0),
          0x969063,
          0.3,
        ),
      ),
    room,
  );
};
/** Bones on the ground: a spine with ribs and a few loose ones. */
export function bonesHeap(room) {
  const c = 0xa39a78;
  const next = chance(4);
  const [x, y, z] = [room.x, room.y, room.z];
  const at = (f) => [
    x[0] + size(x) * (0.15 + 0.6 * f),
    y[0] + 0.12,
    z[0] + size(z) * (0.25 + 0.5 * f),
  ];
  return [
    ...beam(at(0), at(1), 0.09, c),
    ...[0.15, 0.3, 0.45, 0.6, 0.75].flatMap((f) =>
      [-1, 1].flatMap((s) => {
        const p = at(f);
        const q = [p[0] - s * 0.22, p[1] + size(y) * 0.6, p[2] + s * 0.25];
        return [
          ...beam(p, q, 0.05, c),
          ...beam(q, [q[0] - s * 0.16, p[1] + 0.03, q[2] + s * 0.22], 0.045, c),
        ];
      }),
    ),
    ...block(
      [at(1.12)[0] - 0.14, at(1.12)[0] + 0.14],
      [y[0], y[0] + 0.24],
      [at(1.12)[2] - 0.12, at(1.12)[2] + 0.2],
      c,
      { top: { z: [at(1.12)[2] - 0.08, at(1.12)[2] + 0.06] } },
    ),
    ...Array.from({ length: 4 }, () => {
      const p = [x[0] + next() * size(x), y[0] + 0.04, z[0] + next() * size(z)];
      const a = next() * 6.28;
      return beam(
        p,
        [
          Math.min(x[1], Math.max(x[0], p[0] + Math.cos(a) * 0.35)),
          p[1],
          Math.min(z[1], Math.max(z[0], p[2] + Math.sin(a) * 0.35)),
        ],
        0.05,
        c,
      );
    }).flat(),
  ];
}
/** A heap of fishing nets with its floats. */
export function netHeap(room, seed = 1) {
  const next = chance(seed);
  const [x, y, z] = [room.x, room.y, room.z];
  const c = [mid(x), mid(z)];
  return [
    ...rock(
      { x: [x[0] + 0.2, x[1] - 0.2], y, z: [z[0] + 0.2, z[1] - 0.2] },
      { seed, stone: 0x433a42, snow: 2 },
    ),
    ...rock(
      { x: [c[0], x[1]], y: [y[0], y[0] + size(y) * 0.45], z: [z[0], c[1]] },
      { seed: seed + 3, stone: 0x574b3a, snow: 2 },
    ),
    ...Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * 6.28 + next() * 0.3;
      const p = [
        c[0] + Math.cos(a) * size(x) * 0.4,
        y[0] + size(y) * (0.1 + next() * 0.35),
        c[1] + Math.sin(a) * size(z) * 0.4,
      ];
      return block(
        [p[0] - 0.13, p[0] + 0.13],
        [p[1], p[1] + 0.24],
        [p[2] - 0.13, p[2] + 0.13],
        0x8d7a37,
      );
    }).flat(),
  ];
}
/** A round float for nets, with a ring on top. */
export const float = (room, color = 0x8a3a30) => {
  const [x, y, z] = [mid(room.x), room.y, mid(room.z)];
  const r = Math.min(size(room.x), size(room.z)) / 2;
  const level = [
    [0, 0.45],
    [0.2, 0.88],
    [0.5, 1],
    [0.78, 0.8],
    [0.92, 0.35],
  ].map(([f, k]) => ring(8, y[0] + size(y) * f, r * k, 0.5, [x, z]));
  return [
    ...level.slice(1).flatMap((p, i) =>
      between(level[i], p, {
        sides: i === 1 ? 0xc9c2b4 : color,
        lid: i === 3 ? color : null,
        bottom: i ? null : color,
      }),
    ),
    ...block([x - 0.07, x + 0.07], [y[0] + size(y) * 0.9, y[1]], [z - 0.14, z + 0.14], COLORS.dark),
  ];
};
/** The lamp of the lighthouse: lenses in a frame on a foot. */
export const greatLamp = (room) => {
  const [x, z] = [mid(room.x), mid(room.z)];
  const [y0, h] = [room.y[0], size(room.y)];
  const r = Math.min(size(room.x), size(room.z)) / 2;
  return [
    ...tube([x, y0, z], [x, y0 + h * 0.3, z], r * 0.75, r * 0.55, 8, 0x4a5558),
    ...tube([x, y0 + h * 0.3, z], [x, y0 + h * 0.86, z], r * 0.9, r * 0.9, 8, 0x9db4b2, {
      face: 0x5b6669,
    }),
    ...[0.42, 0.58, 0.74].flatMap((f) =>
      tube([x, y0 + h * f, z], [x, y0 + h * (f + 0.03), z], r * 0.96, r * 0.96, 8, 0x5b6669, {
        ends: false,
      }),
    ),
    ...tube([x, y0 + h * 0.86, z], [x, room.y[1], z], r * 0.8, r * 0.25, 8, 0x4a5558),
  ];
};
/** A round cap that faces along its thin side. */
export const cap = (room, color = 0x5d4340) => {
  const s = [size(room.x), size(room.y), size(room.z)];
  const k = s.indexOf(Math.min(...s));
  const c = [mid(room.x), mid(room.y), mid(room.z)];
  const [a, b] = [-1, 1].map((w) => c.map((v, i) => (i === k ? v + (w * s[k]) / 2 : v)));
  return tube(a, b, Math.max(...s) / 2, Math.max(...s) / 2, 8, color);
};
/** The snow on the two roofs of the whaling warehouse; its ridge runs along z. */
export function warehouseSnow() {
  const at = (ridge, slope, up) => (x) => ridge - Math.abs(x) * slope + up;
  const sheet = (y, [x0, x1], [z0, z1]) => {
    const p = (x, up) => [
      [x, y(x) + up, z0],
      [x, y(x) + up, z1],
    ];
    return between([...p(x0, 0), ...p(x1, 0).reverse()], [...p(x0, 0.3), ...p(x1, 0.3).reverse()], {
      sides: SNOW,
    });
  };
  const high = at(21.6, 0.6, 0);
  const low = at(17, 0.6, 0);
  return [
    ...sheet(high, [0, 16.5], [-24.4, -17]),
    ...sheet(high, [0, 16.5], [-8.5, -0.4]),
    ...sheet(high, [0, 4.6], [-17, -8.5]),
    ...sheet(high, [10.6, 16.5], [-17, -8.5]),
    ...sheet(high, [0, -11], [-24, -1]),
    ...sheet(low, [0, 12], [0.3, 24.6]),
    ...sheet(low, [12, 16], [4, 17]),
    ...sheet(low, [0, -13.5], [0.3, 13]),
    ...sheet(low, [0, -7], [13, 23]),
  ];
}
/** The snow on the roof of a mine's entrance: its ridge runs along z. */
export const mineSnow = (room) => {
  const [x, y, z] = [room.x, room.y, room.z];
  const c = mid(x);
  const patch = (s, [a, b], down) => {
    const q = (f, up) =>
      [[c + s * f * (size(x) / 2), y[1] - 0.16 - f * (size(y) - 0.2) + up]].map(([u, v]) => [
        [u, v, z[0] + a * size(z)],
        [u, v, z[0] + b * size(z)],
      ])[0];
    const ringOf = (up) => [...q(0, up), ...q(down, up).reverse()];
    return between(ringOf(0), ringOf(0.14), { sides: SNOW });
  };
  return [
    ...patch(1, [0, 0.42], 1),
    ...patch(1, [0.46, 0.72], 0.85),
    ...patch(1, [0.78, 1], 1),
    ...patch(-1, [0, 0.5], 1),
    ...patch(-1, [0.55, 0.75], 0.8),
    ...patch(-1, [0.82, 1], 1),
  ];
};
/** The trailer whose walls are another thing, and the boardwalk beside it. */
export const trailerWithWalk = () => [
  ...moved(
    swung(
      trailer(
        { x: [-6.2, 6.1], y: [0, 4.8], z: [-2.35, 2.3] },
        {
          paint: 0x9c9ea0,
          band: 0x657a74,
          doorAt: 2.3,
          windows: [-1.4, -3],
          back: [-4.2, -2.6, 0.9, 2.5],
          bottles: 1,
          step: 0x4b4f6d,
        },
      ),
      (Math.PI * 5) / 4,
    ),
    [2.7, 0, -0.2],
  ),
  ...moved(
    swung(
      [0, 1].flatMap((i) =>
        boardwalk({ x: i ? [0.1, 9.8] : [-9.8, -0.1], y: [0, 0.34], z: [-1.25, 1.25] }, 3 + i),
      ),
      Math.PI / 4,
    ),
    [-2.4, 0, -1.8],
  ),
];
void stairs;
