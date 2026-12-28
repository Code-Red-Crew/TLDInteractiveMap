import {
  along,
  beam,
  between,
  block,
  chance,
  COLORS,
  mid,
  mix,
  ring,
  size,
  steps,
  tip,
  tube,
} from './kit.mjs';

// What stands in rooms. Each maker gets the room that its thing takes, with the back at -z, and `c`: its colours, the main one first.
// `levels` are the heights that something can lie on, from below: shelves and tops keep them, so that what lies there does not float.

const T = 0.03;
const light = (c, by = 0.12) => mix(c, 0xffffff, by);
const dark = (c, by = 0.2) => mix(c, 0, by);
const inset = ([a, b], by) => [a + by, b - by];
const at = (span, part) => span[0] + size(span) * part;
/** The side that is short: where a door or a picture is thin. */
const thinSide = (r) => (size(r.x) <= size(r.z) ? 'x' : 'z');
/** A block given along the width and the depth of something thin, whichever way it stands. */
const flat = (r, u, y, d, color) =>
  thinSide(r) === 'x' ? block(d, y, u, color) : block(u, y, d, color);
const sides = (r) => (thinSide(r) === 'x' ? [r.z, r.x] : [r.x, r.z]);

/** An open box; `handle` gives a colour to a grip on both ends, `front` a plate that is larger than the box. */
export function tray(r, c, { thick, handle, front } = {}) {
  const t = thick ?? Math.min(0.03, size(r.x) * 0.08, size(r.z) * 0.08);
  const [main, inner = dark(main)] = c;
  return [
    ...block(
      inset(r.x, t),
      [r.y[0] + 0.005, r.y[0] + Math.min(0.03, size(r.y) * 0.15)],
      inset(r.z, t),
      dark(main, 0.3),
    ),
    ...[
      [r.x[0], r.x[0] + t],
      [r.x[1] - t, r.x[1]],
    ].flatMap((x) => block(x, r.y, r.z, main)),
    ...block(inset(r.x, t), r.y, [r.z[0], r.z[0] + t], main),
    ...block(inset(r.x, t), r.y, [r.z[1] - t, r.z[1]], main),
    ...(handle === undefined
      ? []
      : [
          [r.x[0] - 0.02, r.x[0]],
          [r.x[1], r.x[1] + 0.02],
        ].flatMap((x) =>
          block(x, [at(r.y, 0.55), at(r.y, 0.68)], [mid(r.z) - 0.07, mid(r.z) + 0.07], handle),
        )),
    ...(front
      ? block(
          [mid(r.x) - 0.06, mid(r.x) + 0.06],
          [at(r.y, 0.5), at(r.y, 0.5) + 0.02],
          [r.z[1], r.z[1] + 0.02],
          inner,
        )
      : []),
  ];
}
export const slab = (r, c) => [
  ...block(r.x, [r.y[0], at(r.y, 0.55)], r.z, c[0]),
  ...block(
    inset(r.x, size(r.x) * 0.05),
    [at(r.y, 0.55), r.y[1]],
    inset(r.z, size(r.z) * 0.05),
    light(c[0]),
  ),
];
/** A board with a frame around it, on a wall. */
export const panel = (r, c, { frame } = {}) => {
  const [u, d] = sides(r);
  const t = Math.min(0.05, size(u) * 0.08);
  if (frame === undefined) return flat(r, u, r.y, d, c[0]);
  return [
    ...flat(r, inset(u, t), inset(r.y, t), inset(d, size(d) * 0.2), c[0]),
    ...[
      [u[0], u[0] + t],
      [u[1] - t, u[1]],
    ].flatMap((v) => flat(r, v, r.y, d, frame)),
    ...[
      [r.y[0], r.y[0] + t],
      [r.y[1] - t, r.y[1]],
    ].flatMap((v) => flat(r, inset(u, t), v, d, frame)),
  ];
};
/** A door leaf with its handle and a raised field. */
export const leaf = (r, c, { handle = true } = {}) => {
  const [u, d] = sides(r);
  const body = size(d) > 0.05 ? inset(d, size(d) * 0.25) : d;
  const t = Math.min(0.1, size(u) * 0.18);
  return [
    ...flat(r, u, r.y, body, c[0]),
    ...(size(r.y) > 0.5
      ? [
          [body[0] - 0.01, body[0]],
          [body[1], body[1] + 0.01],
        ].flatMap((v) => flat(r, inset(u, t), inset(r.y, t), v, light(c[0], 0.08)))
      : []),
    ...(handle
      ? flat(
          r,
          [at(u, 0.82), at(u, 0.82) + Math.min(0.04, size(u) * 0.1)],
          [mid(r.y) - 0.05, mid(r.y) + 0.05],
          [body[0] - 0.025, body[1] + 0.025],
          c[1] ?? COLORS.dark,
        )
      : []),
  ];
};
/** The frame of a window or a door, open inside. `bars` are parts of its height. */
export const frame = (r, c, { bars = [], thick = 0.06, sill = false, open = false } = {}) => {
  const [u, d] = sides(r);
  const t = Math.min(thick, size(u) * 0.2);
  return [
    ...[
      [u[0], u[0] + t],
      [u[1] - t, u[1]],
    ].flatMap((v) => flat(r, v, r.y, d, c[0])),
    ...flat(r, inset(u, t), [r.y[1] - t, r.y[1]], d, c[0]),
    ...(open ? [] : flat(r, sill ? u : inset(u, t), [r.y[0], r.y[0] + t], d, c[0])),
    ...bars.flatMap((part) =>
      flat(
        r,
        inset(u, t),
        [at(r.y, part) - t / 3, at(r.y, part) + t / 3],
        inset(d, size(d) * 0.3),
        c[0],
      ),
    ),
  ];
};
/** Boards between posts or between side walls. */
export function shelf(r, c, levels, { posts = false, back = false, bottomTo = 0 } = {}) {
  const [main, second = dark(main, 0.1)] = c;
  const p = posts ? 0.05 : 0.035;
  const boards = levels.filter((y) => y > r.y[0] + 0.02);
  return [
    ...boards.flatMap((y) => block(inset(r.x, posts ? 0 : p), [y - T, y], r.z, light(main, 0.06))),
    ...(posts
      ? [r.x[0], r.x[1] - p].flatMap((x) =>
          [r.z[0], r.z[1] - p].flatMap((z) => block([x, x + p], r.y, [z, z + p], second)),
        )
      : [
          [r.x[0], r.x[0] + p],
          [r.x[1] - p, r.x[1]],
        ].flatMap((x) => block(x, r.y, r.z, second))),
    ...(back
      ? block(
          inset(r.x, p),
          [r.y[0] + bottomTo, r.y[1]],
          [r.z[0], r.z[0] + 0.015],
          dark(main, 0.15),
        )
      : []),
  ];
}
/** A cupboard with an open front. */
export function cabinet(r, c, levels, { top = true, foot = 0.06, over = 0.02, slots } = {}) {
  const [main, second = dark(main, 0.12)] = c;
  const p = 0.03;
  const x = inset(r.x, over);
  const z = [r.z[0], r.z[1] - over];
  const base = Math.min(foot, size(r.y) * 0.1);
  const inside = levels.filter((y) => y > r.y[0] + 0.05 && y < r.y[1] - 0.08);
  return [
    ...[
      [x[0], x[0] + p],
      [x[1] - p, x[1]],
    ].flatMap((v) => block(v, r.y, z, main)),
    ...block(inset(x, p), r.y, [z[0], z[0] + 0.02], dark(main, 0.25)),
    ...block(inset(x, p), [r.y[0], r.y[0] + base], [z[0] + 0.02, z[1] - 0.02], dark(main, 0.3)),
    ...block(inset(x, p), [r.y[0] + base, r.y[0] + base + 0.02], [z[0] + 0.02, z[1]], main),
    ...inside.flatMap((y) => block(inset(x, p), [y - 0.02, y], [z[0] + 0.02, z[1] - 0.03], second)),
    ...(slots
      ? Array.from({ length: slots - 1 }, (_, i) => at(r.x, (i + 1) / slots)).flatMap((v) =>
          block([v - p / 2, v + p / 2], [r.y[0] + base, r.y[1] - 0.03], [z[0] + 0.02, z[1]], main),
        )
      : []),
    ...(top ? block(r.x, [r.y[1] - 0.035, r.y[1]], r.z, light(main, 0.1)) : []),
  ];
}
/** A table. Lower levels are shelves between its legs; `apron` closes the edge below the top. */
export function table(r, c, levels, { leg = 0.07, apron = 0.09, thick = 0.045, more = 0 } = {}) {
  const [main, second = dark(main, 0.15)] = c;
  const top = levels.at(-1) ?? r.y[1];
  const x = inset(r.x, Math.min(0.06, size(r.x) * 0.05));
  const z = inset(r.z, Math.min(0.06, size(r.z) * 0.06));
  const legs = Array.from(
    { length: 2 + more },
    (_, i) => x[0] + ((size(x) - leg) * i) / (1 + more),
  );
  return [
    ...block(r.x, [top - thick, top], r.z, light(main, 0.06)),
    ...legs.flatMap((lx) =>
      [z[0], z[1] - leg].flatMap((lz) =>
        block([lx, lx + leg], [r.y[0], top - thick], [lz, lz + leg], second),
      ),
    ),
    ...(apron
      ? [
          ...z.flatMap((lz, i) =>
            block(
              inset(x, leg),
              [top - thick - apron, top - thick],
              i ? [lz - 0.025, lz] : [lz, lz + 0.025],
              second,
            ),
          ),
          ...x.flatMap((lx, i) =>
            block(
              i ? [lx - 0.025, lx] : [lx, lx + 0.025],
              [top - thick - apron, top - thick],
              inset(z, leg),
              second,
            ),
          ),
        ]
      : []),
    ...levels
      .slice(0, -1)
      .filter((y) => y > r.y[0] + 0.06 && y < top - 0.15)
      .flatMap((y) => block(x, [y - 0.03, y], z, main)),
  ];
}
/** A desk: a pedestal with room for drawers at one end or a closed body, under a top. */
export const desk = (r, c, levels) => {
  const top = levels.at(-1) ?? r.y[1];
  const x = inset(r.x, 0.05);
  const z = [r.z[0] + 0.04, r.z[1] - 0.05];
  return [
    ...block(r.x, [top - 0.04, top], r.z, light(c[0])),
    ...block(x, [r.y[0] + 0.12, top - 0.04], [z[0], z[0] + 0.03], c[0]),
    ...[
      [x[0], x[0] + 0.03],
      [at(x, 0.36), at(x, 0.36) + 0.03],
      [at(x, 0.64), at(x, 0.64) + 0.03],
      [x[1] - 0.03, x[1]],
    ].flatMap((v) => block(v, [r.y[0] + 0.12, top - 0.04], z, c[0])),
    ...x.flatMap((lx, i) =>
      z.flatMap((lz, j) =>
        block(
          i ? [lx - 0.04, lx] : [lx, lx + 0.04],
          [r.y[0], r.y[0] + 0.13],
          j ? [lz - 0.04, lz] : [lz, lz + 0.04],
          c[1] ?? dark(c[0]),
        ),
      ),
    ),
    ...[
      [x[0], at(x, 0.36)],
      [at(x, 0.64), x[1]],
    ].flatMap((v) => block(inset(v, 0.03), [r.y[0] + 0.12, r.y[0] + 0.15], z, dark(c[0], 0.2))),
  ];
};

