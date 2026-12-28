import {
  along,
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
  plate,
  ring,
  side,
  size,
  steps,
  tip,
  tube,
} from './kit.mjs';

const RED_WOOD = 0x8d625a;
const SNOW = COLORS.snowBlue;
/** Boards side by side over a length: along z when `axis` is 'z'. */
function boards(x, y, z, axis, wide, color, seed, gap = 0.04) {
  const next = chance(seed);
  const span = axis === 'z' ? z : x;
  return steps(...span, wide).flatMap(([a, b]) => {
    const tone = mix(color, next() < 0.5 ? 0xb09a86 : 0x5b4038, next() * 0.35);
    const cut = next() * 0.08;
    const cross = axis === 'z' ? [x[0] + cut, x[1] - cut] : [z[0] + cut, z[1] - cut];
    return axis === 'z' ? block(cross, y, [a, b - gap], tone) : block([a, b - gap], y, cross, tone);
  });
}
/** A rail fence of one span that runs to -z from its post. */
export function fenceSpan(room, { snow = 0xc6d3d9 } = {}) {
  const x = mid(room.x);
  const wood = 0x39434a;
  const far = room.z[0] + 0.05;
  const post = room.z[1] - 0.18;
  return [
    ...block([x - 0.1, x + 0.1], room.y, [post - 0.1, post + 0.1], wood),
    ...[0.45, 1.2].flatMap((h) => [
      ...beam([x, h, room.z[1]], [x, h + 0.02, far], 0.14, wood),
      ...beam([x, h + 0.1, post - 0.25], [x, h + 0.11, far + 0.4], 0.12, snow, 0.08),
    ]),
  ];
}
export const post = (room, color = 0x39434a) => block(room.x, room.y, room.z, color);
/** A pier on posts, open below; it runs along z. */
export function dock(room, { seed = 1 } = {}) {
  const x = [room.x[0] + 0.2, room.x[1] - 0.2];
  const z = [room.z[0] + 0.15, room.z[1] - 0.15];
  const deck = room.y[1] - 1.1;
  const c = COLORS.dock;
  const count = Math.max(1, Math.round(size(z) / 3.3));
  return [
    ...boards([x[0] + 0.02, x[1] - 0.02], [deck - 0.09, deck], z, 'z', 0.42, c, seed),
    ...x.flatMap((at) => block([at - 0.09, at + 0.09], [deck - 0.36, deck - 0.09], z, 0x855a49)),
    ...Array.from(
      { length: count + 1 },
      (_, i) => z[0] + 0.15 + ((size(z) - 0.3) * i) / count,
    ).flatMap((at, i) => [
      ...x.flatMap((px) =>
        block(
          [px - 0.13, px + 0.13],
          [0, room.y[1] - (i % 2) * 0.35],
          [at - 0.13, at + 0.13],
          0x865c4c,
        ),
      ),
      ...beam([x[0], deck - 0.5, at], [x[1], deck - 0.5, at], 0.16, 0x855a49),
      ...x.flatMap((px, s) =>
        beam([px, deck - 1.4, at], [px + (s ? -0.9 : 0.9), deck - 0.5, at], 0.12, 0x7a5344),
      ),
    ]),
  ];
}
export const boardwalk = (room, seed = 1) => [
  ...boards(room.x, [room.y[1] - 0.2, room.y[1] - 0.1], room.z, 'z', 0.48, COLORS.dock, seed, 0.07),
  ...[0.25, -0.25].flatMap((d) => {
    const at = d > 0 ? room.x[0] + d + 0.1 : room.x[1] + d - 0.1;
    return block(
      [at - 0.1, at + 0.1],
      [0, room.y[1] - 0.2],
      [room.z[0] + 0.05, room.z[1] - 0.05],
      0x7a5344,
    );
  }),
];
export const footbridge = (room) => {
  const w = 0x6b6052;
  const z = [room.z[0] + 0.5, room.z[1] - 0.5];
  return [
    ...block(room.x, [-0.42, -0.22], [z[0] - 0.05, z[1] + 0.05], w, { lid: 0x7b7060 }),
    ...z.flatMap((at) => [
      ...beam([room.x[0], room.y[1] - 0.08, at], [room.x[1], room.y[1] - 0.08, at], 0.14, w),
      ...steps(room.x[0] + 0.1, room.x[1] - 0.1, 2.4).flatMap(([a, b], i) => [
        ...beam([a, -0.3, at], [a, room.y[1], at], 0.13, w),
        ...beam(i % 2 ? [a, 1, at] : [a, -0.2, at], i % 2 ? [b, -0.2, at] : [b, 1, at], 0.1, w),
      ]),
      ...beam([room.x[1] - 0.1, -0.3, at], [room.x[1] - 0.1, room.y[1], at], 0.13, w),
    ]),
    ...(size(room.x) < 16
      ? [-4.5, -1.5, 1.5, 4.5]
      : steps(room.x[0] + 1.5, room.x[1] - 1.5, 3.1).flatMap(([from, to], i) =>
          i ? [from] : [from, to],
        )
    ).flatMap((x) => [
      ...beam([x, -0.5, room.z[0]], [x, -0.5, room.z[1]], 0.22, w),
      ...z.flatMap((at) => beam([x, -0.5, at], [x, room.y[0], at], 0.24, w)),
    ]),
  ];
};
/** A bench along x; `back` gives it one, at -z. */
export function bench(room, { back = true, snow = true } = {}) {
  const [x0, x1] = room.x;
  const seat = back ? 0.55 : room.y[1] - 0.08;
  const z = back ? [room.z[0] + 0.25, room.z[1] - 0.02] : room.z;
  const feet = [x0 + 0.3, x1 - 0.3];
  const half = mid(z);
  return [
    ...[
      [z[0], half - 0.03],
      [half + 0.03, z[1]],
    ].flatMap((d) => block([x0, x1], [seat - 0.09, seat], d, RED_WOOD)),
    ...feet.flatMap((x) => [
      ...block([x - 0.07, x + 0.07], [0, seat - 0.09], [z[0], z[0] + 0.13], RED_WOOD),
      ...block([x - 0.07, x + 0.07], [0, seat - 0.09], [z[1] - 0.15, z[1] - 0.02], RED_WOOD),
      ...(back
        ? beam([x, 0.4, z[0] + 0.05], [x, room.y[1] - 0.1, room.z[0] + 0.12], 0.13, RED_WOOD)
        : []),
    ]),
    ...block(
      [x0 + 0.25, x1 - 0.25],
      [seat - 0.22, seat - 0.1],
      [half - 0.05, half + 0.05],
      0x7a534c,
    ),
    ...(back
      ? [
          [0.78, 0.98],
          [1.03, 1.2],
        ].flatMap(([a, b]) =>
          plate([x0, x1], [room.z[0] + 0.18, a], [room.z[0] + 0.1, b], 0.05, RED_WOOD),
        )
      : []),
    ...(snow
      ? [
          ...beam(
            [x0 + 0.35, back ? 1.26 : seat + 0.03, back ? room.z[0] + 0.12 : half],
            [x1 - 0.7, back ? 1.26 : seat + 0.03, back ? room.z[0] + 0.12 : half - 0.05],
            back ? 0.12 : 0.25,
            SNOW,
            0.09,
          ),
        ]
      : []),
  ];
}
/** A table with two benches fixed to it. `broken` lets one end lie on the ground. */
export function picnicTable(room, { broken = false } = {}) {
  const x = [room.x[0] + 0.03, room.x[1] - 0.03];
  const top = 1.1;
  const far = 0.78;
  const ends = broken ? [x[1] - 0.35] : [x[0] + 0.35, x[1] - 0.35];
  const table = [
    ...[-0.42, -0.14, 0.14].flatMap((a) => block(x, [top - 0.08, top], [a, a + 0.25], RED_WOOD)),
    ...[
      [x[0] + 0.2, x[0] + 1.2, -0.25],
      [x[0] + 1, x[1] - 0.25, 0.1],
    ].flatMap(([a, b, at]) => beam([a, top + 0.03, at], [b, top + 0.03, at], 0.22, SNOW, 0.09)),
  ];
  const seats = [-far, far].flatMap((at) => [
    ...block(x, [0.5, 0.57], [at - 0.14, at + 0.14], RED_WOOD),
    ...(at < 0 ? beam([x[0] + 0.3, 0.6, at], [x[1] - 0.6, 0.6, at], 0.2, SNOW, 0.08) : []),
  ]);
  return [
    ...(broken ? moved(leaning(table, 'z', 0.2, [x[1], top, 0]), [0, -0.08, 0]) : table),
    ...(broken ? leaning(seats, 'z', 0.1, [x[1], 0.5, 0]) : seats),
    ...ends.flatMap((at) => [
      ...[-1, 1].flatMap((s) => beam([at, 0, s * 0.62], [at, top - 0.1, s * 0.24], 0.13, RED_WOOD)),
      ...beam([at, 0.45, -far - 0.12], [at, 0.45, far + 0.12], 0.12, RED_WOOD),
    ]),
  ];
}
/** A pile of trunks along z: how many lie in each row, from the ground up. */
export function logPile(room, { rows = [5, 3, 1], seed = 1, color = COLORS.log } = {}) {
  const next = chance(seed);
  const thick = Math.min(
    size(room.y) / (2 * (1 + (rows.length - 1) * 0.86)),
    size(room.x) / (2 * rows[0]),
  );
  const cx = mid(room.x);
  return rows.flatMap((count, r) =>
    Array.from({ length: count }, (_, i) => {
      const x = cx + (i - (count - 1) / 2) * thick * 1.98;
      const y = room.y[0] + thick + r * thick * 1.72;
      const a = [x + (next() - 0.5) * thick, y, room.z[0] + next() * 1.6];
      const b = [x + (next() - 0.5) * thick, y, room.z[1] - next() * 1.6];
      const isTop = r === rows.length - 1 || i === 0 || i === count - 1;
      return [
        ...tube(a, b, thick * 0.96, thick * 0.84, 7, mix(color, 0x3f4754, next()), {
          face: 0x7a6c62,
        }),
        ...(isTop && next() < 0.75
          ? beam(
              [a[0], y + thick * 0.9, a[2] + 1],
              [b[0], y + thick * 0.82, b[2] - 1.5],
              thick * 1,
              SNOW,
              thick * 0.3,
            )
          : []),
      ];
    }).flat(),
  );
}
/** Trunks that lie as they fell: each from one end to the other, with how thick it is. */
export const looseTrunks = (trunks, { seed = 1, color = 0x566274 } = {}) => {
  const next = chance(seed);
  return trunks.flatMap(({ from, to, thick }) => [
    ...tube(from, to, thick, thick * 0.9, 7, mix(color, 0x3f4754, next() * 0.7), {
      face: 0x7a6c62,
    }),
    ...(Math.abs(to[1] - from[1]) < Math.hypot(to[0] - from[0], to[2] - from[2]) * 0.4
      ? beam(
          along(from, to, 0.12 + next() * 0.15).map((v, k) => v + (k === 1 ? thick * 0.88 : 0)),
          along(from, to, 0.6 + next() * 0.25).map((v, k) => v + (k === 1 ? thick * 0.88 : 0)),
          thick,
          SNOW,
          thick * 0.25,
        )
      : []),
  ]);
};
/** The stand of a railway switch: an iron foot, a rod and a target on it. */
export const trackSwitch = (room) => {
  const [low, high] = room.y;
  const tall = high - low;
  const iron = 0x4a6a70;
  const foot = (y, far) => ring(8, low + tall * y, size(room.x) * far, 0.5);
  return [
    ...between(foot(0, 0.5), foot(0.06, 0.5), { sides: 0x35535a }),
    ...between(foot(0.06, 0.34), foot(0.33, 0.24), { sides: iron }),
    ...between(foot(0.33, 0.34), foot(0.4, 0.26), { sides: SNOW }),
    ...block([-0.05, 0.05], [low + tall * 0.38, high - 0.25], [-0.05, 0.05], iron),
    ...block([-0.05, 0.05], [high - tall * 0.2, high], [-0.24, 0.24], 0x1f4554),
  ];
};
export const barrel = (room, color = 0x5a4d50) => {
  const r = size(room.x) / 2;
  const at = [mid(room.x), mid(room.z)];
  const T = (a, b, k, c = color, face = c) =>
    tube([at[0], a, at[1]], [at[0], b, at[1]], r * k, r * k, 8, c, { face });
  const h = size(room.y);
  const y = room.y[0];
  return [
    ...T(y, room.y[1], 0.95, color, mix(color, 0xffffff, 0.12)),
    ...[0.33, 0.66].flatMap((p) => T(y + h * p - 0.025, y + h * p + 0.025, 1)),
    ...T(room.y[1] - 0.04, room.y[1], 1, color, mix(color, 0xffffff, 0.12)),
  ];
};
/** An open drum with a fire of boards in it: rust below, soot above, holes for the air at its foot. */
export const fireBarrel = (room) => {
  const [y0, y1] = room.y;
  const h = size(room.y);
  const r = Math.min(size(room.x), size(room.z)) / 2;
  const c = [mid(room.x), mid(room.z)];
  const [rust, worn, soot] = [0x5c3a2a, 0x4a322a, 0x2a2625];
  const sides = 12;
  const at = (y) => y0 + h * y;
  const drum = (from, to, far, color) =>
    tube([c[0], at(from), c[1]], [c[0], at(to), c[1]], r * far, r * far, sides, color, {
      ends: false,
    });
  const hoop = (y) =>
    tube([c[0], at(y - 0.018), c[1]], [c[0], at(y + 0.018), c[1]], r, r, sides, soot);
  const spot = (turn, far) => [c[0] + Math.cos(turn) * r * far, c[1] + Math.sin(turn) * r * far];
  const inner = ring(sides, at(1), r * 0.88, 0.5, c);
  const coals = ring(sides, at(0.8), r * 0.86, 0.5, c);
  return [
    ...drum(0, 0.34, 0.94, rust),
    ...drum(0.34, 0.68, 0.94, worn),
    ...drum(0.68, 1, 0.94, soot),
    ...hoop(0.34),
    ...hoop(0.68),
    // The rim, the wall inside it and the embers.
    ...between(ring(sides, at(0.965), r, 0.5, c), ring(sides, at(1), r, 0.5, c), {
      sides: 0x3b3432,
      lid: null,
      bottom: null,
    }),
    ...ring(sides, at(1), r, 0.5, c).flatMap((p, i, out) => {
      const j = (i + 1) % sides;
      return [
        ...side(0x3b3432, [p, inner[i], inner[j], out[j]], [c[0], at(0), c[1]]),
        ...side(
          0x1d1918,
          [inner[i], coals[i], coals[j], inner[j]],
          along([c[0], p[1], c[1]], p, 3),
        ),
      ];
    }),
    ...coals.flatMap((p, i) =>
      side(0xb4481c, [p, [c[0], at(0.83), c[1]], coals[(i + 1) % sides]], [c[0], at(0), c[1]]),
    ),
    ...[
      [0.2, 0.2, 0.85],
      [1.25, -0.25, 0.88],
      [2.3, 0.3, 0.92],
      [2.9, -0.1, 0.95],
    ].flatMap(([turn, aside, y], i) => {
      const [a, b] = [spot(turn, 0.72), spot(turn + Math.PI, 0.72)];
      const by = spot(turn + Math.PI / 2, aside);
      const move = [by[0] - c[0], by[1] - c[1]];
      return beam(
        [a[0] + move[0], at(y - 0.05), a[1] + move[1]],
        [b[0] + move[0], at(y + 0.05), b[1] + move[1]],
        r * 0.24,
        i % 2 ? 0x33261f : 0x46342a,
        r * 0.16,
      );
    }),
    ...[0.3, 1.5].flatMap((turn) => {
      const p = spot(turn, 0.25);
      return tip(ring(4, at(0.86), r * 0.2, 0.5, p), [p[0], at(1.0), p[1]], 0xd9791f);
    }),
    ...[0, 1, 2, 3, 4, 5].flatMap((i) => {
      const [x, z] = spot((i / 6) * Math.PI * 2 + 0.26, 0.9);
      return block([x - 0.03, x + 0.03], [at(0.1), at(0.16)], [z - 0.03, z + 0.03], 0x8a3a1c);
    }),
  ];
};
/** A round grate of bars with a handle along z, to cook over a fire. */
export const grate = (room, color = 0x3a3c3d) => {
  const alongZ = size(room.z) >= size(room.x);
  const [long, wide] = alongZ ? [room.z, room.x] : [room.x, room.z];
  const r = size(wide) / 2;
  const y = mid(room.y);
  const m = mid(wide);
  const n = long[0] + r;
  const put = (u, v) => (alongZ ? [v, y, u] : [u, y, v]);
  const rim = Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2).map((a) =>
    put(n + Math.cos(a) * r * 0.95, m + Math.sin(a) * r * 0.95),
  );
  return [
    ...rim.flatMap((p, i) => beam(p, rim[(i + 1) % 10], 0.04, color)),
    ...[-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72].flatMap((f) => {
      const half = Math.sqrt(1 - f * f) * r * 0.93;
      return beam(
        put(n - half, m + f * r),
        put(n + half, m + f * r),
        0.022,
        mix(color, 0xffffff, 0.12),
      );
    }),
    ...(size(long) > r * 2 + 0.05 ? beam(put(n + r * 0.9, m), put(long[1], m), 0.05, color) : []),
  ];
};
export const lamp = (room, color = 0x7d8c8e) => [
  ...tube([0, room.y[0], 0], [0, room.y[1], 0], 0.13, 0.09, 6, color),
  ...beam([0.05, room.y[1] - 0.5, 0], [room.x[0] + 0.05, room.y[1] - 0.25, 0], 0.09, color),
  ...block(
    [room.x[0], room.x[0] + 0.55],
    [room.y[1] - 0.42, room.y[1] - 0.25],
    [-0.13, 0.13],
    0x5f6c6e,
  ),
  ...block([-0.17, 0.17], [room.y[1] - 1.3, room.y[1] - 0.85], [-0.12, 0.12], 0x68777a),
];
export const flagpole = (room) => [
  ...tube([0, room.y[0], 0], [0, room.y[1] - 0.15, 0], 0.09, 0.06, 6, 0x6f7477),
  ...tube([0, room.y[1] - 0.18, 0], [0, room.y[1], 0], 0.12, 0.08, 6, 0x8f8a63),
  ...block([-0.12, 0.12], [3.2, 3.6], [-0.12, 0.12], 0x5b6063),
];
/** A flag with a leaf between two bars; it hangs along z, or along x when it is `flat`. */
export function flag(room) {
  const alongX = size(room.x) > size(room.z);
  const U = alongX ? room.x : room.z;
  const at = mid(alongX ? room.z : room.x);
  const Y = room.y;
  const w = size(U);
  const h = size(Y);
  const red = 0xb32d2d;
  const put = (u, y, out, c) => {
    const d = [at - 0.01 - out, at + 0.01 + out];
    return alongX ? block(u, y, d, c) : block(d, y, u, c);
  };
  const u = (p) => U[0] + w * p;
  const y = (p) => Y[0] + h * p;
  const leaf = [
    [0, 0.82],
    [0.07, 0.62],
    [0.16, 0.68],
    [0.14, 0.45],
    [0.05, 0.36],
    [0, 0.34],
  ];
  const ringOf = (d) =>
    [
      ...leaf,
      ...[...leaf]
        .reverse()
        .slice(1, -1)
        .map(([a, b]) => [-a, b]),
    ].map(([a, b]) => {
      const p = u(0.5 + a);
      return alongX ? [p, y(b), at + d] : [at + d, y(b), p];
    });
  const center = (d) => (alongX ? [u(0.5), y(0.52), at + d] : [at + d, y(0.52), u(0.5)]);
  const inside = center(0);
  return [
    ...put([u(0), u(0.27)], Y, 0, red),
    ...put([u(0.27), u(0.73)], Y, 0, 0xc9cbca),
    ...put([u(0.73), u(1)], Y, 0, red),
    ...[-0.04, 0.04].flatMap((d) => {
      const loop = ringOf(d);
      return loop.flatMap((p, i) => side(red, [p, loop[(i + 1) % loop.length], center(d)], inside));
    }),
    ...put([u(0.485), u(0.515)], [y(0.18), y(0.36)], 0.03, red),
  ];
}
/** A board in its room, thin across x. */
export const board = (room, face, edge = 0xa17f63) => {
  const x = [room.x[0], Math.max(room.x[1], room.x[0] + 0.04)];
  const z = room.z;
  const y = room.y;
  return [
    ...block(x, y, z, edge),
    ...(face === undefined
      ? []
      : [1, -1].flatMap((way) =>
          onWall(
            { axis: 'x', at: way > 0 ? x[1] : x[0], way },
            [z[0] + 0.07, z[1] - 0.07],
            [y[0] + 0.06, y[1] - 0.06],
            0.01,
            face,
          ),
        )),
  ];
};
export const cable = (room, { fallen = false } = {}) => {
  const r = size(fallen ? room.z : room.x) / 2 - (fallen ? 0.05 : 0);
  const h = size(room.y);
  const y = room.y[0];
  const at = [mid(room.x), mid(room.z)];
  const disc = (a, b, seed) => {
    const next = chance(seed);
    const loop = ring(10, 0, r, 0.5, at);
    return Array.from({ length: 5 }, (_, i) => {
      const pick = [loop[i], loop[i + 1], loop[(18 - i) % 10] ?? loop[9 - i], loop[9 - i]];
      const four = [loop[i], loop[i + 1 > 9 ? 0 : i + 1], loop[(9 - i + 9) % 10], loop[9 - i]];
      const c = mix(0x74503a, 0x55575a, next());
      return i > 3
        ? []
        : between(
            (pick.length ? four : pick).map(([x, , z]) => [x, a, z]),
            four.map(([x, , z]) => [x, b, z]),
            { sides: c },
          );
    }).flat();
  };
  const reel = [
    ...disc(y, y + h * 0.12, 1),
    ...disc(y + h * 0.88, y + h, 2),
    ...tube(
      [at[0], y + h * 0.12, at[1]],
      [at[0], y + h * 0.88, at[1]],
      r * 0.55,
      r * 0.55,
      8,
      0x5b4536,
    ),
  ];
  return reel;
};
export const crate = (
  room,
  { color = 0x7e9a5d, open = false, frame = mix(color, 0xffffff, 0.12) } = {},
) => {
  const [x, y, z] = [room.x, room.y, room.z];
  const t = Math.min(size(x), size(z), size(y)) * 0.08;
  const inner = (s) => [s[0] + t * 0.4, s[1] - t * 0.4];
  const edges = [
    ...x
      .flatMap((px, i) =>
        z.map((pz, k) =>
          block(i ? [px - t, px] : [px, px + t], y, k ? [pz - t, pz] : [pz, pz + t], frame),
        ),
      )
      .flat(),
    ...[
      [y[0], y[0] + t],
      [y[1] - t, y[1]],
    ].flatMap((h) => [
      ...z.flatMap((pz, k) => block(x, h, k ? [pz - t, pz] : [pz, pz + t], frame)),
      ...x.flatMap((px, i) => block(i ? [px - t, px] : [px, px + t], h, z, frame)),
    ]),
  ];
  const walls = open
    ? [
        ...z.flatMap((pz, k) =>
          block(
            inner(x),
            [y[0], y[1] - t * 0.3],
            k ? [pz - t * 0.7, pz - t * 0.3] : [pz + t * 0.3, pz + t * 0.7],
            color,
          ),
        ),
        ...x.flatMap((px, i) =>
          block(
            i ? [px - t * 0.7, px - t * 0.3] : [px + t * 0.3, px + t * 0.7],
            [y[0], y[1] - t * 0.3],
            inner(z),
            color,
          ),
        ),
        ...block(inner(x), [y[0], y[0] + t], inner(z), mix(color, 0, 0.2)),
      ]
    : block(inner(x), [y[0] + 0.01, y[1] - t * 0.4], inner(z), color);
  return [...edges, ...walls];
};
export const lid = (room, color = 0x6a5f4e) => {
  const y = [room.y[1] - 0.06, room.y[1] - 0.02];
  return [
    ...block(room.x, y, room.z, color),
    ...room.x.flatMap((x, i) =>
      block(
        i ? [x - 0.16, x] : [x, x + 0.16],
        [room.y[1] - 0.1, room.y[1]],
        room.z,
        mix(color, 0xffffff, 0.1),
      ),
    ),
    ...block(
      [mid(room.x) - 0.06, mid(room.x) + 0.06],
      [room.y[1] - 0.02, room.y[1]],
      room.z,
      mix(color, 0xffffff, 0.1),
    ),
  ];
};
export const pallet = (room, color = 0x646779) => [
  ...boards(room.x, [room.y[1] - 0.05, room.y[1]], room.z, 'z', size(room.z) / 7, color, 2, 0.08),
  ...[0, 0.5, 1].flatMap((p) => {
    const x = room.x[0] + 0.08 + (size(room.x) - 0.16) * p;
    return [
      ...block([x - 0.05, x + 0.05], [room.y[0] + 0.03, room.y[1] - 0.05], room.z, color),
      ...block([x - 0.07, x + 0.07], [room.y[0], room.y[0] + 0.03], room.z, color),
    ];
  }),
];
/** Pallets over each other; `slid` leans some of them against the pile. */
export function pallets(room, { seed = 1, slid = false, color = 0x646779 } = {}) {
  const next = chance(seed);
  const count = slid ? 4 : Math.max(3, Math.round((size(room.y) - 0.2) / 0.27));
  const side2 = slid ? 1.55 : Math.min(size(room.x), size(room.z)) - 0.35;
  const simple = (y, x, z) => [
    ...[0, 0.5, 1].flatMap((p) =>
      block(
        [x - side2 / 2 + (side2 - 0.12) * p, x - side2 / 2 + (side2 - 0.12) * p + 0.12],
        [y, y + 0.14],
        [z - side2 / 2, z + side2 / 2],
        color,
      ),
    ),
    ...steps(z - side2 / 2, z + side2 / 2, side2 / 5).flatMap(([a, b]) =>
      block(
        [x - side2 / 2, x + side2 / 2],
        [y + 0.14, y + 0.19],
        [a, b - 0.09],
        mix(color, 0x8d90a0, next() * 0.5),
      ),
    ),
  ];
  const at = slid ? [room.x[0] + 0.85, mid(room.z) + 0.1] : [mid(room.x), mid(room.z)];
  const pile = Array.from({ length: count }, (_, i) =>
    simple(i * 0.26, at[0] + (next() - 0.5) * 0.2, at[1] + (next() - 0.5) * 0.2),
  ).flat();
  const leant = slid
    ? [0.95, 0.7].flatMap((angle, i) =>
        moved(leaning(simple(0, 0, 0), 'z', -angle), [
          at[0] + 1.05 + i * 0.42,
          0.72 - i * 0.05,
          at[1] + (i ? 0.4 : -0.35),
        ]),
      )
    : [];
  return [
    ...pile,
    ...leant,
    ...(slid
      ? []
      : block(
          [at[0] - 0.55, at[0] + 0.45],
          [count * 0.26 - 0.07, room.y[1]],
          [at[1] - 0.45, at[1] + 0.5],
          SNOW,
          { top: { x: [at[0] - 0.35, at[0] + 0.25], z: [at[1] - 0.25, at[1] + 0.3] } },
        )),
  ];
}
export const planks = (room, { seed = 1, color = 0x676878, count = 5 } = {}) => {
  const next = chance(seed);
  return Array.from({ length: count }, (_, i) => {
    const a = (next() - 0.5) * 1;
    const long = size(room.x) * (0.62 + 0.3 * next());
    const z = room.z[0] + size(room.z) * ((i + 0.5) / count);
    const y = room.y[0] + 0.02 + (i % 3) * 0.03;
    const dz = Math.sin(a) * size(room.z) * 0.4;
    return beam(
      [mid(room.x) - long / 2, y, Math.max(room.z[0] + 0.1, Math.min(room.z[1] - 0.1, z - dz))],
      [
        mid(room.x) + long / 2,
        y + 0.02,
        Math.max(room.z[0] + 0.1, Math.min(room.z[1] - 0.1, z + dz)),
      ],
      0.24,
      mix(color, 0x8a8b98, next() * 0.5),
      0.035,
    );
  }).flat();
};
export const plank = (room, color = COLORS.plank) => block(room.x, room.y, room.z, color);
export const woodCross = (room) => {
  const w = 0x363e43;
  const x = mid(room.x);
  return [
    ...block([x - 0.07, x + 0.07], room.y, [-0.1, 0.1], w),
    ...block([x - 0.06, x + 0.06], [room.y[1] - 0.45, room.y[1] - 0.29], room.z, w),
    ...[
      [0.12, 0.42],
      [-0.4, -0.12],
    ].flatMap((z, i) =>
      block([x - 0.07, x + 0.07], [room.y[1] - 0.29, room.y[1] - 0.17 + i * -0.03], z, 0xc6d3d9, {
        top: { x: [x - 0.03, x + 0.03], z: [z[0] + 0.05, z[1] - 0.05] },
      }),
    ),
  ];
};
/** A bar with posts that hang below it or stand on it, as what is left of a railing; along x. */
export function oldRail(
  room,
  { posts = 4, up = false, color = 0x655b4c, snow = true, seed = 1, short = 0 } = {},
) {
  const next = chance(seed);
  const z = mid(room.z);
  const barY = up ? room.y[0] + 0.1 : room.y[1] - (snow ? 0.18 : 0.08);
  const [x0, x1] = room.x;
  return [
    ...block([x0, x1], [barY - 0.07, barY + 0.07], [z - 0.12, z + 0.12], color),
    ...Array.from(
      { length: posts },
      (_, i) =>
        x0 + 0.15 + ((size(room.x) - 0.3) * (i + (posts === 1 ? 0.5 : 0))) / Math.max(1, posts - 1),
    ).flatMap((x) => {
      const end = up ? room.y[1] - next() * (short || size(room.y) * 0.15) : room.y[0];
      return beam(
        [x, barY, z],
        [x + (next() - 0.5) * 0.12, end, z],
        0.13,
        mix(color, 0x968a80, next() * 0.5),
      );
    }),
    ...(snow && !up
      ? beam(
          [x0 + size(room.x) * 0.1, barY + 0.11, z],
          [x0 + size(room.x) * 0.62, barY + 0.11, z],
          0.16,
          SNOW,
          0.09,
        )
      : []),
  ];
}
export const roadSign = (room) => {
  const z = mid(room.z);
  const x = [room.x[0] + 0.12, room.x[1] - 0.12];
  return [
    ...x.flatMap((at) =>
      block([at - 0.1, at + 0.1], [0, room.y[1] - 0.1], [z - 0.1, z + 0.1], 0x77695a),
    ),
    ...block(x, [1, room.y[1] - 0.25], [z - 0.05, z + 0.05], 0x77695a),
    ...[1, -1].flatMap((way) => {
      const f = { axis: 'z', at: z + way * 0.05, way };
      return [
        ...onWall(f, [x[0] + 0.1, -0.35], [1.08, room.y[1] - 0.33], 0.02, 0xa2a4a2),
        ...onWall(f, [-0.35, x[1] - 0.1], [1.08, room.y[1] - 0.33], 0.02, 0x4a7259),
      ];
    }),
    ...block(
      [x[0] + 0.3, x[1] - 0.4],
      [room.y[1] - 0.25, room.y[1]],
      [z - 0.12, z + 0.12],
      0xc6d3d9,
      { top: { z: [z - 0.05, z + 0.05] } },
    ),
  ];
};
export const diamondSign = (room) => {
  const steel = 0x4a6b79;
  const y = room.y[1] - 1;
  const z = 0.02;
  const at = (d, k) => [
    [0, y - 0.95 * k, d],
    [0.95 * k, y, d],
    [0, y + 0.95 * k, d],
    [-0.95 * k, y, d],
  ];
  return [
    ...block([-0.07, 0.07], [room.y[0], room.y[1] - 0.1], [-0.2, -0.06], steel),
    ...between(at(z - 0.05, 1), at(z, 1), { sides: steel }),
    ...between(at(z, 0.85), at(z + 0.02, 0.85), { sides: 0x5b7c89 }),
    ...beam([-0.75, y + 0.35, z], [-0.1, y + 0.98, z], 0.16, SNOW, 0.1),
    ...beam([0.1, y + 0.98, z], [0.75, y + 0.35, z], 0.16, SNOW, 0.1),
  ];
};
export const postSign = (room, face = 0xb98f5c) => [
  ...[room.z[0] + 0.15, room.z[1] - 0.15].flatMap((z) =>
    block([-0.08, 0.02], [0, room.y[1]], [z - 0.13, z + 0.13], 0x3e6576),
  ),
  ...block([0.02, 0.1], [room.y[1] - 1, room.y[1] - 0.05], room.z, face),
];
export const lookoutSign = (room) => {
  const g = 0x8a9b84;
  const [x0, x1] = [room.x[0] + 0.5, room.x[1] - 0.4];
  return [
    ...[x0, x1].flatMap((x) => beam([x, room.y[0], 0], [x, room.y[1] - 1, 0], 0.24, 0x9da184)),
    ...beam(
      [room.x[0] + 0.2, room.y[1] - 1.7, -0.02],
      [room.x[1] - 0.1, room.y[1] - 1.5, -0.02],
      0.2,
      0xb8892f,
      0.3,
    ),
    ...block([room.x[0], room.x[1]], [1.7, 5.4], [-0.32, -0.18], g),
    ...beam([-1.6, room.y[1] - 0.3, -0.1], [2.6, 6.2, -0.2], 0.12, g, 0.9),
  ];
};
export const gatePost = (room) => {
  const c = 0x4f4140;
  return [
    ...[room.z[0] + 0.12, room.z[1] - 0.12].flatMap((z, i) => [
      ...tube([0, room.y[0], z], [0, room.y[1] - (i ? 0.8 : 0), z], 0.06, 0.06, 6, c),
      ...[1, 2.4, 3.6].flatMap((y) =>
        block([-0.09, 0.09], [y - 0.08, y + 0.08], [z - 0.09, z + 0.09], c),
      ),
    ]),
  ];
};
export const wireGate = (room, { posts = 4 } = {}) => {
  const c = 0x6a5554;
  const x = mid(room.x);
  const z = [room.z[0] + 0.05, room.z[1] - 0.05];
  const [lo, hi] = [room.y[0] + 0.1, room.y[1] - (posts > 2 ? 0.7 : 0.05)];
  return [
    ...Array.from({ length: posts }, (_, i) => z[0] + (size(z) * i) / (posts - 1)).flatMap((at) =>
      beam([x, lo, at], [x, posts > 2 ? room.y[1] - 0.2 : hi, at], 0.09, c),
    ),
    ...[0, 0.33, 0.66, 1].flatMap((p) =>
      beam([x, lo + (hi - lo) * p, z[0]], [x, lo + (hi - lo) * p, z[1]], 0.06, c),
    ),
    ...(posts > 2
      ? [0.25, 0.45].flatMap((d) => beam([x, hi + d, z[0]], [x, hi + d, z[1]], 0.03, c))
      : block([x - 0.08, x + 0.12], [-0.35, 0.05], [z[1] - 0.45, z[1] - 0.15], c)),
  ];
};

