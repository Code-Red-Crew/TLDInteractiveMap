import { chance, COLORS, mix, ring, side } from './kit.mjs';

const UP = [0, 1, 0];
/** How far a face looks to the side where the snow lies: 1 is straight at it. */
const facing = ([a, b, c], up) => {
  const u = b.map((v, k) => v - a[k]);
  const w = c.map((v, k) => v - a[k]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  return n.reduce((sum, v, k) => sum + v * up[k], 0) / (Math.hypot(...n) || 1);
};

/** A closed body through uneven rings over each other, with snow on what is nearly level. Each ring is a list of as many corners. */
export function boulder(rings, { seed = 1, stone = COLORS.rock, snow = 0.62, up = UP } = {}) {
  const next = chance(seed);
  const center = (loop) =>
    [0, 1, 2].map((k) => loop.reduce((sum, p) => sum + p[k], 0) / loop.length);
  const faces = [];
  const put = (corners, inside) => {
    for (const { p } of side(stone, corners, inside)) {
      const level = facing(p, up);
      faces.push({
        p,
        color:
          level > snow
            ? mix(COLORS.snow, COLORS.snowBlue, next() * 0.35)
            : mix(stone, next() < 0.5 ? 0x8a898a : 0x232222, next() * 0.16),
      });
    }
  };
  rings.slice(1).forEach((upper, n) => {
    const lower = rings[n];
    const inside = center([...lower, ...upper]);
    lower.forEach((corner, i) => {
      const j = (i + 1) % lower.length;
      const flip = next() < 0.5;
      put(flip ? [corner, lower[j], upper[j]] : [corner, lower[j], upper[i]], inside);
      put(flip ? [corner, upper[j], upper[i]] : [lower[j], upper[j], upper[i]], inside);
    });
  });
  const inside = center(rings.flat());
  for (const loop of [rings[0], rings.at(-1)]) {
    const point = center(loop);
    loop.forEach((corner, i) => put([corner, loop[(i + 1) % loop.length], point], inside));
  }
  return faces;
}
/** A rock of our own that fills a room. */
export function rock(room, { seed = 1, ...rest } = {}) {
  const next = chance(seed);
  const sides = 7 + Math.floor(next() * 3);
  const [cx, cz] = [(room.x[0] + room.x[1]) / 2, (room.z[0] + room.z[1]) / 2];
  const [low, high] = room.y;
  const tall = high - low;
  const uneven = Array.from({ length: sides }, () => 0.84 + 0.16 * next());
  const lean = [(next() - 0.5) * 0.16, (next() - 0.5) * 0.16];
  const levels = [
    [0, 0.8],
    [0.38, 1],
    [0.76, 0.84],
    [1, 0.48],
  ];
  return boulder(
    levels.map(([level, wide], n) =>
      ring(sides, 0, (i) => uneven[i] * wide * (0.9 + 0.1 * next()), next() * 0.35).map(
        ([x, , z]) => [
          cx + (x + lean[0] * level) * (room.x[1] - room.x[0]) * 0.52,
          low + tall * Math.min(1, Math.max(0, level + (n % 3 ? (next() - 0.5) * 0.2 : 0))),
          cz + (z + lean[1] * level) * (room.z[1] - room.z[0]) * 0.52,
        ],
      ),
    ),
    { seed, ...rest },
  );
}
/** Several rocks, one for each room. */
export const rocks = (rooms, { seed = 1, ...rest } = {}) =>
  rooms.flatMap((room, n) => rock(room, { seed: seed * 31 + n, ...rest }));
/** A drift or a cap of snow: a flat rock without stone. */
export const drift = (room, seed = 1) => rock(room, { seed, stone: COLORS.snowBlue, snow: 0.2 });
/** Loose slabs of ice. */
export function ice(room, { seed = 1, count = 2, color = 0xd0d7da } = {}) {
  const next = chance(seed);
  const [w, d, h] = [room.x[1] - room.x[0], room.z[1] - room.z[0], room.y[1] - room.y[0]];
  return Array.from({ length: count }, (_, n) => {
    const at = [
      room.x[0] + w * (count === 1 ? 0.5 : 0.36 + 0.28 * (n % 2)),
      room.z[0] + d * (count === 1 ? 0.5 : 0.3 + (0.4 * n) / Math.max(1, count - 1)),
    ];
    const low = room.y[0] + (h * 0.62 * n) / Math.max(1, count - 1);
    const loop = (y, far) =>
      ring(6, y, (i) => far * (i % 2 ? 0.86 : 1), n * 0.4).map(([x, up, z]) => [
        at[0] + x * w * 0.42,
        up,
        at[1] + z * d * 0.36,
      ]);
    return boulder([loop(low, 1), loop(low + h * 0.32, 0.92)], {
      seed: seed + n,
      stone: mix(color, 0x93b3c2, next() * 0.4),
      snow: 0.5,
    });
  }).flat();
}

/**
 * A cliff to climb: an even face at -z, just behind the line where a rope hangs, and a level top. The top can stand out over
 * the face by `lip` metres.
 */
export function climbCliff(room, { seed = 1, face = -13, top = room.y[1] - 1.7, lip = 0 } = {}) {
  const next = chance(seed);
  const [x0, x1] = room.x;
  const back = room.z[1];
  const outline = [
    [x0, face + 4],
    [x0 * 0.6, face + 0.6],
    [-5, face],
    [5, face],
    [x1 * 0.6, face + 0.4],
    [x1, face + 4],
    [x1, back * 0.3],
    [x1 * 0.45, back],
    [x0 * 0.45, back],
    [x0, back * 0.3],
  ];
  // The wall itself is thin. Only its top reaches back to the land that players come to.
  const levels = [room.y[0], top * 0.24, top * 0.5, top * 0.77, top - 4.5, top - 2, top];
  const thin = [0.05, 0.12, 0.2, 0.15, 0.2, 0.9, 1];
  return boulder(
    levels.map((y, n) =>
      outline.map(([x, z], i) => [
        x * (1 - 0.015 * n) + (next() - 0.5) * 1.6,
        n === 0 || n > 3 ? y : y + (next() - 0.5) * 3,
        i < 6
          ? z + next() * 1.6 - lip * [0.6, 0.3, 0, 0, 0.6, 1, 1][n]
          : z * thin[n] + (next() - 0.5) * (n > 4 ? 0.8 : 1.6),
      ]),
    ),
    { seed },
  );
}

const GOLD = (1 + Math.sqrt(5)) / 2;
/** Directions spread evenly around a point, and the sides between them: 42 of them, or 162 with a detail of 2. */
function globe(detail) {
  const unit = (p) => p.map((v) => v / Math.hypot(...p));
  const points = [
    [-1, GOLD, 0],
    [1, GOLD, 0],
    [-1, -GOLD, 0],
    [1, -GOLD, 0],
    [0, -1, GOLD],
    [0, 1, GOLD],
    [0, -1, -GOLD],
    [0, 1, -GOLD],
    [GOLD, 0, -1],
    [GOLD, 0, 1],
    [-GOLD, 0, -1],
    [-GOLD, 0, 1],
  ].map(unit);
  const first = [
    [0, 11, 5],
    [0, 5, 1],
    [0, 1, 7],
    [0, 7, 10],
    [0, 10, 11],
    [1, 5, 9],
    [5, 11, 4],
    [11, 10, 2],
    [10, 7, 6],
    [7, 1, 8],
    [3, 9, 4],
    [3, 4, 2],
    [3, 2, 6],
    [3, 6, 8],
    [3, 8, 9],
    [4, 9, 5],
    [2, 4, 11],
    [6, 2, 10],
    [8, 6, 7],
    [9, 8, 1],
  ];
  const middles = new Map();
  const between = (a, b) => {
    const key = a < b ? `${a}_${b}` : `${b}_${a}`;
    if (!middles.has(key))
      middles.set(key, points.push(unit(points[a].map((v, k) => v + points[b][k]))) - 1);
    return middles.get(key);
  };
  let sides = first;
  for (let turn = 0; turn < detail; turn++)
    sides = sides.flatMap(([a, b, c]) => {
      const [d, e, f] = [between(a, b), between(b, c), between(c, a)];
      return [
        [a, d, f],
        [b, e, d],
        [c, f, e],
        [d, e, f],
      ];
    });
  return { points, sides };
}
/** A boulder around a middle: `far` says how far it reaches in a direction. */
export function roundBoulder(
  middle,
  far,
  { seed = 1, stone = COLORS.rock, snow = 0.62, up = UP, detail = 1 } = {},
) {
  const next = chance(seed);
  const { points, sides } = globe(detail);
  const beside = points.map(() => new Set());
  for (const ids of sides) for (const a of ids) for (const b of ids) if (a !== b) beside[a].add(b);
  const measured = points.map((way) => far(way));
  // One corner far beyond those around it would be a spike, and one far inside a hole.
  const most = detail > 1 ? 1.12 : 1.45;
  const reaches = measured.map((reach, i) => {
    const around = [...beside[i]].map((n) => measured[n]).sort((a, b) => a - b);
    const usual = around[around.length >> 1];
    return Math.min(usual * most, Math.max(usual / most, reach));
  });
  const corners = points.map((way, i) => {
    const reach = reaches[i] * (0.97 + 0.06 * next());
    return middle.map((v, k) => v + way[k] * reach);
  });
  return sides.flatMap((ids) =>
    side(
      stone,
      ids.map((i) => corners[i]),
      middle,
    ).map(({ p }) => ({
      p,
      color:
        facing(p, up) > snow
          ? mix(COLORS.snow, COLORS.snowBlue, next() * 0.35)
          : mix(stone, next() < 0.5 ? 0x8a898a : 0x232222, next() * 0.16),
    })),
  );
}

/** A ledge that something stands on: level at y = 0, wider and uneven below, down to where the rock beneath begins. */
export function ledge({ seed = 1, wide = 3.4, deep = 13 } = {}) {
  const next = chance(seed);
  const levels = [
    [-deep, 1.7],
    [-deep * 0.45, 1.45],
    [-1, 1.15],
    [0, 1],
  ];
  return boulder(
    levels.map(([y, by]) => ring(8, y, () => wide * by * (0.9 + 0.2 * next()), next() * 0.4)),
    { seed },
  );
}