/** A chair of wood, or of metal with a cushion. */
export function chair(r, c, levels, { cushion, arms = false, slats = 3 } = {}) {
  const [main, second = dark(main, 0.12)] = c;
  const seat = Math.min(0.62, Math.max(0.36, levels[0] ?? size(r.y) * 0.4 + r.y[0]));
  const p = 0.05;
  const x = inset(r.x, size(r.x) * 0.06);
  const z = [r.z[0] + size(r.z) * 0.12, r.z[1] - 0.01];
  const lean = [r.z[0] + 0.01, z[0] + p];
  return [
    ...block(x, [seat - 0.045, seat], z, cushion ?? light(main)),
    ...(cushion === undefined
      ? []
      : block(inset(x, 0.02), [seat, seat + 0.025], inset(z, 0.02), light(cushion, 0.08))),
    ...x.flatMap((v, i) => {
      const lx = i ? [v - p, v] : [v, v + p];
      return [
        ...block(lx, [r.y[0], seat - 0.045], [z[1] - p, z[1]], second),
        ...between(
          [
            [lx[0], r.y[0], z[0]],
            [lx[1], r.y[0], z[0]],
            [lx[1], r.y[0], z[0] + p],
            [lx[0], r.y[0], z[0] + p],
          ],
          [
            [lx[0], r.y[1], lean[0]],
            [lx[1], r.y[1], lean[0]],
            [lx[1], r.y[1], lean[0] + p * 0.7],
            [lx[0], r.y[1], lean[0] + p * 0.7],
          ],
          { sides: second },
        ),
        ...(arms
          ? [
              ...block(lx, [seat + 0.2, seat + 0.24], [z[0], z[1] - 0.06], second),
              ...block(lx, [seat, seat + 0.2], [z[1] - 0.12, z[1] - 0.06], second),
            ]
          : []),
      ];
    }),
    ...(cushion === undefined
      ? Array.from(
          { length: slats },
          (_, i) => seat + (r.y[1] - seat) * (0.4 + (0.5 * i) / Math.max(1, slats - 1)),
        ).flatMap((y) =>
          beam([x[0] + p, y, lean[0] + 0.045], [x[1] - p, y, lean[0] + 0.045], 0.02, main, 0.07),
        )
      : beam(
          [mid(x), seat + (r.y[1] - seat) * 0.68, lean[0] + 0.05],
          [mid(x), seat + (r.y[1] - seat) * 0.96, lean[0] + 0.03],
          size(x) * 0.82,
          cushion,
          0.04,
        )),
    ...[0.35, 0.6].flatMap((part) =>
      x.flatMap((v, i) =>
        block(
          i ? [v - p * 0.75, v - p * 0.25] : [v + p * 0.25, v + p * 0.75],
          [seat * part, seat * part + 0.03],
          inset(z, p),
          second,
        ),
      ),
    ),
  ];
}
/** An office chair on five feet. */
export const swivel = (r, c, levels, { cushion, arms = false }) => {
  const seat = Math.min(0.62, Math.max(0.4, levels[0] ?? 0.5));
  const [cx, cz] = [mid(r.x), mid(r.z)];
  const w = size(r.x) * 0.4;
  const metal = c[0];
  return [
    ...Array.from({ length: 5 }, (_, i) => (i / 5) * 2 * Math.PI).flatMap((a) => [
      ...beam(
        [cx, r.y[0] + 0.14, cz],
        [cx + Math.cos(a) * w * 0.95, r.y[0] + 0.08, cz + Math.sin(a) * w * 0.95],
        0.045,
        metal,
      ),
      ...block(
        [cx + Math.cos(a) * w * 0.95 - 0.025, cx + Math.cos(a) * w * 0.95 + 0.025],
        [r.y[0], r.y[0] + 0.07],
        [cz + Math.sin(a) * w * 0.95 - 0.025, cz + Math.sin(a) * w * 0.95 + 0.025],
        0x33363a,
      ),
    ]),
    ...tube([cx, r.y[0] + 0.1, cz], [cx, seat - 0.06, cz], 0.03, 0.03, 6, metal),
    ...block([cx - w, cx + w], [seat - 0.07, seat], [cz - w * 0.9, cz + w * 0.95], cushion),
    ...[-0.7, 0.7].flatMap((s) =>
      beam(
        [cx + s * w, seat - 0.05, cz - w * 0.8],
        [cx + s * w, r.y[1] - 0.05, r.z[0] + 0.03],
        0.035,
        metal,
      ),
    ),
    ...beam(
      [cx, seat + (r.y[1] - seat) * 0.5, r.z[0] + 0.08],
      [cx, r.y[1], r.z[0] + 0.03],
      w * 1.8,
      cushion,
      0.05,
    ),
    ...(arms
      ? [-1, 1].flatMap((s) => [
          ...block(
            [cx + s * w - 0.025, cx + s * w + 0.025],
            [seat + 0.18, seat + 0.22],
            [cz - w * 0.8, cz + w * 0.5],
            metal,
          ),
          ...block(
            [cx + s * w - 0.02, cx + s * w + 0.02],
            [seat - 0.04, seat + 0.18],
            [cz + w * 0.3, cz + w * 0.42],
            metal,
          ),
        ])
      : []),
  ];
};
export const armchair = (r, c) => {
  const [main] = c;
  const foot = 0.1;
  const seat = r.y[0] + size(r.y) * 0.36;
  const a = size(r.x) * 0.2;
  return [
    ...r.x.flatMap((x, i) =>
      r.z.flatMap((z, j) =>
        block(
          i ? [x - 0.1, x - 0.03] : [x + 0.03, x + 0.1],
          [r.y[0], r.y[0] + foot],
          j ? [z - 0.1, z - 0.03] : [z + 0.03, z + 0.1],
          COLORS.woodDark,
        ),
      ),
    ),
    ...block(inset(r.x, 0.02), [r.y[0] + foot, seat - 0.12], inset(r.z, 0.02), dark(main, 0.12)),
    ...block([r.x[0] + a, r.x[1] - a], [seat - 0.12, seat], [r.z[0] + 0.2, r.z[1]], light(main)),
    ...[
      [r.x[0], r.x[0] + a],
      [r.x[1] - a, r.x[1]],
    ].flatMap((x) =>
      block(x, [r.y[0] + foot, r.y[0] + size(r.y) * 0.54], [r.z[0] + 0.08, r.z[1] - 0.02], main),
    ),
    ...block(
      [r.x[0] + a * 0.35, r.x[1] - a * 0.35],
      [r.y[0] + foot, r.y[1]],
      [r.z[0], r.z[0] + 0.24],
      main,
      { top: { z: [r.z[0], r.z[0] + 0.15] } },
    ),
  ];
};
export const stool = (r, c, { round = false } = {}) => {
  const [main, second = dark(main)] = c;
  const n = r.y[1];
  const cx = mid(r.x);
  const cz = mid(r.z);
  const w = Math.min(size(r.x), size(r.z)) / 2;
  const top = round
    ? tube([cx, n - 0.04, cz], [cx, n, cz], w * 0.88, w * 0.88, 8, light(main))
    : block(r.x, [n - 0.04, n], r.z, light(main));
  const legs = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  return [
    ...top,
    ...legs.flatMap(([a, b], i) => {
      const [p, q] = legs[(i + 1) % 4];
      return [
        ...beam(
          [cx + a * size(r.x) * 0.43, r.y[0], cz + b * size(r.z) * 0.43],
          [cx + a * w * 0.6, n - 0.04, cz + b * w * 0.6],
          0.045,
          second,
        ),
        ...beam(
          [cx + a * w * 0.78, r.y[0] + size(r.y) * 0.35, cz + b * w * 0.78],
          [cx + p * w * 0.78, r.y[0] + size(r.y) * 0.35, cz + q * w * 0.78],
          0.028,
          second,
        ),
      ];
    }),
  ];
};
/** A bench without a back. */
export const plankBench = (r, c) => {
  const n = r.y[1];
  return [
    ...block(r.x, [n - 0.05, n], r.z, light(c[0])),
    ...[0.14, 0.86].flatMap((part) =>
      block(
        [at(r.x, part) - 0.03, at(r.x, part) + 0.03],
        [r.y[0], n - 0.05],
        inset(r.z, 0.03),
        c[1] ?? dark(c[0]),
      ),
    ),
    ...block(
      [at(r.x, 0.16), at(r.x, 0.84)],
      [r.y[0] + size(r.y) * 0.35, r.y[0] + size(r.y) * 0.5],
      [mid(r.z) - 0.02, mid(r.z) + 0.02],
      dark(c[0]),
    ),
  ];
};
/** A shelf board on brackets; the wall is at -z. */
export const wallBoard = (r, c, { legs = false } = {}) => [
  ...block(r.x, [r.y[1] - 0.035, r.y[1]], r.z, light(c[0], 0.06)),
  ...[0.12, 0.5, 0.88]
    .filter((_, i) => i !== 1 || size(r.x) > 1.4)
    .flatMap((part) =>
      legs
        ? block(
            [at(r.x, part) - 0.03, at(r.x, part) + 0.03],
            [r.y[0], r.y[1] - 0.035],
            inset(r.z, 0.02),
            c[1] ?? dark(c[0]),
          )
        : [
            ...block(
              [at(r.x, part) - 0.02, at(r.x, part) + 0.02],
              [r.y[0], r.y[1] - 0.035],
              [r.z[0], r.z[0] + 0.03],
              c[1] ?? dark(c[0]),
            ),
            ...beam(
              [at(r.x, part), r.y[0] + 0.02, r.z[0] + 0.02],
              [at(r.x, part), r.y[1] - 0.04, r.z[1] - 0.05],
              0.03,
              c[1] ?? dark(c[0]),
            ),
          ],
    ),
];