// What the dam and the railway left lying about.
export const fuelTank = (room) => {
  const rust = 0x4d3a35;
  const top = room.y[1] - 1.25;
  const y = room.y[1] - 0.62;
  const feet = [
    [-0.68, -0.55],
    [0.68, -0.55],
    [0.68, 0.55],
    [-0.68, 0.55],
  ];
  return [
    ...feet.flatMap(([x, z], i) => {
      const [nx, nz] = feet[(i + 1) % 4];
      return [
        ...beam([x, 0, z], [x * 0.75, top + 0.1, z * 0.75], 0.11, rust),
        ...block([x - 0.1, x + 0.1], [0, 0.06], [z - 0.1, z + 0.1], rust),
        ...[0.35, 0.95].flatMap((p) =>
          beam(
            [x * (1 - 0.2 * p), top * p, z * (1 - 0.2 * p)],
            [nx * (1 - 0.2 * p), top * p, nz * (1 - 0.2 * p)],
            0.08,
            rust,
          ),
        ),
        ...beam([x * 0.93, top * 0.35, z * 0.93], [nx * 0.8, top * 0.95, nz * 0.8], 0.05, rust),
      ];
    }),
    ...tube([room.x[0] + 0.02, y, 0], [room.x[1] - 0.02, y, 0], 0.52, 0.52, 8, 0x87918a),
    ...block(
      [room.x[0] + 0.12, room.x[1] - 0.12],
      [room.y[1] - 0.16, room.y[1]],
      [-0.35, 0.35],
      SNOW,
      { top: { x: [room.x[0] + 0.3, room.x[1] - 0.3], z: [-0.15, 0.15] } },
    ),
  ];
};
export const generator = (room) => {
  const g = 0x91a899;
  const half = (x, way) => {
    const loop = [
      [-1.6, 0.4],
      [-1.6, 1.6],
      [-0.9, 3.1],
      [0, 3.5],
      [0.9, 3.1],
      [1.6, 1.6],
      [1.6, 0.4],
    ];
    const at = (d, k) => loop.map(([z, y]) => [d, y * (k < 1 && y > 0.5 ? 0.97 : 1), z * k + 0.45]);
    return [
      ...between(at(x, 1), at(x + way * 1.4, 0.92), { sides: g }),
      ...block(
        [Math.min(x - way * 0.15, x + way * 1.6), Math.max(x - way * 0.15, x + way * 1.6)],
        [-0.5, 0.42],
        [-1.4, 2.3],
        0x8a7768,
      ),
      ...tube([x - way * 0.25, 1.75, 0.45], [x, 1.75, 0.45], 1.05, 1.05, 8, 0x7a4f3a),
    ];
  };
  return [
    ...half(-1.15, -1),
    ...half(1.2, 1),
    ...tube([-1.3, 1.75, 0.45], [1.3, 1.75, 0.45], 0.45, 0.45, 8, 0x5a4a45),
    ...beam([0, 2, 0.6], [0, 0.1, room.z[1] - 0.1], 0.6, 0x7a4f3a, 0.12),
    ...beam([-0.75, 1.9, 0.7], [-0.75, -0.2, room.z[1] - 0.5], 0.3, 0x3f3b3c, 0.1),
    ...[1.6, 2.3].flatMap((x) => beam([x, 2.7, 1.5], [x, -0.1, room.z[1] - 0.6], 0.1, 0x9fb3a6)),
  ];
};
export const boiler = (room) => {
  const r = 0x4c3436;
  const z = [room.z[0] + 0.35, room.z[1] - 0.4];
  const x = [-1.15, 1.15];
  const roof = 3.9;
  const loop = (at) =>
    [
      [x[0], 0.35],
      [x[1], 0.35],
      [x[1], 2.9],
      [0.75, roof],
      [-0.75, roof],
      [x[0], 2.9],
    ].map(([a, y]) => [a, y, at]);
  return [
    ...block([x[0] - 0.12, x[1] + 0.12], [0, 0.35], [z[0] - 0.15, z[1] + 0.15], 0x55313d),
    ...between(loop(z[0]), loop(z[1]), { sides: r }),
    ...[z[0] + 0.1, mid(z), z[1] - 0.1].flatMap((at) =>
      between(
        loop(at - 0.07).map(([a, y, b]) => [a * 1.05, y * 1.02, b]),
        loop(at + 0.07).map(([a, y, b]) => [a * 1.05, y * 1.02, b]),
        { sides: 0x3f2b2c },
      ),
    ),
    ...[
      [0, z[0] + 1.3, 0.7],
      [0.1, z[1] - 2, 0.75],
    ].flatMap(([a, at, w], i) => [
      ...tube([a, roof - 0.2, at], [a, room.y[1] - (i ? 0.7 : 0.1), at], w, w, 8, r),
      ...tube(
        [a, room.y[1] - (i ? 0.95 : 0.3), at],
        [a, room.y[1] - (i ? 0.75 : 0.1), at],
        w * 1.08,
        w * 1.08,
        8,
        0x3f2b2c,
      ),
    ]),
    ...onWall({ axis: 'z', at: z[1], way: 1 }, [-0.7, 0.7], [0.9, 2.4], 0.1, 0x3f2b2c),
    ...onWall({ axis: 'x', at: x[1], way: 1 }, [-1.6, -0.5], [1.9, 2.7], 0.06, 0x9a6f42),
    ...onWall({ axis: 'x', at: x[1], way: 1 }, [0, 0.9], [1.2, 2.6], 0.07, 0x3f2b2c),
  ];
};
export const motor = (room) => {
  const r = 0x523539;
  return [
    ...block(
      [room.x[0] + 0.02, room.x[1] - 0.02],
      [-0.1, 0.25],
      [room.z[0] + 0.05, room.z[1] - 0.4],
      0x3f2b2c,
    ),
    ...block(
      [room.x[0] + 0.15, room.x[1] - 0.12],
      [0.25, 1.35],
      [room.z[0] + 0.2, room.z[1] - 0.6],
      r,
      { top: { z: [room.z[0] + 0.45, room.z[1] - 1] } },
    ),
    ...tube([0.35, 1.75, room.z[0] + 0.6], [0.35, 1.75, room.z[1] - 0.8], 0.58, 0.58, 8, r),
    ...tube([0.35, 1.6, room.z[1] - 0.8], [0.35, 1.6, room.z[1] - 0.05], 0.3, 0.38, 8, 0x3f2b2c),
    ...block([-0.1, 0.8], [2.1, 2.75], [-0.35, 0.75], 0x5d3f42),
    ...block([-0.15, 0.85], [2.75, room.y[1]], [-0.4, 0.8], SNOW, {
      top: { x: [0.1, 0.6], z: [-0.1, 0.5] },
    }),
    ...block([0, 0.75], [2.25, 2.4], [room.z[0] + 0.65, -0.4], SNOW),
  ];
};
export const tipCart = (room) => {
  const o = 0xc4572a;
  const hull = (k, y) => [
    [-1.05 * k, y, room.z[0] + 0.25 + (1 - k) * 1.1],
    [1.1 * k, y, room.z[0] + 0.25 + (1 - k) * 1.1],
    [1.1 * k, y, room.z[1] - 0.15 - (1 - k) * 2.6],
    [-1.05 * k, y, room.z[1] - 0.15 - (1 - k) * 2.6],
  ];
  const up = hull(1, room.y[1] - 0.15);
  const low = hull(0.62, 1.15);
  const c = [0, 2, 0];
  return [
    ...low.flatMap((p, i) => {
      const j = (i + 1) % 4;
      return [
        ...side(o, [p, low[j], up[j], up[i]], c),
        ...side(0x6b3322, [p, low[j], up[j], up[i]], c).map(({ p: t, color }) => ({
          color,
          p: [t[0], t[2], t[1]],
        })),
      ];
    }),
    ...side(o, low, c),
    ...side(0x6b3322, low, [0, -5, 0]),
    ...up.flatMap((p, i) => beam(p, up[(i + 1) % 4], 0.13, 0xd26a38)),
    ...[-0.55, 0.55].flatMap((x) => [
      ...block([x - 0.1, x + 0.1], [0.4, 0.62], [room.z[0] + 0.2, room.z[1] - 0.5], o),
      ...beam([x, 0.6, -1.2], [x, 1.2, -0.9], 0.12, o),
      ...beam([x, 0.6, 0.7], [x, 1.2, 0.2], 0.12, o),
    ]),
    ...[-1.4, 1].flatMap((z) => [
      ...block([-0.65, 0.65], [0.42, 0.58], [z - 0.12, z + 0.12], 0xb08a3a),
      ...[-0.65, 0.65].flatMap((x) => [
        ...tube([x - 0.06, 0.16, z], [x + 0.06, 0.16, z], 0.24, 0.24, 8, 0x3a2c33),
        ...beam([x, 0.2, z], [x, 0.5, z], 0.1, 0x3a2c33),
      ]),
    ]),
  ];
};
export const pipes = (room) => {
  const c = 0x86655a;
  const P = (a, b, r = 0.95) => {
    const way = [0.88, 0.94].map((p) => along(a, b, p));
    return [
      ...tube(a, b, r, r, 8, c, { face: 0x38302f }),
      ...tube(way[0], way[1], r * 1.12, r * 1.12, 8, 0x76564c),
      ...tube(along(a, b, 0.05), along(a, b, 0.1), r * 1.12, r * 1.12, 8, 0x76564c),
    ];
  };
  return [
    ...P([-7.3, -0.95, -1.4], [2.8, -0.9, -1.4]),
    ...P([-7, 1, 0.3], [3, 0.85, -0.1]),
    ...P([-6.9, -0.05, 2.1], [3.2, -0.15, 2]),
    ...P([4, -0.35, -3.75], [4.9, -0.45, 6.25]),
  ];
};
export const pipeBridge = (room) => {
  const c = 0x5f4240;
  const x = 0.55;
  const y = 1;
  const z = [room.z[0] + 1.2, room.z[1] - 1.1];
  return [
    ...tube([x, y - 0.4, z[0]], [x, y + 1.4, z[1]], 0.62, 0.62, 8, c),
    ...tube([x, y - 0.4, z[0]], [x, y - 2.3, room.z[0] + 0.5], 0.66, 0.66, 8, c),
    ...tube([x, y + 1.4, z[1]], [x, y - 0.1, room.z[1] - 0.5], 0.66, 0.66, 8, c),
    ...[0.12, 0.5, 0.88].flatMap((p) => {
      const m = along([x, y - 0.4, z[0]], [x, y + 1.4, z[1]], p);
      return tube([m[0], m[1], m[2] - 0.12], [m[0], m[1], m[2] + 0.12], 0.72, 0.72, 8, 0x523836);
    }),
    ...[0, 1.1].flatMap((px) => [
      ...beam([px, y - 1.3, z[0] + 1], [px, y + 0.45, z[1] - 2], 0.14, c),
      ...beam([px, y - 2.2, z[0] + 1], [px, y - 0.3, z[1] - 2], 0.14, c),
      ...lattice(
        [
          [px, y - 2.2, z[0] + 1],
          [px, y - 0.3, z[1] - 2],
        ],
        [
          [px, y - 1.3, z[0] + 1],
          [px, y + 0.45, z[1] - 2],
        ],
        7,
        0.1,
        c,
      ),
    ]),
    ...[-9.6, -7.7].flatMap((at) => [
      ...[0, 1.1].flatMap((px) => beam([px, room.y[0], at], [px, y + 1, at], 0.2, c)),
      ...lattice(
        [
          [0, room.y[0], at],
          [0, y + 1, at],
        ],
        [
          [1.1, room.y[0], at],
          [1.1, y + 1, at],
        ],
        4,
        0.1,
        c,
      ),
    ]),
    ...lattice(
      [
        [1.1, 2.6, -8.8],
        [1.1, -2.4, -3.5],
      ],
      [
        [1.1, 1.9, -9.6],
        [1.1, -3.2, -4.4],
      ],
      5,
      0.1,
      c,
    ),
  ];
};
export const hopper = () => {
  const g = 0x7d9484;
  const beams = [
    [
      [0.5, -1, 5.7],
      [6.1, -0.8, 1.9],
    ],
    [
      [-0.2, -0.5, 6.3],
      [4.1, -1.1, 1.3],
    ],
    [
      [0.3, 0, 5.7],
      [3.7, -0.8, -0.1],
    ],
    [
      [-5.4, -1.1, 4.4],
      [-3.9, -1, -2.2],
    ],
    [
      [-4.6, -0.8, 2],
      [-1.7, -1.1, -4],
    ],
  ];
  return [
    ...tube([-1.1, -0.9, 4.2], [-0.4, -0.1, 0.8], 0.65, 0.95, 8, g),
    ...tube([-0.4, -0.1, 0.8], [0.2, 0.7, -1.6], 0.95, 1.85, 8, g),
    ...tube([0.2, 0.7, -1.6], [0.7, 1.4, -4.2], 1.85, 1.75, 8, mix(g, 0xffffff, 0.08)),
    ...tube([0.7, 1.4, -4.2], [1.05, 1.8, -5.9], 1.75, 0.75, 8, g),
    ...tube([0.18, 0.68, -1.5], [0.26, 0.78, -1.85], 1.97, 1.97, 8, 0x68806f),
    ...beams.flatMap(([a, b], n) => beam(a, b, 0.75, n % 2 ? 0x7b5a49 : 0x8c7063, 0.3)),
  ];
};
export const hook = (room) => {
  const r = 0x523634;
  const y = room.y[1];
  return [
    ...tube([-0.12, y - 0.42, 0], [0.12, y - 0.42, 0], 0.36, 0.36, 8, r),
    ...block([-0.17, 0.17], [y - 0.7, y - 0.1], [-0.12, 0.12], 0x3f2b2c),
    ...block([-0.09, 0.09], [y - 1.05, y - 0.65], [-0.09, 0.09], r),
    ...beam([0, y - 1.05, 0], [0, y - 1.35, -0.12], 0.12, r),
    ...beam([0, y - 1.35, -0.12], [0, y - 1.42, 0.12], 0.12, r),
    ...beam([0, y - 1.42, 0.12], [0, y - 1.18, 0.26], 0.1, r),
  ];
};
export const controlBox = (room) => [
  ...block(room.x, room.y, room.z, 0x2f5a4c),
  ...onWall(
    { axis: 'x', at: room.x[1], way: 1 },
    [room.z[0] + 0.05, room.z[1] - 0.05],
    [0, room.y[1] - 0.06],
    0.02,
    0x3a6a5a,
  ),
  ...[-0.2, 0, 0.2].flatMap((z) =>
    onWall(
      { axis: 'x', at: room.x[1], way: 1 },
      [z - 0.06, z + 0.06],
      [-0.25, -0.12],
      0.04,
      COLORS.dark,
    ),
  ),
  ...onWall({ axis: 'x', at: room.x[1], way: 1 }, [-0.25, 0.25], [0.15, 0.35], 0.03, 0x86908b),
];
export const beacon = (room) => [
  ...tube([0, 0, -0.8], [0, 0.18, -0.8], 0.19, 0.19, 8, 0x4a5557),
  ...tube([0, 0.18, -0.8], [0, 0.5, -0.8], 0.15, 0.14, 8, 0x5d7a7c),
  ...tube([0, 0.5, -0.8], [0, room.y[1], -0.8], 0.14, 0.05, 8, 0x5d7a7c),
  ...tube([0, 0.06, -0.65], [0, -0.04, room.z[1]], 0.05, 0.05, 6, 0x4a5557),
];
export const hatch = (room) => {
  const c = 0x5a5452;
  const x = [room.x[0] + 0.08, room.x[1] - 0.08];
  const z = [room.z[0] + 0.08, room.z[1] - 0.08];
  const top = room.y[1];
  return [
    ...block(x, [0, top - 0.45], z, c),
    ...block(room.x, [top - 0.5, top - 0.35], room.z, 0x4a4544),
    ...tube([0, top - 0.35, 0], [0, top - 0.12, 0], 0.85, 0.75, 8, 0x46413f),
    ...tube([0, top - 0.12, 0], [0, top - 0.02, 0], 0.3, 0.3, 8, 0x6b6462),
    ...beam([-0.5, top - 0.06, 0], [0.5, top - 0.06, 0], 0.07, 0x6b6462),
    ...beam([0, top - 0.06, -0.5], [0, top - 0.06, 0.5], 0.07, 0x6b6462),
  ];
};
/** What is left of a snow shelter: cloth over a few sticks. */
export const shelter = (room) => {
  const cloth = 0x3f7384;
  const next = chance(5);
  const sheet = (x, z, y) => {
    const loop = (up) =>
      [
        [x[0], z[0]],
        [x[1], z[0] + 0.1],
        [x[1] - 0.15, z[1]],
        [x[0] + 0.1, z[1] - 0.1],
      ].map(([a, b], i) => [a, y + (i % 2) * 0.08 + up, b]);
    return between(loop(0), loop(0.03), { sides: mix(cloth, 0x5c93a5, next() * 0.6) });
  };
  return [
    ...sheet([-1.4, 0.9], [-2.3, -1.5], 0.25),
    ...sheet([-1.5, 1.2], [-1.2, -0.45], 0.12),
    ...sheet([-0.7, 1.3], [-0.3, 0.3], 0.1),
    ...Array.from({ length: 6 }, (_, i) =>
      beam(
        [-1.4 + i * 0.45, 0.06, -2.3 + (i % 3) * 0.6],
        [-0.8 + i * 0.35, 0.5 - (i % 2) * 0.25, -1.4 + (i % 3) * 0.55],
        0.05,
        0x55505a,
      ),
    ).flat(),
  ];
};
/** A roof that lies on the ground, with rafters at its broken end. */
export const fallenRoof = (room) => {
  const w = 0x35474d;
  const ridge = room.y[1] - 0.55;
  const Z = [room.z[0] + 0.1, 0.9];
  return [
    ...[1, -1].flatMap((s) => {
      const x = s * (room.x[1] - 0.3);
      const loop = (up, far) => [
        [0, ridge + up, Z[0]],
        [0, ridge + up, far],
        [x, -0.3 + up, far + (s < 0 ? -1.4 : 0)],
        [x, -0.3 + up, Z[0]],
      ];
      return [
        ...between(loop(0, Z[1]), loop(0.12, Z[1]), { sides: w }),
        ...between(loop(0.12, Z[1] - 0.1), loop(0.45, Z[1] - 0.25), { sides: SNOW }),
      ];
    }),
    ...[1.3, 2.3, 3.2].flatMap((z) => [
      ...[1, -1].flatMap((s) =>
        beam([s * (room.x[1] - 0.4), -0.35, z], [s * 0.1, ridge - 0.2 * z * 0.6, z], 0.15, w),
      ),
      ...beam([-1.8, 1.3, z], [1.8, 1.3, z], 0.13, w),
    ]),
    ...beam([0, ridge - 0.1, 0.5], [0, ridge - 0.7, 3.3], 0.18, w),
    ...tube([0.7, ridge - 0.9, -1.5], [0.7, room.y[1] - 0.1, -1.5], 0.1, 0.1, 6, 0x6b5a4a),
    ...tube([0.7, room.y[1] - 0.14, -1.5], [0.7, room.y[1], -1.5], 0.25, 0.12, 6, 0x6b5a4a),
    ...beam([-2.6, -0.4, 2.4], [2, 0, 3.2], 0.2, SNOW, 0.12),
  ];
};
/** The screw of a ship lying on the snow: a hub with four twisted blades. */
export function propeller(room, { color = 0x6f5453 } = {}) {
  const c = [mid(room.x), mid(room.z)];
  const reach = Math.min(size(room.x), size(room.z)) * 0.52;
  const [low, high] = room.y;
  const deep = high - low;
  const at = (angle, far, y) => [c[0] + Math.cos(angle) * far, y, c[1] + Math.sin(angle) * far];
  return [
    ...tube(
      [c[0], low + deep * 0.15, c[1]],
      [c[0], high, c[1]],
      reach * 0.24,
      reach * 0.17,
      8,
      color,
    ),
    ...Array.from({ length: 4 }, (_, i) => {
      const a = (i + 0.5) * (Math.PI / 2);
      const ring = (y0, y1, thick) =>
        [
          [
            at(a - 0.55, reach * 0.17, y0),
            at(a - 0.42, reach * 0.72, y0),
            at(a, reach, (y0 + y1) / 2),
          ],
          [at(a + 0.42, reach * 0.8, y1), at(a + 0.55, reach * 0.17, y1)],
        ]
          .flat()
          .map(([x, y, z]) => [x, y + thick, z]);
      const [y0, y1] = [low + deep * 0.08, low + deep * 0.72];
      return between(ring(y0, y1, 0), ring(y0, y1, 0.13), {
        sides: mix(color, 0, 0.12),
        lid: i % 2 ? color : mix(color, 0xffffff, 0.06),
        bottom: color,
      });
    }).flat(),
  ];
}
/** The backbone of a whale along z, with a pair of short bones and a spine at each joint. With `ribs`, a pair of long bones bends up from each. */
export function whaleBones(room, { ribs = false, color = 0x9a9466 } = {}) {
  const long = size(room.z);
  const m = mid(room.x);
  const half = size(room.x) / 2;
  const tall = size(room.y);
  const joints = ribs ? 11 : 15;
  /** The backbone sags in the middle. */
  const at = (f) => [
    m,
    room.y[0] + tall * (ribs ? 0.12 : 0.22) + (f - 0.4) ** 2 * tall * (ribs ? 0.3 : 1.5),
    room.z[0] + 0.1 + f * (long - 0.2),
  ];
  const thick = ribs ? 0.24 : 0.3;
  const spine = Array.from({ length: 6 }, (_, i) =>
    tube(at(i / 6), at((i + 1) / 6), thick * (1 - i * 0.07), thick * (0.93 - i * 0.07), 5, color),
  ).flat();
  return [
    ...spine,
    ...Array.from({ length: joints }, (_, i) => {
      const f = (i + 0.5) / joints;
      const p = at(f);
      const shade = i % 2 ? color : mix(color, 0, 0.12);
      const short = (ribs ? 0.55 : half * 0.95) * (1 - f * 0.35);
      return [
        ...beam(p, [p[0], p[1] + (ribs ? 0.45 : 0.5) * (1 - f * 0.5), p[2] + 0.12], 0.15, shade),
        ...[-1, 1].flatMap((s) => {
          if (!ribs) return beam(p, [p[0] + s * short, p[1] - 0.12, p[2] + 0.1], 0.17, shade);
          const grown = 0.72 + 0.28 * Math.sin(f * Math.PI);
          const elbow = [m + s * half * 0.72 * grown, p[1] + tall * 0.24, p[2] + 0.15];
          const tip = [m + s * half * 0.97 * grown, p[1] + tall * 0.8 * grown, p[2] + 0.3];
          return [...beam(p, elbow, 0.13, shade), ...beam(elbow, tip, 0.1, shade)];
        }),
      ];
    }).flat(),
  ];
}