// Beds lie along z with the head at -z.
const pillowAt = (r, z, y, color = 0xc3cdd3) =>
  block(inset(r.x, size(r.x) * 0.16), [y, y + 0.11], z, color, {
    top: { x: inset(r.x, size(r.x) * 0.22), z: inset(z, 0.05) },
  });
export const mattress = (r, c, { blanket, pillow = true } = {}) => {
  const h = Math.min(size(r.y), 0.32);
  const y = r.y[1] - (pillow ? 0.08 : 0);
  return [
    ...block(r.x, [r.y[0], Math.max(r.y[0] + 0.03, y)], r.z, c[0], {
      top: { x: inset(r.x, 0.02), z: inset(r.z, 0.02) },
    }),
    ...(blanket === undefined
      ? []
      : block(
          [r.x[0] - 0.01, r.x[1] + 0.01],
          [y - h * 0.5, y + 0.03],
          [at(r.z, 0.3), r.z[1] + 0.01],
          blanket,
        )),
    ...(pillow ? pillowAt(r, [r.z[0] + 0.05, r.z[0] + 0.38], y) : []),
  ];
};
export const bed = (r, c, { blanket = c[0], post = COLORS.plank } = {}) => {
  const top = Math.min(r.y[1] - 0.1, r.y[0] + 0.55);
  return [
    ...r.x.flatMap((x, i) =>
      r.z.flatMap((z, j) =>
        block(
          i ? [x - 0.07, x] : [x, x + 0.07],
          [r.y[0], top - 0.1],
          j ? [z - 0.07, z] : [z, z + 0.07],
          post,
        ),
      ),
    ),
    ...block(r.x, [top - 0.24, top - 0.14], r.z, post),
    ...mattress(
      { x: inset(r.x, 0.04), y: [top - 0.14, top + 0.1], z: inset(r.z, 0.04) },
      [0xbfc6c4],
      { blanket },
    ),
  ];
};
export const bunkFrame = (r, c, decks) => {
  const p = 0.08;
  const wood = c[0];
  return [
    ...[
      [r.x[0], r.x[0] + p],
      [r.x[1] - p, r.x[1]],
    ].flatMap((x) =>
      [
        [r.z[0], r.z[0] + p],
        [r.z[1] - p, r.z[1]],
      ].flatMap((z) => block(x, r.y, z, wood)),
    ),
    ...decks.flatMap((y) => [
      ...[
        [r.x[0] + 0.015, r.x[0] + 0.055],
        [r.x[1] - 0.055, r.x[1] - 0.015],
      ].flatMap((x) => block(x, [y - 0.13, y], inset(r.z, p), light(wood, 0.06))),
      ...[
        [r.z[0] + 0.015, r.z[0] + 0.055],
        [r.z[1] - 0.055, r.z[1] - 0.015],
      ].flatMap((z) => block(inset(r.x, p), [y - 0.13, y], z, light(wood, 0.06))),
    ]),
    ...[r.z[0] + 0.02].flatMap((z) =>
      block(inset(r.x, p), [r.y[1] - 0.12, r.y[1] - 0.04], [z, z + 0.04], light(wood, 0.06)),
    ),
  ];
};
/** Bedding for both decks of a bunk bed, or a whole one with its frame. */
export const bunk = (r, c, { blanket, framed = false } = {}) => {
  const h = size(r.y);
  const decks = framed ? [r.y[0] + h * 0.27, r.y[0] + h * 0.72] : [r.y[0] + 0.13, r.y[1] - 0.12];
  const s = framed ? { x: inset(r.x, 0.06), z: inset(r.z, 0.06) } : r;
  return [
    ...(framed ? bunkFrame(r, [c[1] ?? c[0]], decks) : []),
    ...decks.flatMap((y) =>
      mattress(
        { x: s.x, y: [y - (framed ? 0.04 : 0.13), y + (framed ? 0.17 : 0.1)], z: s.z },
        [c[0]],
        { blanket, pillow: framed },
      ),
    ),
  ];
};
export const bedFrame = (r, c) => {
  const m = c[0];
  const p = 0.045;
  const deck = r.y[0] + size(r.y) * 0.42;
  return [
    ...[
      [r.z[0], 1],
      [r.z[1] - p, 0.82],
    ].flatMap(([z, k]) => {
      const top = r.y[0] + size(r.y) * k;
      return [
        ...[r.x[0], r.x[1] - p].flatMap((x) => block([x, x + p], [r.y[0], top], [z, z + p], m)),
        ...[top - p, deck - 0.03].flatMap((y) => block(r.x, [y, y + p], [z, z + p], m)),
        ...[0.25, 0.5, 0.75].flatMap((part) =>
          block(
            [at(r.x, part) - 0.012, at(r.x, part) + 0.012],
            [deck, top],
            [z + 0.012, z + 0.035],
            m,
          ),
        ),
      ];
    }),
    ...[r.x[0], r.x[1] - p].flatMap((x) => block([x, x + p], [deck - 0.03, deck + 0.02], r.z, m)),
    ...steps(r.z[0], r.z[1], 0.4)
      .slice(1)
      .flatMap(([z]) => block(r.x, [deck - 0.02, deck], [z - 0.02, z + 0.02], dark(m))),
  ];
};

export const pillow = (r, c) =>
  between(
    [
      [r.x[0], at(r.y, 0.35), r.z[0]],
      [r.x[1], at(r.y, 0.35), r.z[0]],
      [r.x[1], at(r.y, 0.35), r.z[1]],
      [r.x[0], at(r.y, 0.35), r.z[1]],
    ],
    [
      [at(r.x, 0.12), r.y[1], at(r.z, 0.12)],
      [at(r.x, 0.88), r.y[1], at(r.z, 0.12)],
      [at(r.x, 0.88), r.y[1], at(r.z, 0.88)],
      [at(r.x, 0.12), r.y[1], at(r.z, 0.88)],
    ],
    { sides: c[0], lid: light(c[0]) },
  );
/** A rug with a border and a field. */
export const rug = (r, c) => {
  const y = r.y[0];
  const b = Math.min(size(r.x), size(r.z)) * 0.12;
  return [
    ...block(r.x, [y, y + 0.012], r.z, c[0]),
    ...block(inset(r.x, b), [y + 0.012, y + 0.02], inset(r.z, b), c[1] ?? light(c[0], 0.18)),
    ...block(inset(r.x, b * 2.2), [y + 0.02, y + 0.026], inset(r.z, b * 2.2), dark(c[0], 0.12)),
  ];
};
/** Cloth that hangs in folds. */
export const drape = (r, c) => {
  const [u, d] = sides(r);
  const n = Math.max(3, Math.round(size(u) / 0.09));
  return [
    ...flat(
      r,
      u,
      [r.y[0] + size(r.y) * 0.02, r.y[1] - 0.01],
      [at(d, 0.42), at(d, 0.58)],
      dark(c[0], 0.1),
    ),
    ...Array.from({ length: n }, (_, i) =>
      flat(
        r,
        [at(u, i / n), at(u, (i + 1) / n)],
        [r.y[0] + (i % 2) * size(r.y) * 0.015, r.y[1]],
        i % 2 ? [d[0], at(d, 0.7)] : [at(d, 0.3), d[1]],
        i % 2 ? c[0] : light(c[0], 0.08),
      ),
    ).flat(),
  ];
};
export const blinds = (r, c) => {
  const [u, d] = sides(r);
  return [
    ...flat(r, u, [r.y[1] - 0.07, r.y[1]], d, c[0]),
    ...steps(r.y[0], r.y[1] - 0.08, 0.1).flatMap(([y]) =>
      flat(r, inset(u, 0.02), [y + 0.03, y + 0.045], inset(d, size(d) * 0.25), light(c[0])),
    ),
  ];
};

// Things with a plug, and others that stand on tables.
export const monitor = (r, c, { old = false } = {}) => {
  const base = r.y[0] + size(r.y) * (old ? 0.12 : 0.24);
  const cx = mid(r.x);
  return old
    ? [
        ...block(
          inset(r.x, size(r.x) * 0.2),
          [r.y[0], base],
          inset(r.z, size(r.z) * 0.25),
          dark(c[0]),
        ),
        ...block(r.x, [base, r.y[1]], [at(r.z, 0.62), r.z[1]], c[0]),
        ...block(
          inset(r.x, size(r.x) * 0.1),
          [base + size(r.y) * 0.09, r.y[1] - size(r.y) * 0.08],
          [r.z[1], r.z[1] + 0.01],
          0x3b4a4d,
        ),
        ...block(
          inset(r.x, size(r.x) * 0.14),
          [base + 0.03, r.y[1] - 0.05],
          [r.z[0], at(r.z, 0.62)],
          dark(c[0], 0.08),
          { top: { x: inset(r.x, size(r.x) * 0.2), z: [r.z[0] + 0.05, at(r.z, 0.62)] } },
        ),
      ]
    : [
        ...block(inset(r.x, size(r.x) * 0.3), [r.y[0], r.y[0] + 0.02], r.z, c[0]),
        ...block(
          [cx - 0.03, cx + 0.03],
          [r.y[0] + 0.02, base + 0.05],
          [mid(r.z) - 0.03, mid(r.z)],
          dark(c[0]),
        ),
        ...block(r.x, [base, r.y[1]], [mid(r.z), mid(r.z) + 0.045], c[0]),
        ...block(
          inset(r.x, 0.02),
          [base + 0.02, r.y[1] - 0.02],
          [mid(r.z) + 0.045, mid(r.z) + 0.05],
          0x27343a,
        ),
      ];
};
export const keyboard = (r, c) => [
  ...block(r.x, [r.y[0], at(r.y, 0.6)], r.z, c[0]),
  ...[0.12, 0.34, 0.56, 0.78].flatMap((part) =>
    block(
      [at(r.x, 0.04), at(r.x, 0.72)],
      [at(r.y, 0.6), r.y[1]],
      [at(r.z, part), at(r.z, part + 0.15)],
      light(c[0], 0.2),
    ),
  ),
  ...block(
    [at(r.x, 0.77), at(r.x, 0.96)],
    [at(r.y, 0.6), r.y[1]],
    [at(r.z, 0.2), at(r.z, 0.9)],
    light(c[0], 0.2),
  ),
];
export const appliance = (r, c, { screen, knobs = 0 } = {}) => [
  ...block(r.x, r.y, r.z, c[0]),
  ...(screen
    ? block(
        [at(r.x, screen[0]), at(r.x, screen[1])],
        [at(r.y, 0.18), at(r.y, 0.84)],
        [r.z[1], r.z[1] + 0.01],
        c[1] ?? 0x3b4244,
      )
    : []),
  ...Array.from({ length: knobs }, (_, i) =>
    block(
      [at(r.x, 0.86) - 0.015, at(r.x, 0.86) + 0.015],
      [at(r.y, 0.25 + 0.25 * i), at(r.y, 0.25 + 0.25 * i) + 0.03],
      [r.z[1], r.z[1] + 0.015],
      COLORS.dark,
    ),
  ).flat(),
];
export const deskLamp = (r, c) => {
  const [cx, z0, z1] = [mid(r.x), r.z[0], r.z[1]];
  const w = size(r.x) / 2;
  const near = z0 + w;
  return [
    ...tube([cx, r.y[0], near], [cx, r.y[0] + 0.04, near], w * 0.95, w * 0.9, 8, c[0]),
    ...beam([cx, r.y[0] + 0.03, near], [cx, r.y[1] - 0.08, at(r.z, 0.35)], 0.025, dark(c[0])),
    ...tube(
      [cx, r.y[1] - 0.02, at(r.z, 0.3)],
      [cx, r.y[1] - 0.16, z1 - 0.04],
      w * 0.35,
      w,
      8,
      c[1] ?? c[0],
      { face: 0xd9cf9f },
    ),
  ];
};
export const floorLamp = (r, c) => {
  const [cx, cz] = [mid(r.x), mid(r.z)];
  const w = Math.min(size(r.x), size(r.z)) / 2;
  const h = size(r.y);
  return [
    ...tube([cx, r.y[0], cz], [cx, r.y[0] + 0.05, cz], w * 0.75, w * 0.7, 8, dark(c[0])),
    ...tube([cx, r.y[0] + 0.05, cz], [cx, r.y[0] + h * 0.8, cz], 0.018, 0.018, 6, dark(c[0])),
    ...tube([cx, r.y[0] + h * 0.78, cz], [cx, r.y[1], cz], w, w * 0.62, 8, light(c[0], 0.3)),
  ];
};
export const phone = (r, c) => {
  const [u, d] = sides(r);
  const low = r.y[1] - Math.min(0.34, size(r.y) * 0.45);
  return [
    ...flat(r, inset(u, size(u) * 0.12), [low, r.y[1]], d, c[0]),
    ...flat(
      r,
      [at(u, 0.05), at(u, 0.32)],
      [low + 0.03, r.y[1] - 0.03],
      [d[0] - 0.02, d[1] + 0.02],
      COLORS.dark,
    ),
    ...flat(
      r,
      [at(u, 0.14), at(u, 0.22)],
      [r.y[0], low],
      [mid(d) - 0.01, mid(d) + 0.01],
      c[1] ?? COLORS.dark,
    ),
  ];
};
export const lightStrip = (r, c) => {
  const alongX = size(r.x) >= size(r.z);
  const [u, d] = alongX ? [r.x, r.z] : [r.z, r.x];
  const put = (a, y, b, color) => (alongX ? block(a, y, b, color) : block(b, y, a, color));
  return [
    ...put(u, [at(r.y, 0.4), r.y[1]], d, c[0]),
    ...put(inset(u, 0.05), r.y, inset(d, size(d) * 0.25), 0xd7dcd2),
  ];
};
export const siren = (r, c) => [
  ...tube([mid(r.x), r.y[0], mid(r.z)], [mid(r.x), at(r.y, 0.72), mid(r.z)], 0.03, 0.05, 6, c[0]),
  ...tube(
    [mid(r.x), at(r.y, 0.72), mid(r.z)],
    [mid(r.x), r.y[1], mid(r.z)],
    0.055,
    0.045,
    8,
    0xa84440,
  ),
];

// Vessels and food.
export const bowl = (r, c, { solid = false } = {}) => {
  const [cx, cz] = [mid(r.x), mid(r.z)];
  const w = Math.min(size(r.x), size(r.z)) / 2;
  const low = ring(8, r.y[0], w * 0.55, 0.5, [cx, cz]);
  const high = ring(8, r.y[1], w, 0.5, [cx, cz]);
  const deep = ring(8, r.y[0] + size(r.y) * 0.25, w * 0.45, 0.5, [cx, cz]);
  const rim = ring(8, r.y[1], w * 0.88, 0.5, [cx, cz]);
  return [
    ...between(low, high, { sides: c[0], lid: null }),
    ...(solid
      ? between(low, high, { sides: c[0], lid: light(c[0]) })
      : rim
          .flatMap((p, i) => {
            const j = (i + 1) % 8;
            return [
              [p, rim[j], deep[j]],
              [p, deep[j], deep[i]],
            ].map((t) => ({ color: light(c[0]), p: [t[0], t[2], t[1]] }));
          })
          .map((t) => faceTo(t, [cx, r.y[1] + w, cz]))),
    ...rim.flatMap((p, i) => {
      const j = (i + 1) % 8;
      return [
        [p, high[i], high[j]],
        [p, high[j], rim[j]],
      ].map((t) => faceTo({ color: light(c[0], 0.2), p: t }, [cx, r.y[1] + 5, cz]));
    }),
    ...deep
      .slice(2)
      .map((p, i) =>
        faceTo({ color: light(c[0]), p: [deep[0], deep[i + 1], p] }, [cx, r.y[1] + 5, cz]),
      ),
  ];
};
/** Turns a triangle so that it looks to a spot. */
const faceTo = ({ color, p: [a, b, d] }, eye) => {
  const u = b.map((v, k) => v - a[k]);
  const w = d.map((v, k) => v - a[k]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  return {
    color,
    p: n.reduce((s, v, k) => s + v * (eye[k] - a[k]), 0) < 0 ? [a, d, b] : [a, b, d],
  };
};
export const jug = (r, c) => {
  const [cx, cz] = [mid(r.x), mid(r.z)];
  const w = Math.min(size(r.x), size(r.z)) / 2;
  const h = size(r.y);
  return [
    ...tube([cx, r.y[0], cz], [cx, r.y[0] + h * 0.72, cz], w * 0.85, w * 0.62, 8, c[0]),
    ...tube([cx, r.y[0] + h * 0.72, cz], [cx, r.y[1], cz], w * 0.62, w * 0.7, 8, light(c[0]), {
      face: dark(c[0], 0.5),
    }),
    ...beam(
      [cx - w * 0.75, r.y[0] + h * 0.35, cz],
      [cx - w * 0.95, r.y[0] + h * 0.8, cz],
      0.02,
      dark(c[0]),
    ),
  ];
};
export const bucket = (r, c) => {
  const [cx, cz] = [mid(r.x), mid(r.z)];
  const w = Math.min(size(r.x), size(r.z)) / 2;
  return [
    ...bowl({ ...r, y: [r.y[0], r.y[1]] }, c),
    ...tube([cx, at(r.y, 0.55), cz], [cx, at(r.y, 0.62), cz], w * 0.86, w * 0.89, 8, dark(c[0]), {
      ends: false,
    }),
    ...beam(
      [cx - w, r.y[1] - 0.03, cz],
      [cx - w * 1.02, at(r.y, 0.45), cz + w * 0.4],
      0.012,
      COLORS.dark,
    ),
  ];
};
/** A pack that lies flat: food in foil, a folded map. */
export const packet = (r, c) => [
  ...block(r.x, [r.y[0], r.y[0] + Math.max(0.01, size(r.y) * 0.5)], r.z, c[0]),
  ...block(
    [at(r.x, 0.2), at(r.x, 0.8)],
    [r.y[0] + Math.max(0.01, size(r.y) * 0.5), r.y[1] + 0.01],
    [at(r.z, 0.25), at(r.z, 0.7)],
    c[1] ?? light(c[0], 0.3),
  ),
];
export const openBook = (r, c) => {
  const [u] = [r.x];
  return [
    ...block(r.x, [r.y[0], r.y[0] + 0.012], r.z, c[1] ?? 0x5a4a3c),
    ...[
      [at(u, 0.04), at(u, 0.49)],
      [at(u, 0.51), at(u, 0.96)],
    ].flatMap((x, i) =>
      block(x, [r.y[0] + 0.012, r.y[0] + 0.05], inset(r.z, size(r.z) * 0.04), 0xc9c5b8, {
        top: { x: i ? [x[0], x[1] - 0.02] : [x[0] + 0.02, x[1]] },
      }),
    ),
  ];
};
export const suitcase = (r, c) => {
  const [u, d] = sides(r);
  return [
    ...flat(r, u, [r.y[0], r.y[1] - 0.03], d, c[0]),
    ...[0.2, 0.8].flatMap((part) =>
      flat(
        r,
        [at(u, part) - 0.02, at(u, part) + 0.02],
        [r.y[0], r.y[1] - 0.025],
        [d[0] - 0.005, d[1] + 0.005],
        dark(c[0], 0.3),
      ),
    ),
    ...flat(
      r,
      [at(u, 0.4), at(u, 0.6)],
      [r.y[1] - 0.03, r.y[1]],
      [mid(d) - 0.015, mid(d) + 0.015],
      COLORS.dark,
    ),
  ];
};
/** A carton whose flaps stand open. */
export function carton(r, c, { onSide = false } = {}) {
  const body = onSide
    ? r
    : {
        x: inset(r.x, size(r.x) * 0.14),
        y: [r.y[0], at(r.y, 0.72)],
        z: inset(r.z, size(r.z) * 0.14),
      };
  if (onSide)
    return [
      ...block(r.x, [r.y[1] - 0.02, r.y[1]], r.z, c[0]),
      ...block(r.x, [r.y[0], r.y[0] + 0.02], r.z, c[0]),
      ...[
        [r.x[0], r.x[0] + 0.02],
        [r.x[1] - 0.02, r.x[1]],
      ].flatMap((x) => block(x, r.y, r.z, light(c[0], 0.05))),
      ...block(r.x, r.y, [r.z[0], r.z[0] + 0.02], dark(c[0], 0.15)),
    ];
  const up = r.y[1];
  const { x, y, z } = body;
  const flap = (a, b, by, tone) =>
    between(
      [a, b, [b[0], b[1] - 0.012, b[2]], [a[0], a[1] - 0.012, a[2]]],
      [
        [a[0] + by[0], a[1] + by[1], a[2] + by[2]],
        [b[0] + by[0], b[1] + by[1], b[2] + by[2]],
        [b[0] + by[0], b[1] + by[1] - 0.012, b[2] + by[2]],
        [a[0] + by[0], a[1] + by[1] - 0.012, a[2] + by[2]],
      ],
      { sides: tone },
    );
  return [
    ...tray(body, [c[0]], { thick: 0.015 }),
    ...flap([x[0], y[1], z[0]], [x[0], y[1], z[1]], [r.x[0] - x[0], -0.05, 0], light(c[0], 0.1)),
    ...flap([x[1], y[1], z[0]], [x[1], y[1], z[1]], [r.x[1] - x[1], -0.08, 0], light(c[0], 0.1)),
    ...flap(
      [x[0], y[1], z[0]],
      [x[1], y[1], z[0]],
      [0, up - y[1], (r.z[0] - z[0]) * 0.4],
      light(c[0], 0.16),
    ),
    ...flap([x[0], y[1], z[1]], [x[1], y[1], z[1]], [0, -0.03, r.z[1] - z[1]], c[0]),
  ];
}
/** A crate of slats. */
export const slatCrate = (r, c) => {
  const p = 0.035;
  const n = Math.max(2, Math.round(size(r.y) / 0.15));
  return [
    ...[
      [r.x[0], r.x[0] + p],
      [r.x[1] - p, r.x[1]],
    ].flatMap((x) =>
      [
        [r.z[0], r.z[0] + p],
        [r.z[1] - p, r.z[1]],
      ].flatMap((z) => block(inset(x, -0.001), r.y, z, c[1] ?? dark(c[0]))),
    ),
    ...steps(r.y[0], r.y[1], size(r.y) / n).flatMap(([a, b]) => {
      const y = [a + 0.01, b - 0.025];
      return [
        ...[
          [r.z[0], r.z[0] + 0.015],
          [r.z[1] - 0.015, r.z[1]],
        ].flatMap((z) => block(r.x, y, z, light(c[0], 0.05))),
        ...[
          [r.x[0], r.x[0] + 0.015],
          [r.x[1] - 0.015, r.x[1]],
        ].flatMap((x) => block(x, y, r.z, c[0])),
      ];
    }),
    ...block(inset(r.x, 0.02), [r.y[0] + 0.01, r.y[0] + 0.025], inset(r.z, 0.02), dark(c[0], 0.25)),
  ];
};
export const canister = (r, c) => [
  ...tray(r, c, { thick: 0.02 }),
  ...block(
    [mid(r.x) - 0.05, mid(r.x) + 0.05],
    [r.y[0], r.y[0] + 0.03],
    [r.z[1], r.z[1] + 0.04],
    COLORS.dark,
  ),
];
export const jerrycan = (r, c) => [
  ...block(r.x, [r.y[0], at(r.y, 0.86)], r.z, c[0]),
  ...block(r.x, [at(r.y, 0.86), at(r.y, 0.94)], [r.z[0], at(r.z, 0.7)], dark(c[0], 0.1)),
  ...tube(
    [mid(r.x), at(r.y, 0.84), at(r.z, 0.84)],
    [mid(r.x), r.y[1], at(r.z, 0.88)],
    0.035,
    0.035,
    6,
    COLORS.dark,
  ),
  ...[-1, 1].flatMap((s) =>
    block(
      s > 0 ? [r.x[1], r.x[1] + 0.01] : [r.x[0] - 0.01, r.x[0]],
      [at(r.y, 0.15), at(r.y, 0.72)],
      inset(r.z, size(r.z) * 0.18),
      light(c[0]),
    ),
  ),
];

// Wheels, pipes, wires, tools.
export const handTruck = (r, c) => {
  const w = inset(r.x, size(r.x) * 0.14);
  const z = [r.z[0], r.z[1]];
  const m = c[0];
  return [
    ...w.flatMap((x) => beam([x, r.y[0] + 0.1, at(z, 0.45)], [x, r.y[1], z[0] + 0.03], 0.035, m)),
    ...[0.35, 0.6, 0.98].flatMap((part) => {
      const zz = at(z, 0.45) + (z[0] + 0.03 - at(z, 0.45)) * part;
      return beam(
        [w[0], at(r.y, 0.06 + 0.94 * part), zz],
        [w[1], at(r.y, 0.06 + 0.94 * part), zz],
        0.03,
        m,
      );
    }),
    ...block(w, [r.y[0], r.y[0] + 0.02], [at(z, 0.4), z[1]], dark(m)),
    ...r.x.flatMap((x, i) => {
      const s = i ? [x - 0.05, x] : [x, x + 0.05];
      return tube(
        [s[0], r.y[0] + 0.12, at(z, 0.35)],
        [s[1], r.y[0] + 0.12, at(z, 0.35)],
        0.12,
        0.12,
        8,
        0x3a3d40,
        { face: 0x777b7d },
      );
    }),
  ];
};
export const cart = (r, c, levels) => {
  const deck = Math.min(0.42, levels[0] ?? 0.35);
  return [
    ...block(inset(r.x, 0.04), [deck - 0.06, deck], [r.z[0] + 0.1, r.z[1]], c[0]),
    ...r.x.flatMap((x, i) =>
      beam(
        [i ? x - 0.05 : x + 0.05, deck, r.z[0] + 0.12],
        [i ? x - 0.05 : x + 0.05, r.y[1], r.z[0] + 0.04],
        0.035,
        c[1] ?? dark(c[0]),
      ),
    ),
    ...[0.5, 1].flatMap((part) =>
      beam(
        [r.x[0] + 0.05, deck + (r.y[1] - deck) * part, r.z[0] + 0.12 - 0.08 * part],
        [r.x[1] - 0.05, deck + (r.y[1] - deck) * part, r.z[0] + 0.12 - 0.08 * part],
        0.035,
        c[1] ?? dark(c[0]),
      ),
    ),
    ...r.x.flatMap((x, i) =>
      [r.z[0] + 0.25, r.z[1] - 0.15].flatMap((z) => {
        const s = i ? [x - 0.11, x - 0.05] : [x + 0.05, x + 0.11];
        return tube([s[0], r.y[0] + 0.12, z], [s[1], r.y[0] + 0.12, z], 0.12, 0.12, 8, 0x3a3d40, {
          face: 0x777b7d,
        });
      }),
    ),
  ];
};
export const spokeWheel = (r, c, { broken = false } = {}) => {
  const [cx, cy] = [mid(r.x), mid(r.y)];
  const w = Math.min(size(r.x), size(r.y)) / 2;
  const z = r.z;
  const n = 8;
  const p = (i, k) => {
    const a = ((i + 0.5) / n) * 2 * Math.PI;
    return [cx + Math.cos(a) * w * k, cy + Math.sin(a) * w * k, mid(z)];
  };
  const kept = (i) => !broken || i > 1;
  return [
    ...Array.from({ length: n }, (_, i) =>
      kept(i) ? beam(p(i, 0.95), p(i + 1, 0.95), 0.06, c[0], 0.07) : [],
    ).flat(),
    ...tube([cx, cy, z[0]], [cx, cy, z[1]], w * 0.14, w * 0.14, 8, c[1] ?? dark(c[0])),
    ...Array.from({ length: n }, (_, i) =>
      kept(i) ? beam([cx, cy, mid(z)], p(i, 0.92), 0.035, c[0]) : [],
    ).flat(),
  ];
};
/** Pipes that lie beside each other along the longest side. */
export const pipeBundle = (r, c, { count = 3, band } = {}) => {
  const alongX = size(r.x) >= size(r.z) && size(r.x) >= size(r.y);
  const upright = size(r.y) > size(r.x) && size(r.y) > size(r.z);
  const L = upright ? r.y : alongX ? r.x : r.z;
  const W = alongX ? r.z : r.x;
  const H = upright ? r.z : r.y;
  const w = Math.min(size(H) / (count > 1 ? 1.87 : 1), size(W) / (count > 2 ? 2 : count)) / 2;
  const spots =
    count === 1
      ? [[mid(W), mid(H)]]
      : count === 2
        ? [
            [W[0] + w, H[0] + w],
            [W[0] + 3 * w, H[0] + w],
          ]
        : [
            [W[0] + w, H[0] + w],
            [W[0] + 3 * w, H[0] + w],
            [W[0] + 2 * w, H[0] + 2.7 * w],
          ];
  const p = (l, [a, b]) => (upright ? [a, l, b] : alongX ? [l, b, a] : [a, b, l]);
  return [
    ...spots.flatMap((s, i) =>
      tube(
        p(L[0] + i * 0.02, s),
        p(L[1] - ((i * 7) % 3) * 0.03, s),
        w * 0.96,
        w * 0.96,
        6,
        i % 2 ? (c[1] ?? light(c[0])) : c[0],
        { face: dark(c[0], 0.6) },
      ),
    ),
    ...(band === undefined
      ? []
      : [0.3, 0.7].flatMap((part) => {
          const box = (span) => [span[0] - 0.004, span[1] + 0.004];
          const l = [at(L, part), at(L, part) + 0.05];
          const h = [H[0], H[0] + 3.75 * w];
          return upright
            ? block(box(W), l, box(H), band)
            : alongX
              ? block(l, box(count > 2 ? h : H), box(W), band)
              : block(box(W), box(count > 2 ? h : H), l, band);
        })),
  ];
};
/** Loose wires along points. */
export const wires = (points, c, { count = 3, thick = 0.025, seed = 1 } = {}) => {
  const next = chance(seed);
  return Array.from({ length: count }, (_, n) => {
    const own = points.map((p, i) =>
      i === 0 || i === points.length - 1
        ? p
        : [p[0] + (next() - 0.5) * 0.12, p[1] + n * 0.012, p[2] + (next() - 0.5) * 0.16],
    );
    return own
      .slice(1)
      .flatMap((p, i) => beam(own[i], p, thick, n % 2 ? c[0] : (c[1] ?? dark(c[0]))));
  }).flat();
};
export const broom = (r, c) => {
  const L = size(r.x) >= size(r.z) ? 'x' : 'z';
  const y = mid(r.y);
  const w = mid(L === 'x' ? r.z : r.x);
  const span = r[L];
  const p = (l, d = 0) => (L === 'x' ? [l, y, w + d] : [w + d, y, l]);
  const bris = at(span, 0.78);
  const half = size(L === 'x' ? r.z : r.x) / 2;
  return [
    ...beam(p(span[0]), p(bris), 0.028, c[0]),
    ...between(
      [p(bris, -0.03), p(bris, 0.03)].flatMap((q, i) =>
        i ? [q, [q[0], y + 0.03, q[2]]] : [[q[0], y + 0.03, q[2]], q],
      ),
      [p(span[1], -half), p(span[1], half)].flatMap((q, i) =>
        i ? [q, [q[0], y + 0.03, q[2]]] : [[q[0], y + 0.03, q[2]], q],
      ),
      { sides: c[1] ?? 0xa98f5c },
    ),
  ];
};
export const stepLadder = (r, c) => {
  const alongX = size(r.x) >= size(r.z);
  const W = alongX ? r.x : r.z;
  const D = alongX ? r.z : r.x;
  const p = (w, y, d) => (alongX ? [w, y, d] : [d, y, w]);
  return [
    ...[W[0] + 0.03, W[1] - 0.03].flatMap((w) => [
      ...beam(p(w, r.y[0], D[1] - 0.02), p(w, r.y[1], mid(D)), 0.04, c[0]),
      ...beam(p(w, r.y[0], D[0] + 0.02), p(w, r.y[1], mid(D)), 0.03, dark(c[0])),
    ]),
    ...steps(r.y[0] + 0.1, r.y[1], 0.32).flatMap(([y]) => {
      const part = (y - r.y[0]) / size(r.y);
      const d = D[1] - 0.02 + (mid(D) - D[1] + 0.02) * part;
      return beam(
        p(W[0] + 0.04, y + 0.12, d),
        p(W[1] - 0.04, y + 0.12, d),
        0.07,
        light(c[0]),
        0.025,
      );
    }),
  ];
};
export const barrow = (r, c) => {
  const z = r.z;
  const w = inset(r.x, size(r.x) * 0.1);
  return [
    ...between(
      [
        [at(r.x, 0.3), at(r.y, 0.42), at(z, 0.45)],
        [at(r.x, 0.7), at(r.y, 0.42), at(z, 0.45)],
        [at(r.x, 0.7), at(r.y, 0.42), at(z, 0.75)],
        [at(r.x, 0.3), at(r.y, 0.42), at(z, 0.75)],
      ],
      [
        [w[0], at(r.y, 0.92), at(z, 0.32)],
        [w[1], at(r.y, 0.92), at(z, 0.32)],
        [w[1], r.y[1], z[1]],
        [w[0], r.y[1], z[1]],
      ],
      { sides: c[0], lid: dark(c[0], 0.35) },
    ),
    ...[0.25, 0.75].flatMap((part) => [
      ...beam(
        [at(r.x, part), at(r.y, 0.55), z[0]],
        [mid(r.x) + (part - 0.5) * 0.2, at(r.y, 0.22), at(z, 0.92)],
        0.045,
        c[1] ?? COLORS.plank,
      ),
      ...beam(
        [at(r.x, part), r.y[0], at(z, 0.36)],
        [at(r.x, part), at(r.y, 0.5), at(z, 0.4)],
        0.04,
        c[1] ?? COLORS.plank,
      ),
    ]),
    ...tube(
      [mid(r.x) - 0.04, r.y[0] + 0.19, at(z, 0.88)],
      [mid(r.x) + 0.04, r.y[0] + 0.19, at(z, 0.88)],
      0.19,
      0.19,
      8,
      0x3a3d40,
      { face: 0x6f7376 },
    ),
  ];
};
export const vice = (r, c) => {
  const x = inset(r.x, size(r.x) * 0.25);
  return [
    ...block(
      inset(r.x, size(r.x) * 0.1),
      [r.y[0], at(r.y, 0.3)],
      [at(r.z, 0.2), at(r.z, 0.7)],
      dark(c[0]),
    ),
    ...block(x, [at(r.y, 0.3), r.y[1]], [at(r.z, 0.25), at(r.z, 0.45)], c[0]),
    ...block(x, [at(r.y, 0.3), r.y[1]], [at(r.z, 0.58), at(r.z, 0.76)], c[0]),
    ...tube(
      [mid(r.x), at(r.y, 0.45), at(r.z, 0.7)],
      [mid(r.x), at(r.y, 0.45), r.z[1]],
      0.02,
      0.02,
      6,
      0x8b9194,
    ),
    ...beam(
      [r.x[0], at(r.y, 0.45), r.z[1] - 0.02],
      [r.x[1], at(r.y, 0.45), r.z[1] - 0.02],
      0.015,
      0x8b9194,
    ),
  ];
};
/** Split wood, or a stick of it. */
export const billet = (r, c, { split = false, seed = 1 } = {}) => {
  const next = chance(seed);
  const alongX = size(r.x) >= size(r.z);
  const L = alongX ? r.x : r.z;
  const w = mid(alongX ? r.z : r.x);
  const rad = Math.min(size(r.y), size(alongX ? r.z : r.x)) / 2;
  const p = (l, d = 0, y = 0) =>
    alongX ? [l, r.y[0] + rad + y, w + d] : [w + d, r.y[0] + rad + y, l];
  return split
    ? [
        ...beam(p(L[0], -rad * 0.3), p(L[1], rad * 0.2), rad * 1.3, c[0], rad * 1.1),
        ...beam(
          p(at(L, 0.1), rad * 0.5, rad * 0.3),
          p(at(L, 0.92), -rad * (0.2 + next() * 0.3), rad * 0.5),
          rad * 0.8,
          light(c[0], 0.15),
          rad * 0.7,
        ),
      ]
    : tube(p(L[0]), p(L[1]), rad, rad * 0.94, 6, c[0], { face: 0xb3977b });
};
export const pot = (r, c, { tall = 0.55, seed = 2 } = {}) => {
  const next = chance(seed);
  const [cx, cz] = [mid(r.x), mid(r.z)];
  const w = Math.min(size(r.x), size(r.z)) * 0.4;
  const top = at(r.y, tall);
  return [
    ...tube([cx, r.y[0], cz], [cx, top, cz], w * 0.7, w, 8, c[0], { face: 0x4a3d33 }),
    ...tube(
      [cx, top - size(r.y) * 0.08, cz],
      [cx, top + 0.004, cz],
      w * 1.08,
      w * 1.08,
      8,
      light(c[0]),
      { face: 0x4a3d33 },
    ),
    ...Array.from({ length: 6 }, (_, i) => {
      const a = i * 1.1 + next();
      return beam(
        [cx, top, cz],
        [
          cx + Math.cos(a) * w * (0.4 + next() * 0.7),
          top + (r.y[1] - top) * (0.5 + next() * 0.5),
          cz + Math.sin(a) * w * (0.4 + next() * 0.7),
        ],
        0.02,
        c[1] ?? 0x8f8b80,
      );
    }).flat(),
  ];
};
/** Spikes of stone on the ground. */
export const spikes = (r, c, { count = 1, seed = 1 } = {}) => {
  const next = chance(seed);
  return Array.from({ length: count }, (_, i) => {
    const w = (Math.min(size(r.x), size(r.z)) / 2) * (count > 1 ? 0.45 : 1);
    const a = (i / count) * 2 * Math.PI;
    const cx = mid(r.x) + (count > 1 ? Math.cos(a) * (size(r.x) / 2 - w) : 0);
    const cz = mid(r.z) + (count > 1 ? Math.sin(a) * (size(r.z) / 2 - w) : 0);
    const h = r.y[0] + size(r.y) * (i ? 0.45 + next() * 0.45 : 1);
    const low = ring(6, r.y[0], () => w * (0.8 + next() * 0.25), next(), [cx, cz]);
    const waist = ring(6, r.y[0] + (h - r.y[0]) * 0.35, () => w * (0.42 + next() * 0.12), next(), [
      cx,
      cz,
    ]);
    return [
      ...between(low, waist, { sides: c[0], lid: null }),
      ...tip(waist, [cx, h, cz], (n) => (n % 2 ? c[0] : light(c[0]))),
    ];
  }).flat();
};
export const heads = (r, c, { antlers = true } = {}) => {
  const [u, d] = sides(r);
  const h = size(r.y);
  const plate = { ...r, y: [r.y[0], r.y[0] + h * (antlers ? 0.5 : 1)] };
  const cu = mid(u);
  const alongX = thinSide(r) !== 'x';
  const p = (a, y, b) => (alongX ? [a, y, b] : [b, y, a]);
  return [
    ...flat(plate, inset(u, size(u) * 0.2), plate.y, [d[0], d[0] + 0.03], c[1] ?? 0x5f4736),
    ...tube(
      p(cu, r.y[0] + h * 0.2, d[0] + 0.03),
      p(cu, r.y[0] + h * 0.42, at(d, 0.72)),
      0.12,
      0.08,
      6,
      c[0],
    ),
    ...tube(
      p(cu, r.y[0] + h * 0.42, at(d, 0.66)),
      p(cu, r.y[0] + h * 0.34, d[1]),
      0.08,
      0.045,
      6,
      light(c[0]),
    ),
    ...(antlers
      ? [-1, 1].flatMap((s) => {
          const a = p(cu + s * 0.04, r.y[0] + h * 0.46, at(d, 0.7));
          const b = p(cu + (s * size(u)) / 2.3, r.y[0] + h * 0.75, at(d, 0.6));
          const e = p(cu + (s * size(u)) / 2.6, r.y[1], at(d, 0.7));
          return [
            ...tube(a, b, 0.02, 0.016, 5, 0x8a7558),
            ...tube(b, e, 0.016, 0, 5, 0x8a7558),
            ...[0.4, 0.75].flatMap((t) => {
              const q = along(a, b, t);
              return tube(q, [q[0], q[1] + h * 0.22, q[2]], 0.014, 0, 4, 0x8a7558);
            }),
          ];
        })
      : []),
  ];
};
export const sink = (r, c) => {
  const basin = r.y[1] - Math.min(0.2, size(r.y) * 0.35);
  return [
    ...tray({ x: r.x, y: [basin, r.y[1] - 0.06], z: r.z }, [c[0], 0x9aa3a5], { thick: 0.05 }),
    ...tube(
      [mid(r.x), basin, r.z[0] + 0.12],
      [mid(r.x), r.y[0], r.z[0] + 0.12],
      0.025,
      0.025,
      6,
      0x8b9194,
    ),
    ...beam(
      [mid(r.x), r.y[1] - 0.06, r.z[0] + 0.04],
      [mid(r.x), r.y[1], r.z[0] + 0.12],
      0.025,
      0x8b9194,
    ),
  ];
};
export const toilet = (r, c) => {
  const h = 0.42;
  const z = r.z;
  return [
    ...block(
      inset(r.x, size(r.x) * 0.3),
      [r.y[0], r.y[0] + h - 0.1],
      [at(z, 0.25), at(z, 0.75)],
      c[0],
    ),
    ...bowl(
      {
        x: inset(r.x, size(r.x) * 0.12),
        y: [r.y[0] + h - 0.18, r.y[0] + h],
        z: [at(z, 0.25), z[1]],
      },
      [light(c[0])],
    ),
    ...block(
      inset(r.x, size(r.x) * 0.15),
      [r.y[0] + h - 0.06, r.y[0] + h + 0.02],
      [z[0], at(z, 0.3)],
      c[0],
    ),
    ...tube(
      [mid(r.x), r.y[0] + h, z[0] + 0.05],
      [mid(r.x), r.y[1], z[0] + 0.05],
      0.025,
      0.025,
      6,
      0x8b9194,
    ),
    ...beam(
      [mid(r.x), r.y[1] - 0.05, z[0] + 0.05],
      [mid(r.x) + 0.12, r.y[1] - 0.05, z[0] + 0.05],
      0.03,
      0x8b9194,
    ),
  ];
};
export const fridge = (r, c) => [
  ...cabinet(r, [c[0], 0x9aa3a5], [r.y[0] + 0.55, r.y[0] + 0.95, r.y[0] + 1.35, r.y[0] + 1.75], {
    top: false,
  }),
  ...block(r.x, [r.y[1] - 0.4, r.y[1]], r.z, c[1] ?? light(c[0])),
];
/** Cloth thrown over something. */
export const throwOver = (r, c) => [
  ...block(
    inset(r.x, size(r.x) * 0.07),
    [r.y[0] + size(r.y) * 0.45, r.y[1]],
    inset(r.z, size(r.z) * 0.07),
    c[0],
    { top: { x: inset(r.x, size(r.x) * 0.1), z: inset(r.z, size(r.z) * 0.1) }, lid: light(c[0]) },
  ),
  ...[0, 1, 2, 3].flatMap((i) => {
    const x = i % 2 ? [at(r.x, 0.55), r.x[1]] : [r.x[0], at(r.x, 0.4)];
    const z = i > 1 ? [at(r.z, 0.6), r.z[1]] : [r.z[0], at(r.z, 0.45)];
    return block(
      x,
      [r.y[0] + size(r.y) * 0.13 * i, r.y[0] + size(r.y) * 0.8],
      z,
      i % 2 ? c[0] : dark(c[0], 0.08),
      { top: { x: inset(x, 0.05), z: inset(z, 0.05) } },
    );
  }),
];
/** An iron stove with a pipe: a round belly, or a box for logs. Its door looks to +z. */
export function stove(r, c, { belly = false } = {}) {
  const iron = c[0];
  const h = Math.min(1.25, size(r.y) * 0.5);
  const y = r.y[0];
  const cx = mid(r.x);
  const w = size(r.x) / 2;
  const d = size(r.z) / 2;
  const cz = mid(r.z);
  const pipe = Math.min(0.09, w * 0.3);
  const back = belly ? cz : cz - d * 0.35;
  const feet = [-1, 1].flatMap((a) =>
    [-1, 1].flatMap((b) =>
      beam(
        [cx + a * w * 0.6, y, cz + b * d * 0.6],
        [cx + a * w * 0.5, y + 0.18, cz + b * d * 0.5],
        0.06,
        dark(iron),
      ),
    ),
  );
  const body = belly
    ? [
        ...tube([cx, y + 0.16, cz], [cx, y + 0.24, cz], w * 0.9, w * 0.9, 8, iron),
        ...tube([cx, y + 0.24, cz], [cx, y + h * 0.5, cz], w * 0.6, w * 0.88, 8, light(iron, 0.05)),
        ...tube(
          [cx, y + h * 0.5, cz],
          [cx, y + h * 0.88, cz],
          w * 0.88,
          w * 0.5,
          8,
          light(iron, 0.05),
        ),
        ...tube([cx, y + h * 0.88, cz], [cx, y + h * 0.94, cz], w * 0.72, w * 0.72, 8, iron),
        ...block(
          [cx - w * 0.34, cx + w * 0.34],
          [y + h * 0.36, y + h * 0.62],
          [cz + w * 0.6, cz + w * 0.92],
          dark(iron, 0.35),
        ),
        ...block(
          [cx - w * 0.22, cx + w * 0.22],
          [y + h * 0.42, y + h * 0.56],
          [cz + w * 0.92, cz + w * 0.94],
          0x8a4a22,
        ),
      ]
    : [
        ...block(inset(r.x, 0.04), [y + 0.16, y + h * 0.8], inset(r.z, 0.05), light(iron, 0.05)),
        ...block(r.x, [y + h * 0.8, y + h * 0.86], r.z, iron),
        ...block(r.x, [y + 0.13, y + 0.18], r.z, iron),
        ...block(
          [cx - w * 0.6, cx + w * 0.6],
          [y + h * 0.3, y + h * 0.66],
          [r.z[1] - 0.05, r.z[1]],
          dark(iron, 0.35),
        ),
        ...block(
          [cx - w * 0.42, cx + w * 0.42],
          [y + h * 0.38, y + h * 0.58],
          [r.z[1], r.z[1] + 0.01],
          0x8a4a22,
        ),
      ];
  return [
    ...feet,
    ...body,
    ...tube([cx, y + h * 0.84, back], [cx, r.y[1], back], pipe, pipe, 8, light(iron, 0.1)),
    ...[0.45, 0.75].flatMap((part) =>
      tube(
        [cx, y + size(r.y) * part, back],
        [cx, y + size(r.y) * part + 0.05, back],
        pipe * 1.2,
        pipe * 1.2,
        8,
        iron,
      ),
    ),
  ];
}
export const hanger = (r, c) => {
  const y = mid(r.y);
  const [a, b, d] = [
    [r.x[0], y, r.z[1]],
    [r.x[1], y, r.z[1]],
    [mid(r.x), y, at(r.z, 0.35)],
  ];
  return [
    ...beam(a, b, 0.018, c[0]),
    ...beam(a, d, 0.018, c[0]),
    ...beam(b, d, 0.018, c[0]),
    ...beam(d, [mid(r.x) + 0.02, y, r.z[0]], 0.012, 0x8b9194),
  ];
};
export const boots = (r, c) =>
  [
    [r.x[0], at(r.x, 0.46)],
    [at(r.x, 0.54), r.x[1]],
  ].flatMap((x, i) => {
    const z = i ? [r.z[0], at(r.z, 0.92)] : [at(r.z, 0.08), r.z[1]];
    return [
      ...block(x, [r.y[0], r.y[0] + 0.03], z, 0x2e2a28),
      ...block(x, [r.y[0] + 0.03, at(r.y, 0.5)], z, c[0], { top: { z: [z[0], at(z, 0.75)] } }),
      ...block(inset(x, 0.008), [at(r.y, 0.5), r.y[1]], [z[0], at(z, 0.5)], light(c[0], 0.06)),
    ];
  });
export const rabbit = (r, c) => {
  const p = (a, y, b) => [at(r.x, a), at(r.y, y), at(r.z, b)];
  const w = size(r.y) * 0.42;
  return [
    ...tube(p(0.35, 0.45, 0.4), p(0.72, 0.45, 0.62), w, w * 1.05, 7, c[0]),
    ...tube(p(0.35, 0.45, 0.4), p(0.12, 0.4, 0.3), w * 0.65, w * 0.45, 6, light(c[0])),
    ...[0.2, 0.42].flatMap((b) => tube(p(0.18, 0.5, 0.3), p(0, 0.6, b), w * 0.2, 0, 4, c[0])),
    ...[
      [0.4, 0.75],
      [0.8, 0.95],
    ].flatMap(([a, b]) =>
      tube(p(a, 0.3, 0.55), p(a + 0.15, 0.12, b), w * 0.35, w * 0.18, 5, light(c[0])),
    ),
  ];
};
/** An iron rail bogie: wheels on two axles in a frame. */
export const bogie = (r, c) => {
  const rad = size(r.y) * 0.46;
  const axles = [at(r.z, 0.24), at(r.z, 0.76)];
  return [
    ...axles.flatMap((z) => [
      ...tube(
        [r.x[0] + 0.1, r.y[0] + rad, z],
        [r.x[1] - 0.1, r.y[0] + rad, z],
        0.08,
        0.08,
        6,
        c[0],
      ),
      ...[
        [at(r.x, 0.12), at(r.x, 0.2)],
        [at(r.x, 0.8), at(r.x, 0.88)],
      ].flatMap((x) =>
        tube([x[0], r.y[0] + rad, z], [x[1], r.y[0] + rad, z], rad, rad, 10, c[0], {
          face: light(c[0]),
        }),
      ),
    ]),
    ...[r.x[0], r.x[1] - 0.16].flatMap((x) =>
      block(
        [x, x + 0.16],
        [r.y[0] + rad * 0.8, r.y[0] + rad * 1.35],
        inset(r.z, size(r.z) * 0.1),
        light(c[0], 0.06),
      ),
    ),
    ...block(
      inset(r.x, 0.1),
      [r.y[0] + rad * 1.1, r.y[0] + rad * 1.6],
      [mid(r.z) - 0.22, mid(r.z) + 0.22],
      c[0],
    ),
  ];
};
/** A frame of beams, as below a wagon. */
export const girders = (r, c) => [
  ...[0.1, 0.5, 0.9].flatMap((part) =>
    block([at(r.x, part) - 0.09, at(r.x, part) + 0.09], r.y, r.z, c[0]),
  ),
  ...[0.03, 0.35, 0.65, 0.97].flatMap((part) =>
    block(
      r.x,
      inset(r.y, size(r.y) * 0.1),
      [at(r.z, part) - 0.08, at(r.z, part) + 0.08],
      light(c[0], 0.05),
    ),
  ),
];
/** A corrugated sheet, whichever way it stands or lies: ribs beside each other across its thinnest side. */
export const wavy = (r, c) => {
  const all = [r.x, r.y, r.z];
  const [thin, wide] = [0, 1, 2].sort((a, b) => size(all[a]) - size(all[b]));
  const thick = Math.max(0.03, size(all[thin]) * 0.4);
  return steps(...all[wide], 0.22).flatMap(([a, b], i) => {
    const rib = [...all];
    const m = mid(all[thin]) + (i % 2 ? thick : -thick) / 3;
    rib[wide] = [a, b];
    rib[thin] = [m - thick / 2, m + thick / 2];
    return block(...rib, i % 2 ? c[0] : light(c[0], 0.08));
  });
};
