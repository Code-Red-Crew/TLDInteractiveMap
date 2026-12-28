import {
  along,
  beam,
  between,
  block,
  chance,
  facing,
  lattice,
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
import { drift, rock } from './rocks.mjs';
import { cabinet, chair, mattress, shelf, table } from './furniture.mjs';

// More of what stands in rooms: kitchens, bathrooms, workshops, mines, ships and bunkers. As in furniture.mjs, each maker gets the room that its thing takes, with the back at -z,
// and `c`: its colours, the main one first.

const SNOW = 0xb4c8d1;
const light = (c, by = 0.12) => mix(c, 0xffffff, by);
const dark = (c, by = 0.2) => mix(c, 0, by);
const inset = ([a, b], by) => [a + by, b - by];
const at = (span, part) => span[0] + size(span) * part;
const longX = (r) => size(r.x) >= size(r.z);
/** Makes something that runs along x in a room that may run along z. */
export const lengthwise =
  (make) =>
  (r, ...rest) =>
    longX(r) ? make(r, ...rest) : facing(1, r, (q) => make(q, ...rest));
const rod = (a, b, thick, color, sides = 6) => tube(a, b, thick, thick, sides, color);

// --- Beds and seats ---
/** A bed of iron pipes with an arch at both ends. The head is at -z. */
export function ironBed(r, c) {
  const m = c[0];
  const deck = at(r.y, 0.36);
  const end = (z, high) => {
    const top = at(r.y, high);
    const x = inset(r.x, 0.04);
    const arch = [
      [x[0], r.y[0], z],
      [x[0], top - 0.14, z],
      [x[0] + 0.12, top, z],
      [x[1] - 0.12, top, z],
      [x[1], top - 0.14, z],
      [x[1], r.y[0], z],
    ];
    return [
      ...arch.slice(1).flatMap((p, i) => rod(arch[i], p, 0.028, m)),
      ...rod([x[0], deck + 0.1, z], [x[1], deck + 0.1, z], 0.02, m),
      ...[0.2, 0.4, 0.6, 0.8].flatMap((t) =>
        rod([at(x, t), deck + 0.1, z], [at(x, t), top - 0.02, z], 0.012, dark(m, 0.1), 5),
      ),
    ];
  };
  return [
    ...end(r.z[0] + 0.04, 1),
    ...end(r.z[1] - 0.04, 0.8),
    ...r.x.flatMap((x, i) =>
      beam([x + (i ? -0.05 : 0.05), deck, r.z[0]], [x + (i ? -0.05 : 0.05), deck, r.z[1]], 0.05, m),
    ),
    ...steps(r.z[0] + 0.1, r.z[1] - 0.1, 0.28).flatMap(([z]) =>
      beam([r.x[0] + 0.05, deck, z], [r.x[1] - 0.05, deck, z], 0.03, dark(m)),
    ),
  ];
}
/** A bed of boards with a high head, low posts, a mattress and a blanket. */
export function boardBed(r, c, { blanket = 0xa56a72 } = {}) {
  const wood = c.find((v) => v >> 16 > (v & 255) * 1.15 && v !== blanket) ?? 0x8c7a5c;
  const y = r.y[0];
  const h = size(r.y);
  const double = size(r.x) > 1.6;
  return [
    ...block(r.x, [y, y + h], [r.z[0], r.z[0] + 0.07], wood),
    ...block(r.x, [y + h * 0.18, y + h * 0.62], [r.z[1] - 0.07, r.z[1]], wood),
    ...r.x.flatMap((x, i) => {
      const s = i ? [x - 0.09, x] : [x, x + 0.09];
      return [
        ...block(s, [y, y + h], [r.z[0], r.z[0] + 0.11], dark(wood, 0.1)),
        ...block(s, [y, y + h * 0.72], [r.z[1] - 0.11, r.z[1]], dark(wood, 0.1)),
        ...block(s, [y + h * 0.2, y + h * 0.4], inset(r.z, 0.08), wood),
      ];
    }),
    ...block(inset(r.x, 0.07), [y + h * 0.3, y + h * 0.52], inset(r.z, 0.09), 0xb3b8b6),
    ...block(
      inset(r.x, 0.05),
      [y + h * 0.42, y + h * 0.57],
      [at(r.z, 0.3), r.z[1] - 0.08],
      blanket,
      { top: { x: inset(r.x, 0.09) } },
    ),
    ...block(
      inset(r.x, 0.06),
      [y + h * 0.57, y + h * 0.6],
      [at(r.z, 0.27), at(r.z, 0.36)],
      light(blanket, 0.3),
    ),
    ...(double ? [0.27, 0.73] : [0.5]).flatMap((t) =>
      block(
        [at(r.x, t) - (double ? 0.32 : 0.28), at(r.x, t) + (double ? 0.32 : 0.28)],
        [y + h * 0.52, y + h * 0.64],
        [r.z[0] + 0.12, r.z[0] + 0.48],
        0xc6cdd0,
      ),
    ),
  ];
}
/** A mattress with its covers, thrown half open. */
export const looseBed = (r, c, { blanket, double = false } = {}) => {
  const y = r.y[0];
  const h = size(r.y);
  return [
    ...block(r.x, [y, y + h * 0.42], r.z, 0x9fa3a4),
    ...block(inset(r.x, 0.03), [y + h * 0.42, y + h * 0.66], inset(r.z, 0.03), 0xb0b4b4),
    ...block(
      [r.x[0] - 0.01, r.x[1] - size(r.x) * 0.08],
      [y + h * 0.5, y + h * 0.78],
      [at(r.z, 0.33), r.z[1]],
      blanket ?? c[0],
    ),
    ...block(
      [r.x[0], r.x[1] - size(r.x) * 0.2],
      [y + h * 0.72, y + h * 0.86],
      [at(r.z, 0.28), at(r.z, 0.42)],
      light(blanket ?? c[0], 0.18),
    ),
    ...(double ? [0.26, 0.74] : [0.5]).flatMap((t) =>
      block(
        [at(r.x, t) - 0.3, at(r.x, t) + 0.3],
        [y + h * 0.66, y + h],
        [r.z[0] + 0.08, r.z[0] + 0.46],
        0xc3c9cc,
        { top: { x: [at(r.x, t) - 0.24, at(r.x, t) + 0.24] } },
      ),
    ),
  ];
};
/** A blanket over a bed, with an edge that hangs down in front. */
export const bedCover = (r, c) => {
  const y = at(r.y, 0.72);
  return [
    ...block(r.x, [y, r.y[1] - 0.03], [r.z[0], at(r.z, 0.86)], c[0]),
    ...steps(r.x[0], r.x[1], 0.26).flatMap(([a, b], i) =>
      block(
        [a, b],
        [at(r.y, i % 2 ? 0.04 : 0.16), r.y[1] - (i % 2 ? 0 : 0.03)],
        [at(r.z, i % 2 ? 0.84 : 0.8), at(r.z, i % 2 ? 1 : 0.94)],
        i % 2 ? c[0] : light(c[0], 0.07),
      ),
    ),
    ...[0.2, 0.55].flatMap((t, i) =>
      beam(
        [at(r.x, 0.1), r.y[1] - 0.03, at(r.z, t)],
        [at(r.x, 0.9), r.y[1] - 0.03, at(r.z, t + 0.12)],
        0.12,
        i ? dark(c[0], 0.06) : light(c[0], 0.06),
        0.03,
      ),
    ),
  ];
};
/** A wooden bench with a back, arms and a flat cushion. */
export const cushionBench = (r, c, levels, { cushion = 0x9aa3b8 } = {}) => {
  const wood = c[0];
  const seat = at(r.y, 0.36);
  const p = 0.08;
  return [
    ...r.x.flatMap((x, i) => {
      const s = i ? [x - p, x] : [x, x + p];
      return [
        ...block(s, r.y, [r.z[0], r.z[0] + p], wood),
        ...block(s, [r.y[0], at(r.y, 0.62)], [r.z[1] - p, r.z[1]], wood),
        ...block(s, [at(r.y, 0.58), at(r.y, 0.63)], r.z, light(wood)),
      ];
    }),
    ...block(inset(r.x, p), [seat - 0.1, seat - 0.03], inset(r.z, 0.03), light(wood, 0.06)),
    ...block(inset(r.x, p), [at(r.y, 0.6), r.y[1] - 0.03], [r.z[0] + 0.02, r.z[0] + 0.06], wood),
    ...block(inset(r.x, p), [r.y[1] - 0.09, r.y[1] - 0.01], [r.z[0], r.z[0] + p], light(wood)),
    ...block(
      inset(r.x, p + 0.02),
      [seat - 0.03, seat + 0.05],
      [r.z[0] + 0.1, r.z[1] - 0.03],
      cushion,
      { top: { x: inset(r.x, p + 0.05), z: [r.z[0] + 0.12, r.z[1] - 0.06] } },
    ),
  ];
};
/** A long church pew with panels at its ends. */
export const pew = lengthwise((r, c) => {
  const w = c[0];
  return [
    ...r.x.flatMap((x, i) =>
      wall(
        'x',
        i ? [x - 0.07, x] : [x, x + 0.07],
        [
          [r.z[0], r.y[0]],
          [r.z[1], r.y[0]],
          [r.z[1], at(r.y, 0.62)],
          [at(r.z, 0.4), at(r.y, 0.74)],
          [at(r.z, 0.28), r.y[1]],
          [r.z[0], r.y[1]],
        ],
        dark(w, 0.1),
      ),
    ),
    ...block(
      inset(r.x, 0.07),
      [at(r.y, 0.5), at(r.y, 0.56)],
      [at(r.z, 0.12), r.z[1] - 0.03],
      light(w),
    ),
    ...block(inset(r.x, 0.07), [at(r.y, 0.5), r.y[1] - 0.02], [at(r.z, 0.08), at(r.z, 0.16)], w),
    ...block(inset(r.x, 0.07), [r.y[0], at(r.y, 0.5)], [at(r.z, 0.3), at(r.z, 0.36)], dark(w, 0.2)),
  ];
});
/** A seat of a plane or a helicopter: a shell on rails with a head rest. */
export const cabinSeat = (r, c, { rest = false } = {}) => {
  const seat = at(r.y, 0.4);
  return [
    ...[0.2, 0.72].flatMap((t) =>
      block(
        [at(r.x, t), at(r.x, t + 0.08)],
        [r.y[0], seat - 0.06],
        inset(r.z, size(r.z) * 0.12),
        0x6d7072,
      ),
    ),
    ...block(inset(r.x, 0.03), [seat - 0.1, seat + 0.06], [at(r.z, 0.22), r.z[1]], c[0], {
      top: { x: inset(r.x, 0.07) },
    }),
    ...between(
      [
        [at(r.x, 0.06), seat, at(r.z, 0.14)],
        [at(r.x, 0.94), seat, at(r.z, 0.14)],
        [at(r.x, 0.94), seat, at(r.z, 0.34)],
        [at(r.x, 0.06), seat, at(r.z, 0.34)],
      ],
      [
        [at(r.x, 0.14), at(r.y, 0.86), r.z[0]],
        [at(r.x, 0.86), at(r.y, 0.86), r.z[0]],
        [at(r.x, 0.86), at(r.y, 0.86), at(r.z, 0.16)],
        [at(r.x, 0.14), at(r.y, 0.86), at(r.z, 0.16)],
      ],
      { sides: light(c[0], 0.06) },
    ),
    ...block(
      [at(r.x, 0.28), at(r.x, 0.72)],
      [at(r.y, 0.86), r.y[1]],
      [r.z[0], at(r.z, 0.14)],
      dark(c[0], 0.12),
    ),
    ...(rest
      ? r.x.flatMap((x, i) =>
          block(
            i ? [x - 0.04, x] : [x, x + 0.04],
            [seat + 0.12, seat + 0.17],
            [at(r.z, 0.2), at(r.z, 0.85)],
            dark(c[0], 0.2),
          ),
        )
      : []),
  ];
};
/** One side of a booth: a padded bench on a base. */
export const boothSeat = (r, c, { corner = false } = {}) => [
  ...block(r.x, [r.y[0], at(r.y, 0.28)], inset(r.z, 0.02), 0x767879),
  ...block(r.x, [at(r.y, 0.28), at(r.y, 0.44)], r.z, c[0]),
  ...block(r.x, [at(r.y, 0.44), r.y[1]], [r.z[0], at(r.z, 0.28)], light(c[0], 0.05), {
    top: { z: [r.z[0], at(r.z, 0.18)] },
  }),
  ...(corner
    ? block([r.x[0], at(r.x, 0.28)], [at(r.y, 0.44), r.y[1]], r.z, light(c[0], 0.05))
    : block(
        inset(r.x, 0.05),
        [at(r.y, 0.44), at(r.y, 0.47)],
        [at(r.z, 0.34), r.z[1] - 0.04],
        0xa4584c,
      )),
];
/** A table top on one leg with a wide foot. */
export const footTable = (r, c) => [
  ...block(r.x, [r.y[1] - 0.06, r.y[1]], r.z, c[0]),
  ...block(
    [mid(r.x) - 0.06, mid(r.x) + 0.06],
    [r.y[0] + 0.05, r.y[1] - 0.06],
    [mid(r.z) - 0.06, mid(r.z) + 0.06],
    0x77797b,
  ),
  ...block(
    [mid(r.x) - 0.25, mid(r.x) + 0.25],
    [r.y[0], r.y[0] + 0.05],
    [mid(r.z) - 0.25, mid(r.z) + 0.25],
    0x67696b,
  ),
];
/** A child's bed with bars. */
export const crib = lengthwise((r, c) => {
  const w = c[0];
  return [
    ...r.x.flatMap((x, i) =>
      r.z.flatMap((z, j) =>
        block(i ? [x - 0.06, x] : [x, x + 0.06], r.y, j ? [z - 0.06, z] : [z, z + 0.06], w),
      ),
    ),
    ...[at(r.y, 0.3), r.y[1] - 0.1].flatMap((y) => [
      ...r.z.flatMap((z, j) =>
        block(
          r.x,
          [y, y + 0.05],
          j ? [z - 0.045, z - 0.01] : [z + 0.01, z + 0.045],
          light(w, 0.06),
        ),
      ),
      ...r.x.flatMap((x, i) =>
        block(
          i ? [x - 0.045, x - 0.01] : [x + 0.01, x + 0.045],
          [y, y + 0.05],
          r.z,
          light(w, 0.06),
        ),
      ),
    ]),
    ...r.z.flatMap((z, j) =>
      steps(r.x[0] + 0.1, r.x[1] - 0.06, 0.13).flatMap(([x]) =>
        block(
          [x, x + 0.025],
          [at(r.y, 0.3), r.y[1] - 0.08],
          j ? [z - 0.035, z - 0.015] : [z + 0.015, z + 0.035],
          w,
        ),
      ),
    ),
    ...block(inset(r.x, 0.05), [at(r.y, 0.26), at(r.y, 0.3)], inset(r.z, 0.05), dark(w, 0.12)),
  ];
});
export const pad = (r, c) =>
  block(r.x, r.y, r.z, c[0], {
    top: { x: inset(r.x, size(r.x) * 0.05), z: inset(r.z, size(r.z) * 0.06) },
    lid: light(c[0], 0.08),
  });

// --- Kitchens and bathrooms ---
/** A row of kitchen cupboards that are open in front, under a worktop; `sink` cuts a basin with a tap into it. */
export const counter = (r, c, { sink = false, top = light(c[0], 0.2), high } = {}) => {
  const y1 = high ?? (sink ? r.y[0] + size(r.y) * 0.72 : r.y[1]);
  const count = Math.max(2, Math.round(size(r.x) / 0.75));
  const s = [mid(r.x) - 0.36, mid(r.x) + 0.36];
  const steel = 0xa3a9ac;
  return [
    ...block(inset(r.x, 0.02), [r.y[0], y1 - 0.06], [r.z[0], r.z[0] + 0.03], dark(c[0], 0.2)),
    ...Array.from({ length: count + 1 }, (_, i) => at(inset(r.x, 0.04), i / count)).flatMap((x) =>
      block([x - 0.02, x + 0.02], [r.y[0], y1 - 0.06], [r.z[0], r.z[1] - 0.05], c[0]),
    ),
    ...block(inset(r.x, 0.03), [r.y[0], r.y[0] + 0.1], [r.z[0], r.z[1] - 0.08], dark(c[0], 0.25)),
    ...block(
      inset(r.x, 0.03),
      [r.y[0] + 0.1, r.y[0] + 0.13],
      [r.z[0], r.z[1] - 0.05],
      light(c[0], 0.05),
    ),
    ...block(
      inset(r.x, 0.03),
      [mid([r.y[0], y1]), mid([r.y[0], y1]) + 0.03],
      [r.z[0], at(r.z, 0.7)],
      light(c[0], 0.05),
    ),
    ...(sink
      ? [
          ...block([r.x[0], s[0]], [y1 - 0.06, y1], r.z, top),
          ...block([s[1], r.x[1]], [y1 - 0.06, y1], r.z, top),
          ...block(s, [y1 - 0.06, y1], [r.z[0], at(r.z, 0.18)], top),
          ...block(s, [y1 - 0.06, y1], [at(r.z, 0.82), r.z[1]], top),
          ...block(s, [y1 - 0.24, y1 - 0.2], [at(r.z, 0.18), at(r.z, 0.82)], steel),
          ...s.flatMap((x, i) =>
            block(
              i ? [x - 0.02, x] : [x, x + 0.02],
              [y1 - 0.22, y1 + 0.01],
              [at(r.z, 0.18), at(r.z, 0.82)],
              steel,
            ),
          ),
          ...rod([mid(s), y1, at(r.z, 0.12)], [mid(s), y1 + 0.26, at(r.z, 0.12)], 0.02, 0x85898c),
          ...rod(
            [mid(s), y1 + 0.26, at(r.z, 0.12)],
            [mid(s), y1 + 0.22, at(r.z, 0.46)],
            0.02,
            0x85898c,
          ),
          ...[-0.12, 0.12].flatMap((d) =>
            block(
              [mid(s) + d - 0.03, mid(s) + d + 0.03],
              [y1, y1 + 0.06],
              [at(r.z, 0.08), at(r.z, 0.15)],
              0x85898c,
            ),
          ),
        ]
      : block(r.x, [y1 - 0.06, y1], r.z, top)),
  ];
};
/** Two rows of cupboards that meet in a corner at -x and -z. */
export const cornerCounter = (r, c, { outer = false, ...options } = {}) => {
  const deep = Math.min(0.95, size(r.z) * 0.45);
  const one = (room, by, more) => facing(by, room, (q) => counter(q, c, { ...options, ...more }));
  return [
    ...one({ x: r.x, y: r.y, z: [r.z[0], r.z[0] + deep] }, outer ? 2 : 0),
    ...one(
      { x: [r.x[0], r.x[0] + deep], y: r.y, z: [r.z[0] + deep - 0.05, r.z[1]] },
      outer ? 3 : 1,
      { sink: false, high: r.y[0] + size(r.y) * (options.sink ? 0.72 : 1) },
    ),
  ];
};
/** A cooker with four plates; `high` adds the plate rack behind of an old stove. */
export const cooker = (r, c, { high = false } = {}) => {
  const top = high ? at(r.y, 0.56) : r.y[1] - 0.12;
  const front = r.z[1];
  return [
    ...(high
      ? r.x.flatMap((x, i) =>
          r.z.flatMap((z, j) =>
            block(
              i ? [x - 0.06, x] : [x, x + 0.06],
              [r.y[0], at(r.y, 0.24)],
              j ? [z - 0.06, z] : [z, z + 0.06],
              dark(c[0], 0.1),
            ),
          ),
        )
      : []),
    ...block(r.x, [high ? at(r.y, 0.22) : r.y[0], top], [r.z[0], front - 0.03], c[0], {
      lid: light(c[0]),
    }),
    ...block(
      [at(r.x, 0.1), at(r.x, 0.9)],
      [at([r.y[0], top], high ? 0.5 : 0.18), at([r.y[0], top], 0.78)],
      [front - 0.03, front - 0.01],
      dark(c[0], 0.3),
    ),
    ...block(
      [at(r.x, 0.18), at(r.x, 0.82)],
      [at([r.y[0], top], 0.81), at([r.y[0], top], 0.84)],
      [front - 0.02, front + 0.02],
      0x8f9496,
    ),
    ...[0.18, 0.39, 0.61, 0.82].flatMap((t) =>
      block(
        [at(r.x, t) - 0.025, at(r.x, t) + 0.025],
        [at([r.y[0], top], 0.89), at([r.y[0], top], 0.95)],
        [front - 0.03, front],
        0x3a3d40,
      ),
    ),
    ...[0.28, 0.72].flatMap((u) =>
      [0.3, 0.7].flatMap((v) =>
        between(
          ring(8, top, 0.12, 0, [at(r.x, u), at(r.z, v)]),
          ring(8, top + 0.02, 0.12, 0, [at(r.x, u), at(r.z, v)]),
          { sides: 0x2f3234 },
        ),
      ),
    ),
    ...block(r.x, [top, r.y[1]], [r.z[0], r.z[0] + 0.05], c[0]),
    ...(high
      ? [
          ...block(r.x, [at(r.y, 0.84), at(r.y, 0.87)], [r.z[0], at(r.z, 0.36)], light(c[0])),
          ...[0.3, 0.7].flatMap((t) =>
            block(
              [at(r.x, t) - 0.12, at(r.x, t) + 0.12],
              [at(r.y, 0.64), at(r.y, 0.78)],
              [r.z[0] + 0.05, r.z[0] + 0.07],
              dark(c[0], 0.25),
            ),
          ),
        ]
      : []),
  ];
};
/** A washing machine or a dryer: a white box with a panel behind; `open` shows the drum. */
export const washer = (r, c, { open = false } = {}) => {
  const top = at(r.y, 0.86);
  return [
    ...block(r.x, [r.y[0], top], r.z, c[0], { lid: light(c[0]) }),
    ...block(r.x, [top, r.y[1]], [r.z[0], at(r.z, 0.16)], light(c[0], 0.05), {
      top: { z: [r.z[0], at(r.z, 0.1)] },
    }),
    ...[0.2, 0.36, 0.8].flatMap((t) =>
      block(
        [at(r.x, t) - 0.04, at(r.x, t) + 0.04],
        [at([top, r.y[1]], 0.3), at([top, r.y[1]], 0.8)],
        [at(r.z, 0.14), at(r.z, 0.19)],
        0x55595c,
      ),
    ),
    ...(open
      ? block(
          inset(r.x, size(r.x) * 0.18),
          [top, top + 0.01],
          [at(r.z, 0.3), at(r.z, 0.85)],
          0x3c4043,
        )
      : block(
          [at(r.x, 0.2), at(r.x, 0.8)],
          [at(r.y, 0.3), at(r.y, 0.72)],
          [r.z[1], r.z[1] + 0.015],
          dark(c[0], 0.12),
        )),
  ];
};
/** A bath tub with a round edge: on feet, or closed down to the floor. */
export const bathTub = lengthwise((r, c, { feet = false } = {}) => {
  const loop = (k, y, by = 0) =>
    [
      [-1, -0.55],
      [-0.8, -1],
      [0.8, -1],
      [1, -0.55],
      [1, 0.55],
      [0.8, 1],
      [-0.8, 1],
      [-1, 0.55],
    ].map(([u, v]) => [
      mid(r.x) + (u * size(r.x) * k) / 2 - Math.sign(u) * by,
      y,
      mid(r.z) + (v * size(r.z) * k) / 2 - Math.sign(v) * by,
    ]);
  const foot = feet ? r.y[0] + 0.14 : r.y[0];
  const deep = at(r.y, 0.3);
  const top = r.y[1] - 0.02;
  const [outer, rim] = [loop(1, top), loop(1, top, 0.09)];
  const floor = loop(0.72, deep);
  return [
    ...between(loop(feet ? 0.74 : 0.94, foot), outer, { sides: c[0], lid: c[0] }).filter(
      ({ p }) => !p.every(([, y]) => Math.abs(y - top) < 1e-6),
    ),
    ...outer.flatMap((p, i) => {
      const j = (i + 1) % 8;
      return [
        ...between(
          [p, outer[j], rim[j], rim[i]],
          [p, outer[j], rim[j], rim[i]].map(([x, y, z]) => [x, y + 0.03, z]),
          { sides: light(c[0], 0.2) },
        ),
        ...between(
          [floor[i], floor[j], rim[j], rim[i]],
          [floor[i], floor[j], rim[j], rim[i]].map(([x, y, z]) => [
            x * 0.985 + mid(r.x) * 0.015,
            y,
            z * 0.985 + mid(r.z) * 0.015,
          ]),
          { sides: dark(c[0], 0.14) },
        ),
      ];
    }),
    ...between(
      floor.map(([x, y, z]) => [x, y - 0.02, z]),
      floor,
      { sides: dark(c[0], 0.2) },
    ),
    ...(feet
      ? [-1, 1].flatMap((u) =>
          [-1, 1].flatMap((v) =>
            beam(
              [mid(r.x) + u * size(r.x) * 0.3, r.y[0], mid(r.z) + v * size(r.z) * 0.34],
              [mid(r.x) + u * size(r.x) * 0.27, foot + 0.05, mid(r.z) + v * size(r.z) * 0.27],
              0.07,
              0x7d7a74,
            ),
          ),
        )
      : []),
    ...rod([r.x[0] + 0.1, top, mid(r.z)], [r.x[0] + 0.1, top + 0.14, mid(r.z)], 0.02, 0x8b9092),
    ...rod(
      [r.x[0] + 0.1, top + 0.14, mid(r.z)],
      [r.x[0] + 0.26, top + 0.11, mid(r.z)],
      0.02,
      0x8b9092,
    ),
  ];
});
/** A shower in a corner, with a tray and glass on its open sides. */
/** The frame of a pane of glass, from one spot `[x, z]` to another. Glass is clear, so only its frame is drawn. */
const showerPane = ([x0, z0], [x1, z1], y) => [
  ...[y[0] + 0.03, y[1] - 0.03].flatMap((h) => beam([x0, h, z0], [x1, h, z1], 0.06, 0x9aa1a5)),
  ...[
    [x0, z0],
    [x1, z1],
  ].flatMap(([x, z]) => beam([x, y[0], z], [x, y[1], z], 0.05, 0x9aa1a5)),
];
/** The door of a shower cabin, across the cut corner of its tray. */
export const showerDoor = (r) => showerPane([r.x[0], r.z[1]], [r.x[1], r.z[0]], r.y);
/** A shower cabin in the corner of a room: a tray with glass on two sides, and the corner between them open for the door. */
export const showerCabin = (r) => {
  const [x, z] = [r.x[0] + size(r.x) * 0.45, r.z[0] + size(r.z) * 0.45];
  const [right, front] = [r.x[1] - 0.03, r.z[1] - 0.03];
  const rim = [
    [r.x[0], r.z[0]],
    [r.x[0], r.z[1]],
    [x, r.z[1]],
    [r.x[1], z],
    [r.x[1], r.z[0]],
  ];
  const ring = (y) => rim.map(([a, b]) => [a, y, b]);
  const y = [r.y[0] + 0.12, r.y[1]];
  return [
    ...between(ring(r.y[0]), ring(y[0]), { sides: 0xb3b9bc, lid: 0x8d9497 }),
    ...showerPane([r.x[0], front], [x, front], y),
    ...showerPane([right, r.z[0]], [right, z], y),
    ...rod(
      [r.x[0] + 0.05, at(r.y, 0.45), mid(r.z)],
      [r.x[0] + 0.05, at(r.y, 0.88), mid(r.z)],
      0.015,
      0x7f8588,
    ),
    ...rod(
      [r.x[0] + 0.05, at(r.y, 0.88), mid(r.z)],
      [r.x[0] + 0.24, at(r.y, 0.86), mid(r.z)],
      0.03,
      0x7f8588,
    ),
  ];
};
/** A basin on a wall with its pipes. */
export const pipeSink = (r, c) => {
  const y = at(r.y, 0.5);
  return [
    ...block([at(r.x, 0.12), at(r.x, 0.88)], [y - 0.12, y], [at(r.z, 0.2), r.z[1]], c[0], {
      lid: dark(c[0], 0.22),
    }),
    ...[0.12, 0.84].flatMap((t) =>
      block([at(r.x, t), at(r.x, t) + 0.03], [y, y + 0.03], [at(r.z, 0.2), r.z[1]], light(c[0])),
    ),
    ...[0.3, 0.5, 0.72].flatMap((t) =>
      rod(
        [at(r.x, t), r.y[0], r.z[0] + 0.05],
        [at(r.x, t), t === 0.5 ? y : r.y[1], r.z[0] + 0.05],
        0.022,
        0x7c8285,
      ),
    ),
    ...rod(
      [at(r.x, 0.5), y + 0.16, r.z[0] + 0.05],
      [at(r.x, 0.5), y + 0.14, at(r.z, 0.55)],
      0.02,
      0x8f9598,
    ),
  ];
};
/** A steel toilet of a cell, with the basin on its back. */
export const cellToilet = (r, c) => [
  ...between(
    ring(8, r.y[0], size(r.x) * 0.24, 0, [mid(r.x), at(r.z, 0.55)]),
    ring(8, at(r.y, 0.5), size(r.x) * 0.42, 0, [mid(r.x), at(r.z, 0.64)]),
    { sides: c[0] },
  ),
  ...between(
    ring(8, at(r.y, 0.5), size(r.x) * 0.47, 0, [mid(r.x), at(r.z, 0.66)]),
    ring(8, at(r.y, 0.56), size(r.x) * 0.47, 0, [mid(r.x), at(r.z, 0.66)]),
    { sides: light(c[0]), lid: dark(c[0], 0.4) },
  ),
  ...block(inset(r.x, size(r.x) * 0.08), [r.y[0], r.y[1]], [r.z[0], at(r.z, 0.3)], c[0], {
    lid: light(c[0]),
  }),
];
/** A partition of a wash room: a panel above the floor on a post. */
export const stallPanel = (r, c) => {
  const isX = longX(r);
  const u = isX ? r.x : r.z;
  const v = isX ? r.z : r.x;
  const d = [mid(v) - 0.02, mid(v) + 0.02];
  const put = (a, y, b, color) => (isX ? block(a, y, b, color) : block(b, y, a, color));
  const isTall = size(r.y) > 2.5;
  return [
    ...put(u, [r.y[0] + 0.25, isTall ? r.y[1] - 0.45 : r.y[1]], d, c[0]),
    ...put([u[0], u[0] + 0.05], r.y, [d[0] - 0.01, d[1] + 0.01], 0x7e8488),
    ...(isTall ? put(u, [r.y[1] - 0.06, r.y[1]], d, 0x7e8488) : []),
  ];
};

// --- Cupboards and boxes ---
/** Open shelves in a box with a top that stands out; the uprights are at a distance of about `every`. */
export const openCase = (r, c, { every = 0.95, rows, foot = 0.08 } = {}) => {
  const x = inset(r.x, 0.03);
  const z = [r.z[0], r.z[1] - 0.03];
  const count = Math.max(1, Math.round(size(x) / every));
  const n = rows ?? Math.max(2, Math.round(size(r.y) / 0.42));
  const p = 0.035;
  return [
    ...block(x, [r.y[0], r.y[1] - 0.04], [z[0], z[0] + 0.02], dark(c[0], 0.22)),
    ...Array.from({ length: count + 1 }, (_, i) => x[0] + ((size(x) - p) * i) / count).flatMap(
      (a) => block([a, a + p], [r.y[0], r.y[1] - 0.04], z, c[0]),
    ),
    ...block(x, [r.y[0], r.y[0] + foot], [z[0], z[1] - 0.03], dark(c[0], 0.15)),
    ...Array.from(
      { length: n },
      (_, i) => r.y[0] + foot + ((size(r.y) - foot - 0.04) * i) / n,
    ).flatMap((y) => block(x, [y, y + 0.025], [z[0], z[1] - 0.01], light(c[0], 0.05))),
    ...block(r.x, [r.y[1] - 0.045, r.y[1]], r.z, light(c[0], 0.1)),
  ];
};
/** Two such cases that meet in a corner. */
export const cornerCase = (r, c) => {
  const deep = Math.min(0.8, Math.min(size(r.x), size(r.z)) * 0.42);
  return [
    ...openCase({ x: r.x, y: r.y, z: [r.z[0], r.z[0] + deep] }, c, { rows: 2 }),
    ...facing(1, { x: [r.x[0], r.x[0] + deep], y: r.y, z: [r.z[0] + deep, r.z[1]] }, (q) =>
      openCase(q, c, { rows: 2 }),
    ),
  ];
};
/** A cabinet of steel with doors or drawers: `wheels` lifts it, `rows` counts the drawers. */
export const steelCase = (r, c, { rows = 0, wheels = false, doors = 1 } = {}) => {
  const foot = r.y[0] + (wheels ? 0.12 : 0.02);
  const line = dark(c[0], 0.35);
  const front = r.z[1];
  return [
    ...block(r.x, [foot, r.y[1]], [r.z[0], front - 0.02], c[0], { lid: light(c[0]) }),
    ...(wheels
      ? r.x.flatMap((x, i) =>
          r.z.flatMap((z, j) =>
            tube(
              [x + (i ? -0.12 : 0.06), r.y[0] + 0.06, z + (j ? -0.08 : 0.08)],
              [x + (i ? -0.06 : 0.12), r.y[0] + 0.06, z + (j ? -0.08 : 0.08)],
              0.06,
              0.06,
              7,
              0x2c2e30,
            ),
          ),
        )
      : []),
    ...(rows
      ? Array.from({ length: rows }, (_, i) => [
          at([foot, r.y[1]], (i + 0.06) / rows),
          at([foot, r.y[1]], (i + 0.94) / rows),
        ]).flatMap((y) => [
          ...block(inset(r.x, 0.03), y, [front - 0.02, front], light(c[0], 0.05)),
          ...block(
            [at(r.x, 0.25), at(r.x, 0.75)],
            [y[1] - 0.05, y[1] - 0.03],
            [front, front + 0.02],
            line,
          ),
        ])
      : Array.from({ length: doors }, (_, i) => [
          at(r.x, (i + 0.05) / doors),
          at(r.x, (i + 0.95) / doors),
        ]).flatMap((x) => [
          ...block(x, inset([foot, r.y[1]], 0.04), [front - 0.02, front], light(c[0], 0.05)),
          ...block(
            [x[1] - 0.07, x[1] - 0.04],
            [at(r.y, 0.45), at(r.y, 0.6)],
            [front, front + 0.02],
            line,
          ),
        ])),
  ];
};
/** A steel cupboard around a corner. */
export const cornerSteel = (r, c) => {
  const deep = Math.min(size(r.x), size(r.z)) * 0.42;
  return [
    ...steelCase({ x: r.x, y: r.y, z: [r.z[0], r.z[0] + deep] }, c, { doors: 2 }),
    ...facing(1, { x: [r.x[0], r.x[0] + deep], y: r.y, z: [r.z[0] + deep, r.z[1]] }, (q) =>
      steelCase(q, c, { doors: 2 }),
    ),
  ];
};
/** A locker for guns, open in front, with a notch for each barrel. */
export const gunLocker = (r, c) => [
  ...cabinet(r, c, [], { top: true }),
  ...block(
    inset(r.x, 0.05),
    [at(r.y, 0.62), at(r.y, 0.65)],
    [r.z[0] + 0.03, at(r.z, 0.6)],
    light(c[0]),
  ),
  ...block(
    inset(r.x, 0.05),
    [at(r.y, 0.86), at(r.y, 0.88)],
    [r.z[0] + 0.03, r.z[1] - 0.06],
    light(c[0]),
  ),
  ...[0.35, 0.65].flatMap((t) =>
    beam(
      [at(r.x, t), at(r.y, 0.1), at(r.z, 0.5)],
      [at(r.x, t), at(r.y, 0.62), at(r.z, 0.35)],
      0.03,
      dark(c[0], 0.35),
    ),
  ),
];
/** Small doors of a bank vault. */
export const depositBoxes = (r, c) => [
  ...block(r.x, r.y, [r.z[0], r.z[1] - 0.05], dark(c[0], 0.4)),
  ...Array.from({ length: 5 }, (_, i) => i).flatMap((i) =>
    Array.from({ length: 4 }, (_, j) => j).flatMap((j) =>
      (i * 7 + j * 3) % 5 === 1
        ? []
        : block(
            [at(r.x, i / 5) + 0.015, at(r.x, (i + 1) / 5) - 0.015],
            [at(r.y, j / 4) + 0.015, at(r.y, (j + 1) / 4) - 0.015],
            [r.z[1] - 0.05, r.z[1]],
            (i + j) % 2 ? c[0] : light(c[0], 0.08),
          ),
    ),
  ),
];
/** A fridge with two doors, or a small one. */
export const icebox = (r, c, { small = false } = {}) => [
  ...block(r.x, r.y, [r.z[0], r.z[1] - 0.05], c[0]),
  ...(small
    ? [[0.02, 0.98]]
    : [
        [0.02, 0.66],
        [0.68, 0.99],
      ]
  ).flatMap(([a, b]) => [
    ...block(r.x, [at(r.y, a), at(r.y, b)], [r.z[1] - 0.045, r.z[1]], light(c[0], 0.08)),
    ...block(
      [at(r.x, 0.08), at(r.x, 0.13)],
      [at(r.y, a + (b - a) * 0.35), at(r.y, a + (b - a) * 0.65)],
      [r.z[1], r.z[1] + 0.03],
      0x8a8f92,
    ),
  ]),
];
/** A tall clock with a door for its pendulum. */
export const tallClock = (r, c) => {
  const w = c[0];
  return [
    ...block(r.x, [r.y[0], at(r.y, 0.18)], r.z, w),
    ...block(
      inset(r.x, size(r.x) * 0.16),
      [at(r.y, 0.18), at(r.y, 0.74)],
      inset(r.z, size(r.z) * 0.12),
      dark(w, 0.08),
    ),
    ...block(
      inset(r.x, size(r.x) * 0.27),
      [at(r.y, 0.22), at(r.y, 0.7)],
      [at(r.z, 0.86), at(r.z, 0.92)],
      0x37393a,
    ),
    ...block(
      inset(r.x, size(r.x) * 0.05),
      [at(r.y, 0.74), at(r.y, 0.93)],
      inset(r.z, size(r.z) * 0.05),
      w,
    ),
    ...wall(
      'z',
      [at(r.z, 0.93), at(r.z, 0.98)],
      ring(10, 0, size(r.x) * 0.3).map(([a, , b]) => [mid(r.x) + a, at(r.y, 0.835) + b]),
      0xc9c4b0,
    ),
    ...block(r.x, [at(r.y, 0.93), r.y[1]], r.z, light(w), {
      top: { x: inset(r.x, size(r.x) * 0.2) },
    }),
  ];
};
export const piano = (r, c) => [
  ...block(r.x, r.y, [r.z[0], at(r.z, 0.55)], c[0], { lid: light(c[0]) }),
  ...block(r.x, [at(r.y, 0.42), at(r.y, 0.53)], [at(r.z, 0.55), at(r.z, 0.97)], light(c[0], 0.05)),
  ...block(
    inset(r.x, 0.09),
    [at(r.y, 0.53), at(r.y, 0.55)],
    [at(r.z, 0.62), at(r.z, 0.95)],
    0xd6d6cc,
  ),
  ...steps(r.x[0] + 0.12, r.x[1] - 0.12, 0.085).flatMap(([x], i) =>
    i % 7 === 2 || i % 7 === 6
      ? []
      : block(
          [x + 0.04, x + 0.075],
          [at(r.y, 0.55), at(r.y, 0.565)],
          [at(r.z, 0.62), at(r.z, 0.82)],
          0x222426,
        ),
  ),
  ...r.x.flatMap((x, i) => [
    ...block(
      i ? [x - 0.07, x] : [x, x + 0.07],
      [at(r.y, 0.42), at(r.y, 0.62)],
      [at(r.z, 0.55), r.z[1]],
      c[0],
    ),
    ...block(
      i ? [x - 0.07, x] : [x, x + 0.07],
      [r.y[0], at(r.y, 0.42)],
      [at(r.z, 0.86), at(r.z, 0.96)],
      dark(c[0], 0.1),
    ),
  ]),
  ...block(
    [at(r.x, 0.25), at(r.x, 0.75)],
    [at(r.y, 0.66), at(r.y, 0.9)],
    [at(r.z, 0.55), at(r.z, 0.58)],
    dark(c[0], 0.12),
  ),
];
/** A desk of a speaker. */
export const podium = (r, c) => [
  ...block(r.x, [r.y[0], at(r.y, 0.08)], r.z, dark(c[0], 0.12)),
  ...block(
    inset(r.x, size(r.x) * 0.18),
    [at(r.y, 0.08), at(r.y, 0.82)],
    inset(r.z, size(r.z) * 0.16),
    c[0],
  ),
  ...between(
    [
      [r.x[0], at(r.y, 0.8), r.z[0]],
      [r.x[1], at(r.y, 0.8), r.z[0]],
      [r.x[1], at(r.y, 0.8), r.z[1]],
      [r.x[0], at(r.y, 0.8), r.z[1]],
    ],
    [
      [r.x[0], at(r.y, 0.88), r.z[0]],
      [r.x[1], at(r.y, 0.88), r.z[0]],
      [r.x[1], r.y[1], r.z[1]],
      [r.x[0], r.y[1], r.z[1]],
    ],
    { sides: light(c[0]) },
  ),
];
/** A black board, alone or on a stand. */
export const blackboard = (r, c, { stand = false } = {}) => {
  const isX = longX(r);
  const u = isX ? r.x : r.z;
  const v = isX ? r.z : r.x;
  const put = (a, y, b, color) => (isX ? block(a, y, b, color) : block(b, y, a, color));
  if (stand)
    return [
      ...u.flatMap((x, i) => [
        ...put(
          i ? [x - 0.06, x] : [x, x + 0.06],
          [r.y[0] + 0.08, r.y[1]],
          [mid(v) - 0.03, mid(v) + 0.03],
          c[0],
        ),
        ...put(
          i ? [x - 0.07, x + 0.01] : [x - 0.01, x + 0.07],
          [r.y[0], r.y[0] + 0.08],
          v,
          dark(c[0], 0.1),
        ),
      ]),
      ...put(u, [at(r.y, 0.24), at(r.y, 0.28)], [mid(v) - 0.03, mid(v) + 0.03], c[0]),
    ];
  return [
    ...put(u, r.y, [mid(v) - 0.03, mid(v) + 0.02], 0x7a6450),
    ...put(inset(u, 0.06), inset(r.y, 0.06), v, 0x3a4143),
  ];
};

// --- Lamps, screens and small machines ---
/** A lamp on a pole with two shades that look different ways. */
export const twoLamps = (r, c) => {
  const p = [mid(r.x), mid(r.z)];
  const pole = 0x6f7376;
  const shade = (y, way) => {
    const a = [p[0], y, p[1]];
    const b = [
      p[0] + way * Math.max(0.12, size(r.x) * 0.3),
      y + 0.04,
      p[1] + way * Math.max(0.12, size(r.z) * 0.25),
    ];
    return [
      ...rod(a, b, 0.012, pole, 5),
      ...tube(b, [b[0] + way * 0.1, b[1] - 0.14, b[2] + way * 0.08], 0.05, 0.12, 8, c[0], {
        face: 0xd9d2b4,
      }),
    ];
  };
  return [
    ...between(ring(8, r.y[0], 0.17, 0, p), ring(8, r.y[0] + 0.04, 0.15, 0, p), { sides: pole }),
    ...rod([p[0], r.y[0], p[1]], [p[0], r.y[1] - 0.06, p[1]], 0.018, pole),
    ...shade(r.y[1] - 0.12, 1),
    ...shade(r.y[1] - 0.42, -1),
  ];
};
/** A lamp shade that hangs from the ceiling. */
export const hangingShade = (r, c) => {
  const p = [mid(r.x), mid(r.z)];
  const w = size(r.x) / 2;
  return [
    ...between(ring(10, r.y[0], w, 0, p), ring(10, at(r.y, 0.52), w * 0.4, 0, p), {
      sides: c[0],
      bottom: 0xd4cdb0,
    }),
    ...between(ring(10, at(r.y, 0.52), w * 0.26, 0, p), ring(10, r.y[1], w * 0.2, 0, p), {
      sides: 0xb9ad94,
    }),
  ];
};
/** The round foot or the arm that holds such a lamp. */
export const lampHolder = (r, c, { arm = false } = {}) => {
  const p = [mid(r.x), mid(r.z)];
  if (!arm)
    return [
      ...between(
        ring(8, r.y[1] - 0.05, size(r.x) * 0.48, 0, p),
        ring(8, r.y[1], size(r.x) * 0.36, 0, p),
        { sides: c[0] },
      ),
      ...rod([p[0], r.y[0], p[1]], [p[0], r.y[1] - 0.05, p[1]], 0.02, dark(c[0], 0.1)),
    ];
  const line = [
    [p[0], r.y[0], r.z[0] + 0.05],
    [p[0], at(r.y, 0.7), r.z[0] + 0.08],
    [p[0], r.y[1] - 0.03, mid(r.z)],
    [p[0], at(r.y, 0.75), r.z[1] - 0.05],
  ];
  return [
    ...line.slice(1).flatMap((q, i) => rod(line[i], q, 0.02, c[0])),
    ...tube(
      [p[0], r.y[0] + 0.05, r.z[0]],
      [p[0], r.y[0] + 0.05, r.z[0] + 0.03],
      0.08,
      0.08,
      8,
      c[0],
    ),
  ];
};
/** A desk lamp with a bent arm. */
export const armLamp = (r, c) => {
  const z = mid(r.z);
  const [a, b, d] = [
    [at(r.x, 0.3), r.y[0] + 0.03, z],
    [at(r.x, 0.12), at(r.y, 0.55), z],
    [at(r.x, 0.6), r.y[1] - 0.05, z],
  ];
  return [
    ...between(ring(8, r.y[0], 0.08, 0, [a[0], z]), ring(8, r.y[0] + 0.03, 0.07, 0, [a[0], z]), {
      sides: c[0],
    }),
    ...rod(a, b, 0.012, c[0]),
    ...rod(b, d, 0.012, c[0]),
    ...tube(d, [r.x[1] - 0.02, at(r.y, 0.76), z], 0.03, 0.08, 8, c[0], { face: 0xd4cdb0 }),
  ];
};
/** A box with a front plate, two round cones and a frame: a loudspeaker or a stereo. */
export const speaker = (r, c, { cones = 2 } = {}) => {
  const f = r.z[1];
  return [
    ...block(r.x, r.y, [r.z[0], f - 0.02], c[0], { lid: light(c[0]) }),
    ...block(inset(r.x, 0.015), inset(r.y, 0.015), [f - 0.02, f - 0.01], dark(c[0], 0.45)),
    ...Array.from({ length: cones }, (_, i) =>
      at(r.y, cones === 1 ? 0.5 : i ? 0.74 : 0.34),
    ).flatMap((y, i) =>
      wall(
        'z',
        [f - 0.01, f],
        ring(8, 0, size(r.x) * (i ? 0.16 : 0.3)).map(([a, , b]) => [mid(r.x) + a, y + b]),
        0x6d7173,
      ),
    ),
  ];
};
/** An old computer in one piece with its keyboard. */
export const oldComputer = (r, c) => [
  ...between(
    [
      [r.x[0], r.y[0] + 0.02, r.z[0]],
      [r.x[1], r.y[0] + 0.02, r.z[0]],
      [r.x[1], r.y[0] + 0.02, at(r.z, 0.66)],
      [r.x[0], r.y[0] + 0.02, at(r.z, 0.66)],
    ],
    [
      [at(r.x, 0.1), r.y[1], at(r.z, 0.08)],
      [at(r.x, 0.9), r.y[1], at(r.z, 0.08)],
      [at(r.x, 0.94), r.y[1], at(r.z, 0.54)],
      [at(r.x, 0.06), r.y[1], at(r.z, 0.54)],
    ],
    { sides: c[0], lid: light(c[0]) },
  ),
  ...plate(
    [at(r.x, 0.17), at(r.x, 0.83)],
    [at(r.z, 0.645), at(r.y, 0.28)],
    [at(r.z, 0.56), at(r.y, 0.88)],
    0.02,
    0x2c3a3a,
  ),
  ...plate(
    inset(r.x, 0.02),
    [r.z[1], r.y[0]],
    [at(r.z, 0.66), at(r.y, 0.16)],
    0.03,
    light(c[0], 0.05),
    0x5b5f60,
  ),
];
/** A cash register with keys, a drawer and a raised screen. */
export const cashRegister = (r, c) => [
  ...block(r.x, [r.y[0], at(r.y, 0.34)], r.z, c[0], { lid: light(c[0]) }),
  ...block(
    [at(r.x, 0.38), at(r.x, 0.62)],
    [at(r.y, 0.15), at(r.y, 0.2)],
    [r.z[1], r.z[1] + 0.015],
    dark(c[0], 0.4),
  ),
  ...between(
    [
      [at(r.x, 0.08), at(r.y, 0.34), at(r.z, 0.06)],
      [at(r.x, 0.92), at(r.y, 0.34), at(r.z, 0.06)],
      [at(r.x, 0.92), at(r.y, 0.34), at(r.z, 0.86)],
      [at(r.x, 0.08), at(r.y, 0.34), at(r.z, 0.86)],
    ],
    [
      [at(r.x, 0.12), at(r.y, 0.8), at(r.z, 0.1)],
      [at(r.x, 0.88), at(r.y, 0.8), at(r.z, 0.1)],
      [at(r.x, 0.88), at(r.y, 0.74), at(r.z, 0.38)],
      [at(r.x, 0.12), at(r.y, 0.74), at(r.z, 0.38)],
    ],
    { sides: dark(c[0], 0.08), lid: c[0] },
  ),
  ...[0.5, 0.62, 0.74].flatMap((v, i) =>
    [0.24, 0.41, 0.58, 0.75].flatMap((u) =>
      block(
        [at(r.x, u) - 0.025, at(r.x, u) + 0.025],
        [at(r.y, 0.62 - i * 0.09), at(r.y, 0.68 - i * 0.09)],
        [at(r.z, v), at(r.z, v) + 0.04],
        0x3a3230,
      ),
    ),
  ),
  ...block(
    [at(r.x, 0.2), at(r.x, 0.8)],
    [at(r.y, 0.8), r.y[1]],
    [at(r.z, 0.12), at(r.z, 0.24)],
    dark(c[0], 0.2),
  ),
];
/** A toaster: a rounded box with two slots. */
export const toaster = (r, c) => [
  ...block(r.x, [r.y[0], r.y[0] + 0.03], r.z, 0x3b3f41),
  ...block(inset(r.x, 0.01), [r.y[0] + 0.03, r.y[1]], inset(r.z, 0.01), c[0], {
    top: { x: inset(r.x, 0.03), z: inset(r.z, 0.03) },
    lid: light(c[0], 0.25),
  }),
  ...[0.32, 0.62].flatMap((t) =>
    longX(r)
      ? block(
          inset(r.x, size(r.x) * 0.16),
          [r.y[1], r.y[1] + 0.004],
          [at(r.z, t), at(r.z, t) + 0.03],
          0x26292a,
        )
      : block(
          [at(r.x, t), at(r.x, t) + 0.03],
          [r.y[1], r.y[1] + 0.004],
          inset(r.z, size(r.z) * 0.16),
          0x26292a,
        ),
  ),
];
/** A table oven with a window and knobs. */
export const tableOven = (r, c) => [
  ...block(r.x, [r.y[0] + 0.03, r.y[1]], [r.z[0], r.z[1] - 0.02], c[0], { lid: light(c[0]) }),
  ...block(inset(r.x, 0.03), [r.y[0], r.y[0] + 0.03], inset(r.z, 0.04), 0x33373a),
  ...block(
    [at(r.x, 0.04), at(r.x, 0.74)],
    [at(r.y, 0.2), at(r.y, 0.88)],
    [r.z[1] - 0.02, r.z[1] - 0.005],
    0x35393b,
  ),
  ...block(
    [at(r.x, 0.08), at(r.x, 0.7)],
    [at(r.y, 0.82), at(r.y, 0.87)],
    [r.z[1] - 0.005, r.z[1] + 0.015],
    0x9aa0a3,
  ),
  ...[0.3, 0.52, 0.74].flatMap((t) =>
    block(
      [at(r.x, 0.83), at(r.x, 0.91)],
      [at(r.y, t), at(r.y, t + 0.12)],
      [r.z[1] - 0.02, r.z[1]],
      0x53585a,
    ),
  ),
];
/** A machine for drinks: a base with taps under one or more tanks. */
export const drinksMachine = (r, c, { tanks = 2, tints = [0x6aa884, 0x9a7fb0] } = {}) => [
  ...block(r.x, [r.y[0], at(r.y, 0.5)], [r.z[0], at(r.z, 0.85)], c[0], { lid: light(c[0]) }),
  ...block(inset(r.x, 0.03), [r.y[0], r.y[0] + 0.05], r.z, 0x4c5254),
  ...Array.from({ length: tanks }, (_, i) => [
    at(r.x, (i + 0.06) / tanks),
    at(r.x, (i + 0.94) / tanks),
  ]).flatMap((x, i) => [
    ...block(
      x,
      [at(r.y, 0.5), at(r.y, 0.94)],
      [at(r.z, 0.08), at(r.z, 0.82)],
      tints[i % tints.length],
      { top: { x: inset(x, 0.03) } },
    ),
    ...block(x, [at(r.y, 0.94), r.y[1]], [at(r.z, 0.06), at(r.z, 0.84)], light(c[0], 0.2)),
    ...block(
      [mid(x) - 0.03, mid(x) + 0.03],
      [at(r.y, 0.36), at(r.y, 0.46)],
      [at(r.z, 0.85), r.z[1]],
      0x33373a,
    ),
  ]),
];
/** Glass shelves in a frame, for food. */
export const showCase = (r, c, { rows = 3 } = {}) => [
  ...r.x.flatMap((x, i) =>
    r.z.flatMap((z, j) =>
      block(i ? [x - 0.025, x] : [x, x + 0.025], r.y, j ? [z - 0.025, z] : [z, z + 0.025], c[0]),
    ),
  ),
  ...Array.from({ length: rows }, (_, i) => at(r.y, (i / rows) * 0.94)).flatMap((y) =>
    block(r.x, [y, y + 0.02], r.z, 0x747c80),
  ),
  ...[r.y[0], r.y[1] - 0.025].flatMap((y) => [
    ...r.z.flatMap((z, j) => block(r.x, [y, y + 0.025], j ? [z - 0.025, z] : [z, z + 0.025], c[0])),
    ...r.x.flatMap((x, i) => block(i ? [x - 0.025, x] : [x, x + 0.025], [y, y + 0.025], r.z, c[0])),
  ]),
];
/** Paper cups in a holder. */
export const cupHolder = (r, c) => [
  ...block(r.x, [r.y[0], at(r.y, 0.06)], r.z, dark(c[0], 0.2)),
  ...block(inset(r.x, size(r.x) * 0.1), r.y, [r.z[0], at(r.z, 0.5)], c[0]),
  ...[0.18, 0.4, 0.62, 0.84].flatMap((t) =>
    tube(
      [mid(r.x), at(r.y, t), at(r.z, 0.5)],
      [mid(r.x), at(r.y, t) - 0.03, r.z[1]],
      0.05,
      0.07,
      7,
      0xc7c9c4,
    ),
  ),
];
/** A machine for sweets on one leg. */
export const candyMachine = (r, c) => [
  ...between(
    ring(8, r.y[0], size(r.x) * 0.48, 0, [mid(r.x), mid(r.z)]),
    ring(8, r.y[0] + 0.05, size(r.x) * 0.4, 0, [mid(r.x), mid(r.z)]),
    { sides: 0x8d8274 },
  ),
  ...rod([mid(r.x), r.y[0], mid(r.z)], [mid(r.x), at(r.y, 0.55), mid(r.z)], 0.035, 0x8d8274),
  ...block(r.x, [at(r.y, 0.52), at(r.y, 0.66)], r.z, dark(c[0], 0.1)),
  ...block(inset(r.x, 0.02), [at(r.y, 0.66), at(r.y, 0.95)], inset(r.z, 0.02), light(c[0], 0.25)),
  ...block(r.x, [at(r.y, 0.95), r.y[1]], r.z, c[0]),
  ...block(
    [mid(r.x) - 0.04, mid(r.x) + 0.04],
    [at(r.y, 0.56), at(r.y, 0.61)],
    [r.z[1], r.z[1] + 0.03],
    0x8f9496,
  ),
];
/** A globe on a foot. */
export const globe = (r, c) => {
  const p = [mid(r.x), at(r.y, 0.6), mid(r.z)];
  const w = size(r.y) * 0.36;
  const levels = [-0.95, -0.6, 0, 0.6, 0.95].map((t) =>
    ring(10, p[1] + t * w, w * Math.sqrt(1 - t * t * 0.98), 0, [p[0], p[2]]),
  );
  return [
    ...levels
      .slice(1)
      .flatMap((b, i) => between(levels[i], b, { sides: i % 2 ? 0x5a83a0 : 0x64905f })),
    ...rod([p[0], r.y[0], p[2]], [p[0], p[1] - w, p[2]], 0.02, 0x6d5636),
    ...between(
      ring(8, r.y[0], size(r.x) * 0.36, 0, [p[0], p[2]]),
      ring(8, r.y[0] + 0.03, size(r.x) * 0.28, 0, [p[0], p[2]]),
      { sides: 0x6d5636 },
    ),
    ...[0, 1, 2, 3, 4, 5].flatMap((i) => {
      const q = (n) => {
        const a = -1.4 + n * 0.47;
        return [p[0] + Math.cos(a) * w * 1.12, p[1] + Math.sin(a) * w * 1.12, p[2]];
      };
      return rod(q(i), q(i + 1), 0.012, 0x8a7448, 5);
    }),
  ];
};
export const microscope = (r, c) => [
  ...block(r.x, [r.y[0], at(r.y, 0.08)], inset(r.z, size(r.z) * 0.1), c[0]),
  ...block(
    [at(r.x, 0.1), at(r.x, 0.3)],
    [at(r.y, 0.08), at(r.y, 0.72)],
    [at(r.z, 0.35), at(r.z, 0.65)],
    c[0],
  ),
  ...block(
    [at(r.x, 0.3), at(r.x, 0.9)],
    [at(r.y, 0.36), at(r.y, 0.4)],
    inset(r.z, size(r.z) * 0.18),
    light(c[0]),
  ),
  ...tube(
    [at(r.x, 0.62), at(r.y, 0.44), mid(r.z)],
    [at(r.x, 0.62), at(r.y, 0.66), mid(r.z)],
    0.02,
    0.035,
    7,
    light(c[0], 0.3),
  ),
  ...tube(
    [at(r.x, 0.62), at(r.y, 0.66), mid(r.z)],
    [at(r.x, 0.3), r.y[1], mid(r.z)],
    0.045,
    0.03,
    7,
    c[0],
  ),
];
export const blender = (r, c) => [
  ...between(
    ring(8, r.y[0], size(r.x) * 0.44, 0, [mid(r.x), mid(r.z)]),
    ring(8, at(r.y, 0.3), size(r.x) * 0.3, 0, [mid(r.x), mid(r.z)]),
    { sides: c[0] },
  ),
  ...between(
    ring(8, at(r.y, 0.3), size(r.x) * 0.26, 0, [mid(r.x), mid(r.z)]),
    ring(8, at(r.y, 0.86), size(r.x) * 0.42, 0, [mid(r.x), mid(r.z)]),
    { sides: 0x9db2ba },
  ),
  ...between(
    ring(8, at(r.y, 0.86), size(r.x) * 0.43, 0, [mid(r.x), mid(r.z)]),
    ring(8, r.y[1], size(r.x) * 0.3, 0, [mid(r.x), mid(r.z)]),
    { sides: 0x4a4e50 },
  ),
];
/** Something round and straight up, with a lid: a boiler, a flask, a can. */
export const roundTank = (r, c, { lid = light(c[0]), bands = [], cone = 0, foot } = {}) => {
  const p = [mid(r.x), mid(r.z)];
  const w = Math.min(size(r.x), size(r.z)) / 2;
  const low = foot ? at(r.y, foot) : r.y[0];
  return [
    ...(foot
      ? [0, 1, 2].flatMap((i) => {
          const a = i * 2.1;
          return beam(
            [p[0] + Math.cos(a) * w * 0.8, r.y[0], p[1] + Math.sin(a) * w * 0.8],
            [p[0] + Math.cos(a) * w * 0.7, low, p[1] + Math.sin(a) * w * 0.7],
            w * 0.3,
            dark(c[0], 0.2),
          );
        })
      : []),
    ...between(ring(9, low, w, 0, p), ring(9, at(r.y, 1 - cone), w, 0, p), { sides: c[0], lid }),
    ...(cone
      ? between(ring(9, at(r.y, 1 - cone), w, 0, p), ring(9, r.y[1], w * 0.4, 0, p), { sides: lid })
      : []),
    ...bands.flatMap((t) =>
      between(
        ring(9, at(r.y, t), w * 1.03, 0, p),
        ring(9, at(r.y, t) + size(r.y) * 0.05, w * 1.03, 0, p),
        { sides: dark(c[0], 0.3) },
      ),
    ),
  ];
};
/** A flat round lid with bolts, across its thin side. */
export const boltedDisc = (r, c, { bolts = true } = {}) => {
  const spans = [r.x, r.y, r.z];
  const thin = spans.map(size).indexOf(Math.min(...spans.map(size)));
  const [u, v] = [0, 1, 2].filter((k) => k !== thin);
  const w = Math.min(size(spans[u]), size(spans[v])) / 2;
  const disc = (k, from, to, [a, b] = [0, 0], color = c[0]) => {
    const loop = (h) =>
      ring(10, 0, w * k).map(([p, , q]) => {
        const e = [0, 0, 0];
        e[u] = mid(spans[u]) + a * w + p;
        e[v] = mid(spans[v]) + b * w + q;
        e[thin] = at(spans[thin], h);
        return e;
      });
    return between(loop(from), loop(to), { sides: color });
  };
  return [
    ...disc(1, 0.1, 0.8),
    ...disc(0.5, 0, 1, [0, 0], light(c[0], 0.06)),
    ...(bolts
      ? [0, 1, 2, 3, 4, 5].flatMap((i) =>
          disc(
            0.1,
            0,
            0.98,
            [Math.cos(i * 1.047) * 0.78, Math.sin(i * 1.047) * 0.78],
            dark(c[0], 0.2),
          ),
        )
      : []),
  ];
};
/** A valve: a short pipe between two rings, with a wheel or a cap on it. */
export const valve = (r, c, { wheel = true } = {}) => {
  const p = [mid(r.x), mid(r.z)];
  const w = Math.min(size(r.x), size(r.z)) / 2;
  return [
    ...between(ring(8, r.y[0], w, 0, p), ring(8, at(r.y, 0.12), w, 0, p), {
      sides: dark(c[0], 0.15),
    }),
    ...between(ring(8, at(r.y, 0.12), w * 0.66, 0, p), ring(8, at(r.y, 0.7), w * 0.66, 0, p), {
      sides: c[0],
    }),
    ...between(ring(8, at(r.y, 0.7), w, 0, p), ring(8, at(r.y, 0.82), w, 0, p), {
      sides: dark(c[0], 0.15),
    }),
    ...(wheel
      ? between(ring(8, at(r.y, 0.82), w * 0.3, 0, p), ring(8, r.y[1], w * 0.24, 0, p), {
          sides: light(c[0]),
        })
      : []),
  ];
};
export const handWheel = (r, c) => {
  const spans = [r.x, r.y, r.z];
  const thin = spans.map(size).indexOf(Math.min(...spans.map(size)));
  const [u, v] = [0, 1, 2].filter((k) => k !== thin);
  const w = Math.min(size(spans[u]), size(spans[v])) / 2 - 0.02;
  const p = (a, k = 1) => {
    const e = [0, 0, 0];
    e[u] = mid(spans[u]) + Math.cos(a) * w * k;
    e[v] = mid(spans[v]) + Math.sin(a) * w * k;
    e[thin] = mid(spans[thin]);
    return e;
  };
  return [
    ...Array.from({ length: 10 }, (_, i) =>
      rod(p((i * Math.PI) / 5), p(((i + 1) * Math.PI) / 5), 0.02, c[0]),
    ).flat(),
    ...[0, 1, 2].flatMap((i) =>
      rod(p((i * Math.PI) / 3), p((i * Math.PI) / 3 + Math.PI), 0.016, dark(c[0], 0.1)),
    ),
  ];
};

// --- Workshops ---
/** An air tank on feet with a motor on it. */
export const compressor = lengthwise((r, c) => {
  const y = at(r.y, 0.36);
  const w = size(r.z) * 0.36;
  const z = mid(r.z);
  return [
    ...tube([r.x[0] + 0.1, y, z], [r.x[1] - 0.1, y, z], w, w, 10, c[0]),
    ...[0.2, 0.8].flatMap((t) =>
      block(
        [at(r.x, t) - 0.06, at(r.x, t) + 0.06],
        [r.y[0], y],
        [z - w * 0.8, z + w * 0.8],
        dark(c[0], 0.2),
      ),
    ),
    ...block(
      [at(r.x, 0.12), at(r.x, 0.86)],
      [y + w * 0.92, y + w * 0.92 + 0.05],
      [z - w * 0.7, z + w * 0.7],
      dark(c[0], 0.25),
    ),
    ...tube(
      [at(r.x, 0.6), at(r.y, 0.78), z],
      [at(r.x, 0.84), at(r.y, 0.78), z],
      w * 0.42,
      w * 0.42,
      9,
      0x5c6b5f,
      { face: 0x3a3f3c },
    ),
    ...block(
      [at(r.x, 0.22), at(r.x, 0.38)],
      [y + w, at(r.y, 0.9)],
      [z - w * 0.4, z + w * 0.4],
      0x55595a,
    ),
    ...tube(
      [at(r.x, 0.3), at(r.y, 0.8), z + w * 0.42],
      [at(r.x, 0.3), at(r.y, 0.8), z + w * 0.54],
      w * 0.5,
      w * 0.5,
      10,
      0x3a3d3e,
    ),
    ...beam(
      [at(r.x, 0.3), at(r.y, 0.95), z + w * 0.48],
      [at(r.x, 0.72), at(r.y, 0.9), z + w * 0.48],
      0.04,
      0x2a2c2d,
      0.02,
    ),
    ...rod([r.x[1] - 0.12, y + w, z], [r.x[1] - 0.12, r.y[1], z], 0.03, 0x6b4a3c),
  ];
});
/** A bench with a tray wall and a second table beside it. */
export const pressBench = lengthwise((r, c) => {
  const half = at(r.x, 0.58);
  const steel = c[0];
  return [
    ...table(
      { x: [r.x[0], half], y: [r.y[0], at(r.y, 0.55)], z: r.z },
      [steel],
      [at(r.y, 0.2), at(r.y, 0.55)],
    ),
    ...block([r.x[0], half], [at(r.y, 0.55), r.y[1]], [r.z[0], r.z[0] + 0.04], dark(steel, 0.1)),
    ...[r.x[0], half - 0.04].flatMap((x) =>
      plate(
        [x, x + 0.04],
        [r.z[0], at(r.y, 0.9)],
        [at(r.z, 0.8), at(r.y, 0.6)],
        0.04,
        dark(steel, 0.1),
      ),
    ),
    ...block([r.x[0], half], [at(r.y, 0.8), at(r.y, 0.84)], [r.z[0], at(r.z, 0.4)], steel),
    ...table(
      { x: [half + 0.03, r.x[1]], y: [r.y[0], at(r.y, 0.5)], z: inset(r.z, 0.08) },
      [light(steel, 0.12)],
      [at(r.y, 0.5)],
    ),
  ];
});
/** What lies on such a bench: a press with a lever, dies and boxes of cartridges. */
export const pressTools = (r, c) => {
  const p = [at(r.x, 0.2), at(r.z, 0.45)];
  const y = at(r.y, 0.38);
  return [
    ...block([p[0] - 0.12, p[0] + 0.12], [y, y + 0.05], [p[1] - 0.1, p[1] + 0.1], 0x7b3a34),
    ...[-0.08, 0.08].flatMap((d) =>
      rod([p[0] + d, y, p[1]], [p[0] + d, y + 0.42, p[1]], 0.018, 0x6d7072),
    ),
    ...block([p[0] - 0.12, p[0] + 0.12], [y + 0.4, y + 0.48], [p[1] - 0.07, p[1] + 0.07], 0x7b3a34),
    ...rod([p[0] + 0.1, y + 0.2, p[1]], [p[0] + 0.36, y + 0.5, p[1] + 0.05], 0.016, 0x6d7072),
    ...roundTank(
      {
        x: [at(r.x, 0.56), at(r.x, 0.56) + 0.5],
        y: [r.y[0], r.y[0] + 0.62],
        z: [at(r.z, 0.3), at(r.z, 0.3) + 0.5],
      },
      [0x3b3f41],
      { bands: [0.2, 0.75] },
    ),
    ...block([at(r.x, 0.4), at(r.x, 0.5)], [y, y + 0.12], [at(r.z, 0.3), at(r.z, 0.5)], 0xa3752f),
  ];
};
/** Forks and mast of a pallet truck, or only its forks. */
export const forkTruck = (r, c, { mast = true } = {}) => {
  const o = c[0];
  const forks = [0.18, 0.7].flatMap((t) =>
    block(
      [at(r.x, t), at(r.x, t + 0.14)],
      [r.y[0], r.y[0] + 0.07],
      [at(r.z, mast ? 0.4 : 0.06), r.z[1]],
      o,
    ),
  );
  if (!mast) return [...forks, ...block(r.x, r.y, [r.z[0], at(r.z, 0.08)], light(o))];
  return [
    ...forks,
    ...[0.12, 0.8].flatMap((t) =>
      block([at(r.x, t), at(r.x, t + 0.08)], r.y, [at(r.z, 0.3), at(r.z, 0.38)], 0x55595b),
    ),
    ...[0.3, 0.55, 0.8, 0.97].flatMap((t) =>
      block(
        [at(r.x, 0.12), at(r.x, 0.88)],
        [at(r.y, t), at(r.y, t) + 0.06],
        [at(r.z, 0.31), at(r.z, 0.37)],
        o,
      ),
    ),
    ...block(
      [at(r.x, 0.2), at(r.x, 0.8)],
      [r.y[0] + 0.1, at(r.y, 0.28)],
      [r.z[0], at(r.z, 0.3)],
      o,
    ),
    ...[0.1, 0.8].flatMap((t) =>
      tube(
        [at(r.x, t), r.y[0] + 0.1, at(r.z, 0.2)],
        [at(r.x, t + 0.1), r.y[0] + 0.1, at(r.z, 0.2)],
        0.1,
        0.1,
        8,
        0x2a2c2d,
      ),
    ),
  ];
};
/** The foot and the column of a drill. */
export const drillFoot = (r, c) => [
  ...block(r.x, [r.y[0], at(r.y, 0.16)], r.z, c[0], {
    top: { x: inset(r.x, 0.03), z: inset(r.z, 0.03) },
  }),
  ...rod(
    [mid(r.x), at(r.y, 0.16), at(r.z, 0.3)],
    [mid(r.x), r.y[1], at(r.z, 0.3)],
    0.045,
    0x7f8c92,
  ),
];
/** A panel with cables: a box with a row of plugs at one side. */
export const cableBox = (r, c, { plugs = false, ribs = false } = {}) => [
  ...block(plugs ? [r.x[0], at(r.x, 0.66)] : r.x, r.y, r.z, c[0], { lid: light(c[0]) }),
  ...(ribs
    ? steps(r.x[0], r.x[1], size(r.x) / 5).flatMap(([a, b]) =>
        block([a + 0.01, mid([a, b])], r.y, [r.z[1], r.z[1] + 0.015], light(c[0], 0.08)),
      )
    : block(
        [at(r.x, 0.1), at(r.x, plugs ? 0.56 : 0.9)],
        [at(r.y, 0.1), at(r.y, 0.9)],
        [r.z[1], r.z[1] + 0.012],
        light(c[0], 0.08),
      )),
  ...(plugs
    ? [0.12, 0.3, 0.48, 0.66, 0.84].flatMap((t) => [
        ...block(
          [at(r.x, 0.66), at(r.x, 0.84)],
          [at(r.y, t), at(r.y, t + 0.06)],
          inset(r.z, size(r.z) * 0.2),
          0x7c6f60,
        ),
        ...rod(
          [at(r.x, 0.84), at(r.y, t + 0.03), mid(r.z)],
          [r.x[1], at(r.y, t - 0.02), mid(r.z)],
          0.012,
          0x3a3532,
          5,
        ),
      ])
    : []),
];
/** A console with a sloped front full of switches. */
export const switchConsole = (r, c) => [
  ...wall(
    'x',
    r.x,
    [
      [r.z[0], r.y[0]],
      [at(r.z, 0.7), r.y[0]],
      [at(r.z, 0.7), at(r.y, 0.5)],
      [r.z[1], at(r.y, 0.56)],
      [at(r.z, 0.55), r.y[1]],
      [r.z[0], r.y[1]],
    ],
    c[0],
  ),
  ...[0.15, 0.38, 0.62, 0.85].flatMap((u, i) =>
    [0.2, 0.5, 0.8].flatMap((t) => {
      const p = along([0, at(r.y, 0.56), r.z[1]], [0, r.y[1], at(r.z, 0.55)], t);
      return block(
        [at(r.x, u) - 0.03, at(r.x, u) + 0.03],
        [p[1], p[1] + 0.05],
        [p[2] - 0.02, p[2] + 0.02],
        [0x8a3a34, 0x3b6a4a, 0x2c2f31][(i + Math.round(t * 10)) % 3],
      );
    }),
  ),
];

// --- Mines, docks and pipes ---
/** Boards side by side. */
export const boardFloor = (r, c, { every = 0.24, along: way } = {}) => {
  const isX = way ? way === 'x' : longX(r);
  const [u, v] = isX ? [r.x, r.z] : [r.z, r.x];
  return steps(v[0], v[1], every).flatMap(([a, b], i) => {
    const tone = mix(c[0], i % 2 ? 0xffffff : 0, 0.05);
    const s = [a, b - 0.012];
    return isX ? block(u, r.y, s, tone) : block(s, r.y, u, tone);
  });
};
/** One beam from end to end of its room, along the longest side, also when it leans. */
export const oneBeam = (r, c, ends) => {
  const spans = [r.x, r.y, r.z];
  const s = spans.map(size);
  const k = s.indexOf(Math.max(...s));
  if (!ends) return block(r.x, r.y, r.z, c[0], { lid: light(c[0], 0.05) });
  const [t1, t2] = s.filter((_, i) => i !== k).sort((a, b) => a - b);
  return beam(
    ends[0],
    ends[1],
    Math.max(0.05, Math.min(t2, 0.34)),
    c[0],
    Math.max(0.03, Math.min(t1, 0.3)),
  );
};
/** A steel beam with the section of an I. */
export const girderBeam = lengthwise((r, c) => [
  ...[r.y[0], r.y[1] - size(r.y) * 0.14].flatMap((y) =>
    block(r.x, [y, y + size(r.y) * 0.14], r.z, c[0]),
  ),
  ...block(r.x, r.y, [mid(r.z) - size(r.z) * 0.08, mid(r.z) + size(r.z) * 0.08], dark(c[0], 0.12)),
]);
export const trussBeam = lengthwise((r, c) => [
  ...r.y.flatMap((y, i) => block(r.x, i ? [y - 0.08, y] : [y, y + 0.08], r.z, c[0])),
  ...lattice(
    [
      [r.x[0], r.y[0] + 0.04, mid(r.z)],
      [r.x[1], r.y[0] + 0.04, mid(r.z)],
    ],
    [
      [r.x[0], r.y[1] - 0.04, mid(r.z)],
      [r.x[1], r.y[1] - 0.04, mid(r.z)],
    ],
    Math.max(3, Math.round(size(r.x) / size(r.y) / 1.2)),
    0.06,
    dark(c[0], 0.08),
    { both: false },
  ),
]);
/** A post with a cross beam on braces: `side` is a beam that goes to one side only, `arch` two posts that lean together. */
export const minePost = (r, c, { side = false, arch = false } = {}) =>
  lengthwise((q) => {
    const w = 0.13;
    const z = mid(q.z);
    const top = q.y[1] - 0.45;
    if (arch)
      return [
        ...q.x.flatMap((x, i) => [
          ...rod([x + (i ? -0.3 : 0.3), q.y[0], z], [x + (i ? -0.45 : 0.45), top, z], w, c[0], 7),
        ]),
        ...rod([q.x[0], top + 0.05, z], [q.x[1], top + 0.05, z], w, light(c[0], 0.05), 7),
        ...[0.3, 0.7].flatMap((t) =>
          rod([at(q.x, t), top, z], [at(q.x, t), q.y[1], z], w * 0.8, c[0], 7),
        ),
      ];
    const x = side ? q.x[1] - 0.3 : mid(q.x);
    return [
      ...rod([x, q.y[0], z], [x, q.y[1], z], w, c[0], 7),
      ...rod([q.x[0], top + 0.1, z], [q.x[1], top + 0.1, z], w * 0.9, light(c[0], 0.05), 7),
      ...[-1, 1]
        .filter((s) => !side || s < 0)
        .flatMap((s) =>
          rod(
            [x, at(q.y, 0.62), z],
            [x + s * Math.min(1, size(q.x) * 0.34), top + 0.05, z],
            w * 0.7,
            dark(c[0], 0.08),
            7,
          ),
        ),
    ];
  })(r, c);
/** A plank way on trestles, level or leaning. */
export const plankWay = (r, c, ends) => {
  const [a, b] = ends;
  const flatWay = [b[0] - a[0], 0, b[2] - a[2]];
  const l = Math.hypot(...flatWay) || 1;
  const side = [-flatWay[2] / l, 0, flatWay[0] / l];
  const off = (p, s, up = 0) => [p[0] + side[0] * s, p[1] + up, p[2] + side[2] * s];
  const w = Math.max(0.24, Math.min(0.45, Math.min(size(r.x), size(r.z)) / 3));
  return [
    ...[-0.62, 0, 0.62].flatMap((s, i) =>
      beam(off(a, s * w), off(b, s * w), 0.09, mix(c[0], i % 2 ? 0xffffff : 0, 0.06), w * 0.56),
    ),
    ...[0.08, 0.5, 0.92].flatMap((t) => {
      const p = along(a, b, t);
      return p[1] - r.y[0] < 0.18
        ? beam(off(p, -w), off(p, w), 0.12, dark(c[0], 0.15), 0.1)
        : [-1, 1].flatMap((s) => [
            ...beam(
              [off(p, s * w)[0], r.y[0], off(p, s * w)[2]],
              off(p, s * w * 0.8, -0.05),
              0.11,
              dark(c[0], 0.12),
            ),
            ...beam(off(p, -w, -0.1), off(p, w, -0.1), 0.1, dark(c[0], 0.15)),
          ]);
    }),
  ];
};
/** Rails on sleepers. `bent` lifts one end, as on a track that broke. */
export const railTrack = lengthwise((r, c, { bent = false } = {}) => {
  const wood = 0x57504b;
  const steel = c[0];
  const z = [at(r.z, 0.2), at(r.z, 0.8)];
  const y = (t) => r.y[0] + 0.06 + (bent ? Math.sin(t * Math.PI) * (size(r.y) - 0.22) : 0);
  const count = Math.max(4, Math.round(size(r.x) / 0.85));
  return [
    ...Array.from({ length: count }, (_, i) => (i + 0.5) / count).flatMap((t, i) =>
      bent && i % 4 === 3
        ? []
        : beam(
            [at(r.x, t), y(t), r.z[0]],
            [at(r.x, t), y(t), r.z[1]],
            0.24,
            mix(wood, i % 2 ? 0xffffff : 0, 0.06),
            0.12,
          ),
    ),
    ...z.flatMap((q) =>
      Array.from({ length: bent ? 8 : 1 }, (_, i) => i).flatMap((i) => {
        const n = bent ? 8 : 1;
        return beam(
          [at(r.x, i / n), y(i / n) + 0.12, q],
          [at(r.x, (i + 1) / n), y((i + 1) / n) + 0.12, q],
          0.08,
          steel,
          0.13,
        );
      }),
    ),
  ];
});
/** Poles and boards bound together in floors, with a ladder. */
export const scaffold = (r, c) => {
  const w = c[0];
  const xs = [0.02, 0.36, 0.68, 0.98].map((t) => at(r.x, t));
  const zs = [r.z[0] + 0.15, r.z[1] - 0.15];
  return [
    ...xs.flatMap((x, i) =>
      zs.flatMap((z) => rod([x, r.y[0], z], [x, at(r.y, i % 2 ? 1 : 0.8), z], 0.1, w)),
    ),
    ...[0.3, 0.62].flatMap((t) => [
      ...zs.flatMap((z) =>
        rod([r.x[0], at(r.y, t), z], [r.x[1], at(r.y, t), z], 0.08, dark(w, 0.08)),
      ),
      ...boardFloor(
        { x: r.x, y: [at(r.y, t) + 0.08, at(r.y, t) + 0.13], z: zs },
        [light(w, 0.08)],
        { along: 'x', every: 0.4 },
      ),
    ]),
    ...xs
      .slice(1)
      .flatMap((x, i) =>
        rod([xs[i], r.y[0] + 0.2, zs[1]], [x, at(r.y, 0.62), zs[1]], 0.06, dark(w, 0.1)),
      ),
    ...xs.flatMap((x) =>
      rod([x, at(r.y, 0.62), zs[0]], [x, at(r.y, 0.62), zs[1]], 0.07, dark(w, 0.1)),
    ),
  ];
};
/** The two high posts of a mine lift with their cross bars. */
export const liftFrame = (r, c) => {
  const isX = longX(r);
  const u = isX ? r.x : r.z;
  const p = (a, y) => (isX ? [a, y, mid(r.z)] : [mid(r.x), y, a]);
  return [
    ...u.flatMap((a) => beam(p(a, r.y[0]), p(a, r.y[1]), 0.16, c[0])),
    ...steps(r.y[0], r.y[1], 2.4).flatMap(([y0, y1], i) => [
      ...beam(p(u[0], y0), p(u[1], y0), 0.14, dark(c[0], 0.1)),
      ...beam(p(u[i % 2], y0), p(u[1 - (i % 2)], y1), 0.08, dark(c[0], 0.15)),
    ]),
  ];
};
/** Steep steps of steel with railings. The top is at -z. */
export const steepStairs = (r, c) => {
  const [a, b] = [
    [mid(r.x), r.y[0], r.z[1]],
    [mid(r.x), r.y[1] - 1, r.z[0] + 0.3],
  ];
  const w = size(r.x) * 0.84;
  return [
    ...stairs(a, b, w, c[0], { tread: light(c[0], 0.08) }),
    ...[-1, 1].flatMap((s) =>
      rail(
        [a[0] + (s * w) / 2, a[1] + 0.05, a[2]],
        [b[0] + (s * w) / 2, b[1], b[2]],
        0.95,
        dark(c[0], 0.1),
        { every: 1.1 },
      ),
    ),
  ];
};
/** A round railing around a stair: part of a circle. */
export const roundRailing = (r, c) => {
  const p = (t, y) => [
    r.x[0] + size(r.x) * (0.5 - 0.5 * Math.cos(t * Math.PI)),
    y,
    r.z[1] - Math.sin(t * Math.PI) * size(r.z) * 0.98,
  ];
  const n = 8;
  return Array.from({ length: n + 1 }, (_, i) => i / n).flatMap((t, i) => [
    ...rod(p(t, r.y[0]), p(t, r.y[1]), 0.03, c[0]),
    ...(i < n
      ? [0.98, 0.55].flatMap((h) => rod(p(t, at(r.y, h)), p((i + 1) / n, at(r.y, h)), 0.028, c[0]))
      : []),
  ]);
};
/** Broken stone in many flat pieces. */
export const rubble = (r, c, { count = 34, seed = 3, flatness = 0.24 } = {}) => {
  const next = chance(seed);
  const most = Math.min(0.42, Math.max(size(r.x), size(r.z)) * 0.24);
  return Array.from({ length: count }, () => {
    const [u, v] = [next(), next()];
    const near = 1 - Math.hypot(u - 0.5, v - 0.5);
    const s = most * (0.35 + next() * 0.65);
    const p = [r.x[0] + s / 2 + u * (size(r.x) - s), 0, r.z[0] + s / 2 + v * (size(r.z) - s)];
    const h = Math.min(size(r.y), s * flatness);
    const y = r.y[0] + Math.max(0, size(r.y) - h) * near * near * next();
    const turn = next() * 6;
    const loop = (k, q) =>
      Array.from({ length: 5 }, (_, i) => {
        const a = turn + (i / 5) * 2 * Math.PI;
        const w = (s / 2) * k * (0.75 + ((i * 7) % 5) * 0.08);
        return [p[0] + Math.cos(a) * w, q, p[2] + Math.sin(a) * w];
      });
    return between(loop(1, y), loop(0.86, y + h), {
      sides: mix(c[0], next() < 0.5 ? 0 : 0xffffff, next() * 0.12),
    });
  }).flat();
};
/** The stone foot of a broken lighthouse stair with bent bars around it. */
export const brokenCore = (r, c) => {
  const p = [mid(r.x), mid(r.z)];
  const next = chance(6);
  const w = Math.min(size(r.x), size(r.z)) * 0.42;
  return [
    ...between(ring(10, r.y[0], w, 0, p), ring(10, at(r.y, 0.28), w * 0.8, 0, p), { sides: c[0] }),
    ...between(ring(10, at(r.y, 0.28), w * 0.62, 0, p), ring(10, at(r.y, 0.5), w * 0.5, 0, p), {
      sides: light(c[0], 0.05),
    }),
    ...between(ring(10, at(r.y, 0.5), w * 0.3, 0, p), ring(10, at(r.y, 0.82), w * 0.3, 0, p), {
      sides: dark(c[0], 0.05),
    }),
    ...rubble({ x: r.x, y: [r.y[0], at(r.y, 0.3)], z: r.z }, c, { count: 18 }),
    ...Array.from({ length: 13 }, () => {
      const a = next() * 6.28;
      const f = w * (0.7 + next() * 0.5);
      const q = [p[0] + Math.cos(a) * f, at(r.y, 0.1 + next() * 0.3), p[1] + Math.sin(a) * f];
      const e = next() * 6.28;
      return rod(
        q,
        [q[0] + Math.cos(e) * 1.1, q[1] + (next() - 0.2) * 1.1, q[2] + Math.sin(e) * 1.1],
        0.03,
        0x7c3a36,
        5,
      );
    }).flat(),
  ];
};
/** Hay in a loose heap with stalks that stand out. */
export const hayHeap = (r, c) => {
  const next = chance(8);
  const loop = (k, y) =>
    ring(10, y, 1).map(([a, , b], i) => [
      mid(r.x) + (a * k * size(r.x) * (0.94 + 0.06 * Math.sin(i * 2.3))) / 2,
      y,
      mid(r.z) + (b * k * size(r.z)) / 2,
    ]);
  return [
    ...between(loop(1, r.y[0]), loop(0.72, at(r.y, 0.5)), { sides: c[0] }),
    ...between(loop(0.72, at(r.y, 0.5)), loop(0.3, at(r.y, 0.84)), { sides: light(c[0], 0.08) }),
    ...Array.from({ length: 34 }, () => {
      const [a, k] = [next() * 6.28, 0.25 + next() * 0.65];
      const p = [
        mid(r.x) + (Math.cos(a) * k * size(r.x)) / 2,
        at(r.y, 0.86 - k * 0.72),
        mid(r.z) + (Math.sin(a) * k * size(r.z)) / 2,
      ];
      return beam(
        p,
        [p[0] + (next() - 0.5) * 0.5, p[1] + 0.12 + next() * 0.24, p[2] + (next() - 0.5) * 0.5],
        0.03,
        mix(c[0], 0xd9b45c, next() * 0.5),
      );
    }).flat(),
  ];
};
export const strewnHay = (r, c, count = 16) => {
  const next = chance(5);
  return Array.from({ length: count }, () => {
    const p = [at(r.x, next()), r.y[0] + 0.01, at(r.z, next())];
    const a = next() * 6.28;
    const l = 0.2 + next() * 0.35;
    return beam(
      p,
      [
        Math.min(r.x[1], Math.max(r.x[0], p[0] + Math.cos(a) * l)),
        p[1] + 0.01,
        Math.min(r.z[1], Math.max(r.z[0], p[2] + Math.sin(a) * l)),
      ],
      0.025,
      mix(0xa88438, 0, next() * 0.3),
      0.012,
    );
  }).flat();
};
export const icicles = (r, c) => {
  const n = Math.max(1, Math.round(Math.max(size(r.x), size(r.z)) / 0.14));
  const isX = longX(r);
  return [
    ...block(r.x, [at(r.y, 0.86), r.y[1]], r.z, c[0]),
    ...Array.from({ length: n }, (_, i) => (i + 0.5) / n).flatMap((t, i) => {
      const p = isX ? [at(r.x, t), mid(r.z)] : [mid(r.x), at(r.z, t)];
      const w = Math.min(0.06, Math.min(size(r.x), size(r.z)) * 0.4);
      return tip(
        ring(5, at(r.y, 0.88), w, i, p),
        [p[0], at(r.y, 0.12 + ((i * 3) % 5) * 0.12), p[1]],
        light(c[0], 0.1),
      );
    }),
  ];
};
/** A tub on legs to clean fish in. */
export const guttingTable = lengthwise((r, c) => {
  const y = at(r.y, 0.62);
  const t = 0.04;
  return [
    ...r.x.flatMap((x, i) =>
      r.z.flatMap((z, j) =>
        block(
          i ? [x - 0.1, x - 0.02] : [x + 0.02, x + 0.1],
          [r.y[0], y],
          j ? [z - 0.1, z - 0.02] : [z + 0.02, z + 0.1],
          dark(c[0], 0.1),
        ),
      ),
    ),
    ...block(inset(r.x, 0.04), [at(r.y, 0.22), at(r.y, 0.26)], inset(r.z, 0.05), dark(c[0], 0.05)),
    ...block(r.x, [y, y + t], r.z, dark(c[0], 0.2)),
    ...r.x.flatMap((x, i) => block(i ? [x - t, x] : [x, x + t], [y, r.y[1]], r.z, c[0])),
    ...r.z.flatMap((z, j) =>
      block(r.x, [y, r.y[1]], j ? [z - t, z] : [z, z + t], light(c[0], 0.05)),
    ),
  ];
});
/** A small ladder on wheels with railings, for a plane. */
export const planeSteps = (r, c) => {
  const z = [r.z[0] + 0.1, r.z[1] - 0.1];
  const y = at(r.y, 0.5);
  return [
    ...[0, 1, 2, 3].flatMap((i) =>
      block(
        [at(r.x, 0.9 - i * 0.2), at(r.x, 1 - i * 0.2)],
        [at([r.y[0] + 0.15, y], (i + 0.4) / 4), at([r.y[0] + 0.15, y], (i + 0.4) / 4) + 0.04],
        z,
        light(c[0]),
      ),
    ),
    ...block([r.x[0], at(r.x, 0.3)], [y, y + 0.05], z, light(c[0])),
    ...z.flatMap((q) => [
      ...beam([r.x[1] - 0.05, r.y[0] + 0.15, q], [at(r.x, 0.3), y, q], 0.05, c[0], 0.1),
      ...[
        [r.x[0], y],
        [at(r.x, 0.3), y],
        [r.x[1] - 0.1, r.y[0] + 0.2],
      ].flatMap(([x, h]) => rod([x + 0.03, h, q], [x + 0.03, h + size(r.y) * 0.46, q], 0.02, c[0])),
      ...rod([r.x[0], r.y[1] - 0.03, q], [at(r.x, 0.3), r.y[1] - 0.03, q], 0.02, c[0]),
      ...rod(
        [at(r.x, 0.3), r.y[1] - 0.03, q],
        [r.x[1] - 0.07, r.y[0] + 0.2 + size(r.y) * 0.46, q],
        0.02,
        c[0],
      ),
      ...[r.x[0] + 0.12, r.x[1] - 0.2].flatMap((x) =>
        tube([x, r.y[0] + 0.08, q - 0.04], [x, r.y[0] + 0.08, q + 0.04], 0.08, 0.08, 7, 0x2c2e30),
      ),
      ...rod([r.x[0] + 0.05, r.y[0] + 0.1, q], [r.x[0] + 0.05, y, q], 0.025, c[0]),
    ]),
  ];
};
/** A smooth line through points, as a rope, a cable, a chain or a bent pipe. */
export const strand = (line, thick, color, { links = false } = {}) =>
  line
    .slice(1)
    .flatMap((p, i) =>
      links
        ? beam(
            line[i],
            p,
            thick * (i % 2 ? 2.6 : 1.1),
            i % 2 ? color : dark(color, 0.12),
            thick * (i % 2 ? 1.1 : 2.6),
          )
        : tube(line[i], p, thick, thick, 6, color),
    );

// --- Toys, tools and what is left of animals ---
export const rockingHorse = (r, c) => {
  const w = c[0];
  const z = [mid(r.z) - size(r.z) * 0.32, mid(r.z) + size(r.z) * 0.32];
  return [
    ...z.flatMap((q) =>
      [0, 1, 2, 3, 4].flatMap((i) => {
        const p = (t) => [at(r.x, t), r.y[0] + 0.03 + (t - 0.5) ** 2 * size(r.y) * 0.5, q];
        return beam(p(i / 5), p((i + 1) / 5), 0.05, dark(w, 0.1), 0.07);
      }),
    ),
    ...[0.3, 0.66].flatMap((t) =>
      z.flatMap((q) =>
        beam(
          [at(r.x, t + (t < 0.5 ? -0.08 : 0.08)), r.y[0] + 0.1, q],
          [at(r.x, t), at(r.y, 0.5), mid(r.z) + (q - mid(r.z)) * 0.5],
          0.08,
          w,
        ),
      ),
    ),
    ...block(
      [at(r.x, 0.22), at(r.x, 0.76)],
      [at(r.y, 0.44), at(r.y, 0.62)],
      [mid(r.z) - 0.12, mid(r.z) + 0.12],
      w,
    ),
    ...beam(
      [at(r.x, 0.72), at(r.y, 0.56), mid(r.z)],
      [at(r.x, 0.86), at(r.y, 0.9), mid(r.z)],
      0.16,
      w,
      0.2,
    ),
    ...beam(
      [at(r.x, 0.82), at(r.y, 0.92), mid(r.z)],
      [r.x[1], at(r.y, 0.8), mid(r.z)],
      0.13,
      light(w),
      0.14,
    ),
    ...beam(
      [at(r.x, 0.22), at(r.y, 0.58), mid(r.z)],
      [r.x[0] + 0.04, at(r.y, 0.36), mid(r.z)],
      0.07,
      dark(w, 0.25),
    ),
    ...rod(
      [at(r.x, 0.8), at(r.y, 0.78), z[0]],
      [at(r.x, 0.8), at(r.y, 0.78), z[1]],
      0.02,
      dark(w, 0.25),
    ),
  ];
};
export const teddyBear = (r, c) => {
  const w = c[0];
  const ball = (p, s, tone = w) =>
    between(ring(7, p[1] - s, s * 0.6, 0, [p[0], p[2]]), ring(7, p[1], s, 0, [p[0], p[2]]), {
      sides: tone,
    }).concat(
      between(ring(7, p[1], s, 0, [p[0], p[2]]), ring(7, p[1] + s, s * 0.55, 0, [p[0], p[2]]), {
        sides: light(tone, 0.05),
      }),
    );
  const [x, z, h] = [mid(r.x), at(r.z, 0.38), size(r.y)];
  return [
    ...ball([x, r.y[0] + h * 0.32, z], h * 0.27),
    ...ball([x, r.y[0] + h * 0.74, z], h * 0.21),
    ...[-1, 1].flatMap((s) => [
      ...ball([x + s * h * 0.17, r.y[1] - h * 0.05, z], h * 0.06, dark(w, 0.1)),
      ...rod(
        [x + s * h * 0.2, r.y[0] + h * 0.45, z],
        [x + s * h * 0.4, r.y[0] + h * 0.25, z + h * 0.2],
        h * 0.08,
        w,
      ),
      ...rod(
        [x + s * h * 0.14, r.y[0] + h * 0.12, z],
        [x + s * h * 0.26, r.y[0] + h * 0.1, r.z[1]],
        h * 0.1,
        w,
      ),
    ]),
    ...block(
      [x - h * 0.06, x + h * 0.06],
      [r.y[0] + h * 0.66, r.y[0] + h * 0.76],
      [z + h * 0.18, z + h * 0.27],
      light(w, 0.25),
    ),
  ];
};
export const toyTractor = (r, c) => {
  const red = c.find((v) => v >> 16 > (v & 255) * 1.4) ?? 0xa23c38;
  const z = mid(r.z);
  const wheel = (x, y, s, k) =>
    tube(
      [at(r.x, x), r.y[0] + y, z + s * size(r.z) * 0.3],
      [at(r.x, x), r.y[0] + y, z + s * size(r.z) * 0.5],
      k,
      k,
      9,
      0x26282a,
      { face: 0x8f4a3e },
    );
  return [
    ...[-1, 1].flatMap((s) => [
      ...wheel(0.24, size(r.y) * 0.32, s, size(r.y) * 0.32),
      ...wheel(0.82, size(r.y) * 0.18, s, size(r.y) * 0.18),
    ]),
    ...block(
      [at(r.x, 0.4), at(r.x, 0.98)],
      [at(r.y, 0.26), at(r.y, 0.6)],
      [z - size(r.z) * 0.2, z + size(r.z) * 0.2],
      red,
    ),
    ...block(
      [at(r.x, 0.06), at(r.x, 0.46)],
      [at(r.y, 0.3), at(r.y, 0.5)],
      [z - size(r.z) * 0.27, z + size(r.z) * 0.27],
      red,
    ),
    ...block(
      [at(r.x, 0.1), at(r.x, 0.42)],
      [at(r.y, 0.5), at(r.y, 0.95)],
      [z - size(r.z) * 0.22, z + size(r.z) * 0.22],
      0x3a4246,
    ),
    ...block(
      [at(r.x, 0.07), at(r.x, 0.45)],
      [at(r.y, 0.95), r.y[1]],
      [z - size(r.z) * 0.26, z + size(r.z) * 0.26],
      red,
    ),
    ...rod([at(r.x, 0.72), at(r.y, 0.6), z], [at(r.x, 0.72), at(r.y, 0.86), z], 0.015, 0x3a3d3f),
  ];
};
/** A basket of bars with a grip. */
export const basket = (r, c, { lifted = true } = {}) => {
  const y = at(r.y, lifted ? 0.62 : 0.8);
  const loop = (k, h) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([u, v]) => [mid(r.x) + (u * k * size(r.x)) / 2, h, mid(r.z) + (v * k * size(r.z)) / 2]);
  const [low, top] = [loop(0.78, r.y[0]), loop(1, y)];
  return [
    ...between(
      low,
      low.map(([x, h, z]) => [x, h + 0.015, z]),
      { sides: dark(c[0], 0.1) },
    ),
    ...low.flatMap((p, i) => {
      const j = (i + 1) % 4;
      return [
        ...beam(top[i], top[j], 0.03, light(c[0])),
        ...[0, 0.2, 0.4, 0.6, 0.8].flatMap((t) =>
          beam(along(p, low[j], t), along(top[i], top[j], t), 0.022, c[0]),
        ),
      ];
    }),
    ...[0, 1, 2, 3].flatMap((i) => {
      const q = (t) => [at(r.x, t), y + Math.sin(t * Math.PI) * (r.y[1] - y), mid(r.z)];
      return beam(q(i / 4), q((i + 1) / 4), 0.03, 0xa8843c);
    }),
  ];
};
/** Boots irons: two plates with teeth and straps. */
export const crampons = (r, c) =>
  r.x.flatMap((_, i) => {
    const x = [at(r.x, i ? 0.56 : 0.04), at(r.x, i ? 0.96 : 0.44)];
    return [
      ...block(x, [at(r.y, 0.4), at(r.y, 0.5)], r.z, c[0]),
      ...[0.05, 0.35, 0.65, 0.92].flatMap((t) =>
        x.flatMap((q) =>
          tip(
            ring(4, at(r.y, 0.42), 0.02, 0, [q + (q === x[0] ? 0.02 : -0.02), at(r.z, t)]),
            [q, r.y[0], at(r.z, t)],
            light(c[0]),
          ),
        ),
      ),
      ...[0.2, 0.75].flatMap((t) =>
        block(x, [at(r.y, 0.5), r.y[1]], [at(r.z, t), at(r.z, t) + 0.03], 0x9a5f38),
      ),
    ];
  });
/** Ribs along a spine. `skull` adds a head at one end. */
export const skeleton = lengthwise((r, c, { ribs = 6, skull = false } = {}) => {
  const bone = c[0];
  const z = mid(r.z);
  const h = size(r.y);
  const y = (t) => r.y[0] + h * (0.55 + 0.35 * Math.sin(t * Math.PI));
  const X = [r.x[0] + size(r.x) * 0.06, at(r.x, skull ? 0.78 : 0.96)];
  const n = 7;
  return [
    ...Array.from({ length: n }, (_, i) =>
      rod(
        [at(X, i / n), y(i / n), z],
        [at(X, (i + 0.82) / n), y((i + 0.82) / n), z],
        Math.min(0.06, h * 0.09),
        bone,
      ),
    ).flat(),
    ...Array.from({ length: ribs }, (_, i) => 0.18 + (0.66 * i) / ribs).flatMap((t) =>
      [-1, 1].flatMap((s) => {
        const w = size(r.z) * 0.42 * (0.7 + 0.3 * Math.sin(t * Math.PI));
        const p = [
          [at(X, t), y(t), z],
          [at(X, t + 0.02), y(t) - h * 0.08, z + s * w * 0.8],
          [at(X, t + 0.03), r.y[0] + h * 0.26, z + s * w],
          [at(X, t + 0.03), r.y[0] + h * 0.05, z + s * w * 0.55],
        ];
        return p
          .slice(1)
          .flatMap((q, i) =>
            rod(p[i], q, Math.min(0.03, h * 0.05), i % 2 ? bone : dark(bone, 0.08), 5),
          );
      }),
    ),
    ...(skull
      ? [
          ...block(
            [at(r.x, 0.8), at(r.x, 0.93)],
            [at(r.y, 0.45), at(r.y, 0.85)],
            [z - size(r.z) * 0.16, z + size(r.z) * 0.16],
            bone,
            { top: { x: [at(r.x, 0.82), at(r.x, 0.91)] } },
          ),
          ...block(
            [at(r.x, 0.93), r.x[1]],
            [at(r.y, 0.45), at(r.y, 0.65)],
            [z - size(r.z) * 0.09, z + size(r.z) * 0.09],
            light(bone, 0.05),
          ),
        ]
      : []),
  ];
});
/** A thin sheet of paper, cloth or leather, a little bent. */
export const sheetOf = (r, c, { bow = 0.4 } = {}) => {
  const isX = longX(r);
  const h = Math.max(0.006, size(r.y));
  const t = Math.min(0.008, h);
  return steps(0, 1, 0.25).flatMap(([a, b]) => {
    const y = (q) => r.y[0] + (h - t) * bow * Math.sin(q * Math.PI) * 2 * 0.5;
    return isX
      ? between(
          [
            [at(r.x, a), y(a), r.z[0]],
            [at(r.x, b), y(b), r.z[0]],
            [at(r.x, b), y(b), r.z[1]],
            [at(r.x, a), y(a), r.z[1]],
          ],
          [
            [at(r.x, a), y(a) + t, r.z[0]],
            [at(r.x, b), y(b) + t, r.z[0]],
            [at(r.x, b), y(b) + t, r.z[1]],
            [at(r.x, a), y(a) + t, r.z[1]],
          ],
          { sides: c[0] },
        )
      : between(
          [
            [r.x[0], y(a), at(r.z, a)],
            [r.x[1], y(a), at(r.z, a)],
            [r.x[1], y(b), at(r.z, b)],
            [r.x[0], y(b), at(r.z, b)],
          ],
          [
            [r.x[0], y(a) + t, at(r.z, a)],
            [r.x[1], y(a) + t, at(r.z, a)],
            [r.x[1], y(b) + t, at(r.z, b)],
            [r.x[0], y(b) + t, at(r.z, b)],
          ],
          { sides: c[0] },
        );
  });
};
export const hollowBrick = (r, c) => [
  ...block(r.x, r.y, r.z, c[0]),
  ...[0.12, 0.4, 0.68].flatMap((t) =>
    longX(r)
      ? block(
          [at(r.x, t), at(r.x, t + 0.2)],
          [r.y[1], r.y[1] + 0.003],
          inset(r.z, size(r.z) * 0.22),
          dark(c[0], 0.45),
        )
      : block(
          inset(r.x, size(r.x) * 0.22),
          [r.y[1], r.y[1] + 0.003],
          [at(r.z, t), at(r.z, t + 0.2)],
          dark(c[0], 0.45),
        ),
  ),
];
/** A horseshoe, lying or hanging. */
export const horseShoe = (r, c) => {
  const flatRoom = size(r.y) < size(r.x) * 0.6;
  const v = flatRoom ? r.z : r.y;
  const p = (t) => {
    const a = 0.35 + t * (2 * Math.PI - 0.7) - Math.PI / 2;
    const [u, w] = [
      mid(r.x) + (Math.cos(a) * size(r.x) * 0.84) / 2,
      mid(v) + (Math.sin(a) * size(v) * 0.84) / 2,
    ];
    return flatRoom ? [u, mid(r.y), w] : [u, w, mid(r.z)];
  };
  return Array.from({ length: 9 }, (_, i) =>
    beam(p(i / 9), p((i + 1) / 9), 0.05, c[0], 0.03),
  ).flat();
};
/** Three logs that burnt to coal. */
export const burntLogs = (r) =>
  [
    [
      [0.05, 0.25],
      [0.95, 0.75],
    ],
    [
      [0.1, 0.85],
      [0.9, 0.2],
    ],
    [
      [0.3, 0.05],
      [0.65, 0.95],
    ],
  ].flatMap(([[a, b], [d, e]], i) =>
    tube(
      [at(r.x, a), at(r.y, 0.25 + i * 0.24), at(r.z, b)],
      [at(r.x, d), at(r.y, 0.25 + i * 0.24), at(r.z, e)],
      size(r.y) * 0.2,
      size(r.y) * 0.16,
      6,
      i % 2 ? 0x2b2624 : 0x3a322e,
      { face: 0x4d3a30 },
    ),
  );
/** Stones on top of each other. */
export const cairn = (r, c) => {
  let y = r.y[0];
  return [1, 0.82, 0.66, 0.5, 0.36].flatMap((k, i) => {
    const h = size(r.y) * [0.26, 0.23, 0.2, 0.17, 0.14][i];
    const w = [size(r.x) * k * 0.5, size(r.z) * k * 0.5];
    const s = i % 2 ? 0.03 : -0.02;
    const made = rock(
      {
        x: [mid(r.x) - w[0] + s, mid(r.x) + w[0] + s],
        y: [y, y + h * 1.05],
        z: [mid(r.z) - w[1], mid(r.z) + w[1]],
      },
      { seed: i + 2, stone: c[0], snow: 2 },
    );
    y += h;
    return made;
  });
};
/** Open shelves along a round wall: `points` tell which part of the circle around 0 it stands at. */
export const arcCase = (r, c, points) => {
  const far = points.map(([x, , z]) => Math.hypot(x, z));
  const [r0, r1] = [Math.min(...far), Math.max(...far)];
  const middle = Math.atan2(
    points.reduce((s, p) => s + p[2], 0),
    points.reduce((s, p) => s + p[0], 0),
  );
  const turn = points.map(
    ([x, , z]) => ((Math.atan2(z, x) - middle + 3 * Math.PI) % (2 * Math.PI)) - Math.PI,
  );
  const [a0, a1] = [middle + Math.min(...turn), middle + Math.max(...turn)];
  const n = Math.max(2, Math.round(((a1 - a0) * r1) / 0.9));
  const at2 = (t, k) => {
    const a = a0 + (a1 - a0) * t;
    return [Math.cos(a) * k, Math.sin(a) * k];
  };
  const slab = (t0, t1, k0, k1, y, color) => {
    const q = [at2(t0, k0), at2(t1, k0), at2(t1, k1), at2(t0, k1)];
    return between(
      q.map(([x, z]) => [x, y[0], z]),
      q.map(([x, z]) => [x, y[1], z]),
      { sides: color },
    );
  };
  return Array.from({ length: n }, (_, i) => i).flatMap((i) => [
    ...[0.02, 0.27, 0.52, 0.77, 0.97].flatMap((t) =>
      slab(i / n, (i + 1) / n, r0, r1 - 0.03, [at(r.y, t), at(r.y, t) + 0.05], light(c[0], 0.05)),
    ),
    ...slab(i / n, i / n + 0.03, r0, r1, r.y, c[0]),
    ...(i === n - 1 ? slab(0.97, 1, r0, r1, r.y, c[0]) : []),
  ]);
};
/** Two beds over each other in a cupboard with shelves at both sides. */
export const wallBunk = (r, c) => {
  const w = Math.min(0.5, size(r.z) * 0.16);
  const inner = inset(r.z, w);
  return [
    ...[
      [r.z[0], r.z[0] + w],
      [r.z[1] - w, r.z[1]],
    ].flatMap((z) => facing(1, { x: r.x, y: r.y, z }, (q) => openCase(q, c, { rows: 5 }))),
    ...block([r.x[0], r.x[0] + 0.05], r.y, inner, dark(c[0], 0.15)),
    ...[0.1, 0.54].flatMap((t) => [
      ...block(r.x, [at(r.y, t), at(r.y, t) + 0.16], inner, c[0]),
      ...mattress(
        { x: inset(r.x, 0.06), y: [at(r.y, t) + 0.16, at(r.y, t) + 0.36], z: inset(inner, 0.04) },
        [0x9a7f74],
        { blanket: 0x8c5a4e },
      ),
    ]),
    ...block(r.x, [r.y[1] - 0.06, r.y[1]], r.z, light(c[0])),
  ];
};
export const steelChair = chair;
export const steelShelf = shelf;
/** The dashboard, the wheel, the floor and two seats of a car, with the nose at -z. */
export const carInside = (r) => {
  const seat = 0x9b9ea0;
  const y = r.y[0];
  const h = size(r.y);
  const z = r.z;
  return [
    ...block(r.x, [y, y + 0.05], z, 0x5a5d5f),
    ...block(r.x, [y + h * 0.42, y + h * 0.7], [z[0], at(z, 0.2)], 0x4a4d50, {
      top: { z: [z[0], at(z, 0.13)] },
    }),
    ...[0.15, 0.5].flatMap((t) =>
      block(
        [at(r.x, t), at(r.x, t + 0.3)],
        [y + h * 0.52, y + h * 0.6],
        [at(z, 0.195), at(z, 0.205)],
        0x26292b,
      ),
    ),
    ...tube(
      [at(r.x, 0.28), y + h * 0.56, at(z, 0.22)],
      [at(r.x, 0.28), y + h * 0.66, at(z, 0.33)],
      0.03,
      0.02,
      6,
      0x2a2c2e,
    ),
    ...handWheel(
      {
        x: [at(r.x, 0.28) - 0.19, at(r.x, 0.28) + 0.19],
        y: [y + h * 0.66 - 0.19, y + h * 0.66 + 0.19],
        z: [at(z, 0.33), at(z, 0.35)],
      },
      [0x25282a],
    ),
    ...block(
      [at(r.x, 0.45), at(r.x, 0.55)],
      [y, y + h * 0.26],
      [at(z, 0.2), at(z, 0.75)],
      0x45484b,
    ),
    ...[0.08, 0.58].flatMap((t) =>
      cabinSeat(
        { x: [at(r.x, t), at(r.x, t + 0.34)], y: [y, y + h * 0.98], z: [at(z, 0.42), z[1]] },
        [seat],
      ).map((q) => q),
    ),
  ];
};
export { SNOW };
export const snowMound = (r, seed = 2) => drift(r, seed);

/** A toilet: a bowl with a lid and the tank behind it. */
export const waterCloset = (r, c) => {
  const x = mid(r.x);
  const w = size(r.x) * 0.42;
  const seat = r.y[0] + Math.min(0.5, size(r.y) * 0.42);
  const front = at(r.z, 0.62);
  return [
    ...between(
      ring(8, r.y[0], w * 0.62, 0, [x, front]),
      ring(8, seat - 0.06, w * 0.96, 0, [x, front]),
      { sides: c[0] },
    ),
    ...between(ring(8, seat - 0.06, w, 0, [x, front]), ring(8, seat, w, 0, [x, front]), {
      sides: light(c[0], 0.2),
      lid: light(c[0], 0.2),
    }),
    ...between(
      ring(8, seat, w * 0.62, 0, [x, front]),
      ring(8, seat + 0.006, w * 0.62, 0, [x, front]),
      { sides: dark(c[0], 0.45) },
    ),
    ...block([x - w * 0.5, x + w * 0.5], [r.y[0], seat], [r.z[0], front], dark(c[0], 0.06)),
    ...block(inset(r.x, 0.02), [seat, r.y[1] - 0.05], [r.z[0], at(r.z, 0.28)], c[0]),
    ...block(r.x, [r.y[1] - 0.05, r.y[1]], [r.z[0], at(r.z, 0.3)], light(c[0], 0.15)),
  ];
};
/** A tub of sheet metal on four small wheels, for a mine. */
export const oreCart = lengthwise((r, c) => {
  const loop = (k, y) => loopAt(r, k, y);
  const low = at(r.y, 0.3);
  const top = r.y[1];
  const edge = loop(0.99, top);
  return [
    ...between(loop(0.72, low), loop(0.96, top - 0.04), { sides: c[0], lid: dark(c[0], 0.5) }),
    ...edge.flatMap((p, i) => beam(p, edge[(i + 1) % 4], 0.1, dark(c[0], 0.2))),
    ...block(
      [at(r.x, 0.12), at(r.x, 0.88)],
      [at(r.y, 0.2), low],
      inset(r.z, size(r.z) * 0.24),
      dark(c[0], 0.35),
    ),
    ...[0.24, 0.76].flatMap((t) =>
      [0.2, 0.8].flatMap((v) =>
        tube(
          [at(r.x, t), r.y[0] + size(r.y) * 0.14, at(r.z, v) - 0.05],
          [at(r.x, t), r.y[0] + size(r.y) * 0.14, at(r.z, v) + 0.05],
          size(r.y) * 0.14,
          size(r.y) * 0.14,
          8,
          dark(c[0], 0.45),
          { face: dark(c[0], 0.1) },
        ),
      ),
    ),
  ];
});
const loopAt = (r, k, y) =>
  [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([u, v]) => [mid(r.x) + (u * k * size(r.x)) / 2, y, mid(r.z) + (v * k * size(r.z)) / 2]);
/** A handle that ends in a flat blade: an oar or a spatula. */
export const paddle = lengthwise((r, c, { from = 0.74 } = {}) => {
  const [y, z] = [mid(r.y), mid(r.z)];
  const t = Math.max(0.006, size(r.y) * 0.3);
  return [
    ...rod(
      [r.x[0], y, z],
      [at(r.x, from), y, z],
      Math.max(0.008, Math.min(size(r.y), size(r.z)) * 0.24),
      c[0],
    ),
    ...between(
      [
        [at(r.x, from), y - t / 2, z - size(r.z) * 0.16],
        [at(r.x, from + 0.07), y - t / 2, r.z[0]],
        [r.x[1], y - t / 2, r.z[0]],
        [r.x[1], y - t / 2, r.z[1]],
        [at(r.x, from + 0.07), y - t / 2, r.z[1]],
        [at(r.x, from), y - t / 2, z + size(r.z) * 0.16],
      ],
      [
        [at(r.x, from), y + t / 2, z - size(r.z) * 0.16],
        [at(r.x, from + 0.07), y + t / 2, r.z[0]],
        [r.x[1], y + t / 2, r.z[0]],
        [r.x[1], y + t / 2, r.z[1]],
        [at(r.x, from + 0.07), y + t / 2, r.z[1]],
        [at(r.x, from), y + t / 2, z + size(r.z) * 0.16],
      ],
      { sides: light(c[0]) },
    ),
  ];
});
/** Boards nailed over a window, one above the other, each a little askew. */
export const windowBoards = (r, c, count = 3) => {
  const isX = longX(r);
  const [u, v] = isX ? [r.x, r.z] : [r.z, r.x];
  const h = size(r.y) / count;
  return Array.from({ length: count }, (_, i) => i).flatMap((i) => {
    const y = r.y[0] + h * (i + 0.5);
    const lean = h * (i % 2 ? 0.14 : -0.12);
    const p = (a, b) => (isX ? [a, b, mid(v)] : [mid(v), b, a]);
    return beam(
      p(u[0], y - lean),
      p(u[1], y + lean),
      Math.max(0.025, size(v) * 0.7),
      mix(c[0], i % 2 ? 0xffffff : 0, 0.06),
      h * 0.78,
    );
  });
};
/** Shelves around a corner that open to its outer side. The free quarter is at +x and +z. */
export const outerCornerCase = (r, c) => {
  const deep = Math.min(0.8, Math.min(size(r.x), size(r.z)) * 0.42);
  const one = (room, by) => facing(by, room, (q) => openCase(q, c, { rows: 2 }));
  return [
    ...one({ x: r.x, y: r.y, z: [r.z[0], r.z[0] + deep] }, 2),
    ...one({ x: [r.x[0], r.x[0] + deep], y: r.y, z: [r.z[0] + deep, r.z[1]] }, 3),
  ];
};
/** Two tables that meet in a corner. */
export const cornerTable = (r, c) => {
  const deep = Math.min(size(r.x), size(r.z)) * 0.46;
  const shelfAt = at(r.y, 0.4);
  return [
    ...table({ x: r.x, y: r.y, z: [r.z[0], r.z[0] + deep] }, c, [shelfAt, r.y[1]]),
    ...table({ x: [r.x[0], r.x[0] + deep], y: r.y, z: [r.z[0] + deep, r.z[1]] }, c, [
      shelfAt,
      r.y[1],
    ]),
  ];
};
/** A blade that is wider in its middle, upright. */
export const blade = (r, c) => {
  const isX = longX(r);
  const p = (t, s) =>
    isX
      ? [mid(r.x) + (s * size(r.x)) / 2, at(r.y, t), mid(r.z)]
      : [mid(r.x), at(r.y, t), mid(r.z) + (s * size(r.z)) / 2];
  const out = [
    [0, 0.25],
    [0.12, 0.35],
    [0.4, 0.95],
    [0.75, 1],
    [0.97, 0.6],
    [1, 0.2],
  ];
  return wall(
    isX ? 'z' : 'x',
    isX ? [mid(r.z) - 0.025, mid(r.z) + 0.025] : [mid(r.x) - 0.025, mid(r.x) + 0.025],
    [...out.map(([t, s]) => p(t, s)), ...[...out].reverse().map(([t, s]) => p(t, -s))].map(
      ([x, y, z]) => [isX ? x : z, y],
    ),
    c[0],
  );
};
/** A cone with a round tip: the nose of a propeller. */
export const noseCone = lengthwise((r, c) => {
  const p = (t, k) =>
    ring(9, 0, (size(r.y) / 2) * k).map(([a, , b]) => [
      at(r.x, t),
      mid(r.y) + a,
      mid(r.z) + (b * size(r.z)) / size(r.y),
    ]);
  return [
    [0, 1],
    [0.4, 0.95],
    [0.75, 0.66],
    [1, 0.2],
  ]
    .slice(1)
    .flatMap(([t, k], i, all) => {
      const [t0, k0] = i ? all[i - 1] : [0, 1];
      return between(p(t0, k0), p(t, k), { sides: i % 2 ? c[0] : light(c[0], 0.06) });
    });
});
/** A small lid that is bent along its front edge. */
export const bentLid = lengthwise((r, c) => [
  ...block(r.x, [r.y[1] - 0.02, r.y[1]], r.z, c[0]),
  ...block(r.x, r.y, [r.z[1] - 0.02, r.z[1]], light(c[0], 0.08)),
]);
export const socks = (r, c) =>
  [0, 1].flatMap((i) => {
    const x = [at(r.x, i * 0.52), at(r.x, i * 0.52 + 0.42)];
    const y = [r.y[0], r.y[0] + Math.max(0.02, size(r.y) * 0.6)];
    return [
      ...block(
        [mid(x) - size(x) * 0.28, mid(x) + size(x) * 0.28],
        y,
        [r.z[0], at(r.z, 0.66)],
        c[0],
      ),
      ...block(x, y, [at(r.z, 0.6), at(r.z, 0.88)], light(c[0], 0.06)),
      ...block(
        [mid(x) - size(x) * 0.3, mid(x) + size(x) * 0.3],
        [y[0], y[1] + 0.004],
        [r.z[0], at(r.z, 0.08)],
        light(c[0], 0.2),
      ),
    ];
  });
/** Cloth that lies on an edge and hangs down in front of it. The edge is at the back. */
export const clothOver = (r, c) => [
  ...block(r.x, [r.y[1] - 0.03, r.y[1]], r.z, light(c[0], 0.06)),
  ...steps(r.x[0], r.x[1], size(r.x) / 4).flatMap(([a, b], i) =>
    block(
      [a, b],
      [at(r.y, i % 2 ? 0 : 0.06), r.y[1] - 0.02],
      [r.z[0] + (i % 2 ? 0 : 0.015), r.z[0] + (i % 2 ? 0.03 : 0.045)],
      i % 2 ? c[0] : light(c[0], 0.05),
    ),
  ),
];
/** Two uprights with notches and bars, on a wall. */
export const rack = lengthwise((r, c, { bars = 3 } = {}) => [
  ...r.x.flatMap((x, i) => [
    ...block(i ? [x - 0.06, x] : [x, x + 0.06], r.y, [r.z[0], at(r.z, 0.4)], c[0]),
    ...Array.from({ length: bars - 1 }, (_, k) => at(r.y, (k + 0.35) / (bars - 1))).flatMap((y) => [
      ...block(i ? [x - 0.06, x] : [x, x + 0.06], [y, y + 0.04], r.z, c[0]),
      ...block(i ? [x - 0.06, x] : [x, x + 0.06], [y, y + 0.09], [r.z[1] - 0.03, r.z[1]], c[0]),
    ]),
  ]),
  ...Array.from({ length: bars }, (_, k) =>
    at(r.y, 0.06 + (0.88 * k) / Math.max(1, bars - 1)),
  ).flatMap((y) => block(r.x, [y - 0.03, y + 0.03], [r.z[0], at(r.z, 0.25)], light(c[0]))),
]);
/** The same upside down. */
export const overturned = (model, r) =>
  model.map(({ color, p }) => ({
    color,
    p: [p[0], p[2], p[1]].map(([x, y, z]) => [x, r.y[0] + r.y[1] - y, z]),
  }));
/** A flag that hangs down along its pole. */
export const restingFlag = (r, c) => {
  const p = [mid(r.x), mid(r.z)];
  const cloth = c.find((v) => v >> 16 > (v & 255) * 1.5) ?? 0xa8464a;
  return [
    ...between(ring(8, r.y[0], 0.17, 0, p), ring(8, r.y[0] + 0.05, 0.15, 0, p), {
      sides: 0x7a5f45,
    }),
    ...rod([p[0], r.y[0], p[1]], [p[0], r.y[1], p[1]], 0.018, 0x8d7a5c),
    ...[cloth, 0xc9c6c0, cloth].flatMap((tone, i) =>
      between(
        [
          [p[0] - 0.02, at(r.y, 0.42 + i * 0.05), p[1] + i * 0.05 - 0.07],
          [p[0] + 0.1, at(r.y, 0.45), p[1] + i * 0.05 - 0.07],
          [p[0] + 0.1, at(r.y, 0.45), p[1] + i * 0.05 - 0.02],
          [p[0] - 0.02, at(r.y, 0.42), p[1] + i * 0.05 - 0.02],
        ],
        [
          [p[0] - 0.01, at(r.y, 0.95), p[1] - 0.02],
          [p[0] + 0.05, at(r.y, 0.95), p[1] - 0.02],
          [p[0] + 0.05, at(r.y, 0.95), p[1] + 0.02],
          [p[0] - 0.01, at(r.y, 0.95), p[1] + 0.02],
        ],
        { sides: tone },
      ),
    ),
  ];
};
/** A round meter on a plate with its pipe. */
export const meter = (r, c) => {
  const d = [at(r.z, 0.2), r.z[1]];
  const y = at(r.y, 0.68);
  const w = Math.min(size(r.x), size(r.y)) * 0.3;
  const loop = (k, z) => ring(9, 0, w * k).map(([a, , b]) => [mid(r.x) + a, y + b, z]);
  return [
    ...block([mid(r.x) - w * 1.1, mid(r.x) + w * 1.1], [y - w * 1.6, r.y[1]], [r.z[0], d[0]], c[0]),
    ...between(loop(1, d[0]), loop(0.9, d[1] - 0.02), { sides: light(c[0], 0.08) }),
    ...between(loop(0.75, d[1] - 0.02), loop(0.7, d[1]), { sides: 0x9fb1b8 }),
    ...rod([mid(r.x), r.y[0], mid(d)], [mid(r.x), y - w, mid(d)], 0.03, dark(c[0], 0.1)),
  ];
};
export const towelBar = lengthwise((r, c) => {
  const [y, z] = [mid(r.y), at(r.z, 0.7)];
  return [
    ...rod([r.x[0] + 0.03, y, z], [r.x[1] - 0.03, y, z], 0.014, light(c[0], 0.1)),
    ...r.x.flatMap((x, i) => {
      const q = x + (i ? -0.03 : 0.03);
      return [
        ...rod([q, y, r.z[0] + 0.01], [q, y, z + 0.02], 0.02, c[0]),
        ...tube([q, y, r.z[0]], [q, y, r.z[0] + 0.015], 0.045, 0.045, 7, c[0]),
      ];
    }),
  ];
});
export const hangingHookOf = (r, c) => {
  const p = [mid(r.x), mid(r.z)];
  const y = r.y[0] + 0.16;
  return [
    ...rod([p[0], r.y[1], p[1]], [p[0], y, p[1]], 0.01, c[0], 5),
    ...[0, 1, 2, 3, 4].flatMap((i) => {
      const q = (k) => {
        const a = Math.PI / 2 - k * 0.9;
        return [p[0] + Math.cos(a) * 0.05, y - 0.05 + Math.sin(a) * 0.05, p[1]];
      };
      return rod(q(i), q(i + 1), 0.012, c[0], 5);
    }),
  ];
};
/** A skull with its nose at +z: of a person, or of an animal with a long snout and maybe antlers. */
export const skull = (r, c, { human = false, antlers = false } = {}) => {
  const bone = c[0];
  const top = antlers ? at(r.y, 0.42) : r.y[1];
  const h = top - r.y[0];
  const w = antlers ? 0.09 : size(r.x) / 2;
  const x = mid(r.x);
  const loop = (z, a, y0, y1) => [
    [x - a, y0 + (y1 - y0) * 0.25, z],
    [x - a * 0.6, y0, z],
    [x + a * 0.6, y0, z],
    [x + a, y0 + (y1 - y0) * 0.25, z],
    [x + a, y0 + (y1 - y0) * 0.7, z],
    [x + a * 0.6, y1, z],
    [x - a * 0.6, y1, z],
    [x - a, y0 + (y1 - y0) * 0.7, z],
  ];
  const y = (t) => r.y[0] + h * t;
  const line = human
    ? [
        loop(r.z[0], w * 0.55, y(0.4), y(0.86)),
        loop(at(r.z, 0.3), w, y(0.3), y(1)),
        loop(at(r.z, 0.72), w * 0.9, y(0.1), y(0.96)),
        loop(r.z[1], w * 0.55, y(0.02), y(0.66)),
      ]
    : [
        loop(r.z[0], w * 0.6, y(0.3), y(0.85)),
        loop(at(r.z, 0.28), w, y(0.15), y(1)),
        loop(at(r.z, 0.55), w * 0.75, y(0.15), y(0.86)),
        loop(r.z[1], w * 0.36, y(0.1), y(0.45)),
      ];
  const eye = human ? 0.9 : 0.42;
  return [
    ...line
      .slice(1)
      .flatMap((b, i) => between(line[i], b, { sides: i % 2 ? bone : light(bone, 0.06) })),
    ...[-1, 1].flatMap((s) =>
      block(
        [
          x + s * w * (human ? 0.42 : 0.78) - w * 0.18,
          x + s * w * (human ? 0.42 : 0.78) + w * 0.18,
        ],
        [y(0.5), y(0.68)],
        [at(r.z, eye) - (human ? 0 : 0.02), at(r.z, eye) + size(r.z) * 0.1],
        0x3a3626,
      ),
    ),
    ...(antlers
      ? [-1, 1].flatMap((s) => {
          const p = [
            [x + s * w * 0.6, top - 0.02, at(r.z, 0.2)],
            [x + s * size(r.x) * 0.32, at(r.y, 0.66), r.z[0]],
            [x + s * size(r.x) * 0.46, r.y[1], at(r.z, 0.25)],
          ];
          return [
            ...rod(p[0], p[1], 0.018, dark(bone, 0.12)),
            ...rod(p[1], p[2], 0.014, dark(bone, 0.12)),
            ...rod(p[1], [p[1][0], p[1][1] + 0.1, p[1][2] + 0.12], 0.012, dark(bone, 0.12), 5),
          ];
        })
      : []),
  ];
};
/** A photograph in a frame with a leg behind. */
export const deskPicture = (r, c) => {
  const isX = longX(r);
  const make = (q) => [
    ...plate(q.x, [at(q.z, 0.8), q.y[0]], [at(q.z, 0.45), q.y[1]], 0.02, c[0]),
    ...plate(
      inset(q.x, size(q.x) * 0.12),
      [at(q.z, 0.86), q.y[0] + size(q.y) * 0.1],
      [at(q.z, 0.52), q.y[1] - size(q.y) * 0.1],
      0.02,
      0xa9a89c,
    ),
    ...beam(
      [mid(q.x), at(q.y, 0.7), at(q.z, 0.5)],
      [mid(q.x), q.y[0], q.z[0]],
      0.05,
      dark(c[0], 0.15),
      0.015,
    ),
  ];
  return isX ? make(r) : facing(1, r, make);
};
/** A lamp in a cage on a round base; it looks down or to +z. */
export const cagedLamp = (r, c) => {
  const p = [mid(r.x), mid(r.z)];
  const [a, b] = [size(r.x) / 2, size(r.z) / 2];
  const loop = (k, y) =>
    ring(8, y, 1, 0).map(([u, , v]) => [p[0] + u * a * k, y, p[1] + v * b * k]);
  return [
    ...between(loop(1, at(r.y, 0.55)), loop(0.94, r.y[1]), { sides: c[0] }),
    ...between(loop(0.6, at(r.y, 0.12)), loop(0.72, at(r.y, 0.55)), { sides: 0xc9d6d8 }),
    ...loop(0.94, at(r.y, 0.55)).flatMap((q, i) =>
      i % 2
        ? []
        : rod(
            q,
            [p[0] + (q[0] - p[0]) * 0.5, r.y[0], p[1] + (q[2] - p[1]) * 0.5],
            0.008,
            dark(c[0], 0.2),
            5,
          ),
    ),
  ];
};
/** An open case with a signal pistol in it. */
export const pistolCase = (r, c) => {
  const o = c.find((v) => v >> 16 > (v & 255) * 1.8) ?? 0xc05a24;
  const z = mid(r.z);
  return [
    ...block(r.x, [r.y[0], at(r.y, 0.55)], r.z, o),
    ...block(inset(r.x, 0.025), [at(r.y, 0.55), at(r.y, 0.56)], inset(r.z, 0.025), 0x55585a),
    ...block(
      [at(r.x, 0.14), at(r.x, 0.66)],
      [at(r.y, 0.56), at(r.y, 0.7)],
      [z - 0.02, z + 0.025],
      0x232527,
    ),
    ...block(
      [at(r.x, 0.14), at(r.x, 0.3)],
      [at(r.y, 0.56), at(r.y, 0.68)],
      [z, z + size(r.z) * 0.28],
      0x232527,
    ),
    ...[0.2, 0.45, 0.7].flatMap((t) =>
      tube(
        [at(r.x, t + 0.05), at(r.y, 0.62), at(r.z, 0.16)],
        [at(r.x, t + 0.2), at(r.y, 0.62), at(r.z, 0.16)],
        0.014,
        0.014,
        6,
        0xa03a2c,
      ),
    ),
  ];
};
/** A camera on an arm: it looks to +z. */
export const watchCamera = (r, c) => [
  ...between(
    [
      [at(r.x, 0.1), at(r.y, 0.55), at(r.z, 0.25)],
      [at(r.x, 0.9), at(r.y, 0.55), at(r.z, 0.25)],
      [at(r.x, 0.9), at(r.y, 0.45), r.z[1] - 0.04],
      [at(r.x, 0.1), at(r.y, 0.45), r.z[1] - 0.04],
    ],
    [
      [at(r.x, 0.1), r.y[1], at(r.z, 0.25)],
      [at(r.x, 0.9), r.y[1], at(r.z, 0.25)],
      [at(r.x, 0.9), at(r.y, 0.92), r.z[1]],
      [at(r.x, 0.1), at(r.y, 0.92), r.z[1]],
    ],
    { sides: c[0] },
  ),
  ...block(
    [at(r.x, 0.3), at(r.x, 0.7)],
    [at(r.y, 0.55), at(r.y, 0.82)],
    [r.z[1] - 0.03, r.z[1] + 0.005],
    0x1f2324,
  ),
  ...rod(
    [mid(r.x), at(r.y, 0.6), at(r.z, 0.4)],
    [mid(r.x), at(r.y, 0.2), at(r.z, 0.2)],
    0.02,
    0x7d8688,
  ),
  ...block(inset(r.x, size(r.x) * 0.2), [r.y[0], at(r.y, 0.4)], [r.z[0], r.z[0] + 0.03], 0x7d8688),
];
/** A red lamp on a bent arm, or on a plate when it is not deep. */
export const alarmLamp = (r, c) => {
  const lamp = 0xb04a40;
  const p = [mid(r.x), at(r.y, 0.7)];
  const isLong = size(r.z) > size(r.x) * 2;
  const at2 = isLong ? [p[0], r.y[1] - 0.05, r.z[1] - 0.06] : [p[0], p[1], at(r.z, 0.75)];
  return [
    ...block([p[0] - 0.05, p[0] + 0.05], [r.y[0], at(r.y, 0.35)], [r.z[0], r.z[0] + 0.02], c[0]),
    ...rod(
      [p[0], at(r.y, 0.2), r.z[0] + 0.02],
      [p[0], r.y[1] - 0.05, at(r.z, isLong ? 0.4 : 0.3)],
      0.014,
      c[0],
    ),
    ...rod([p[0], r.y[1] - 0.05, at(r.z, isLong ? 0.4 : 0.3)], at2, 0.014, c[0]),
    ...tube(at2, [at2[0], at2[1] - 0.07, at2[2]], 0.045, 0.04, 8, lamp),
  ];
};
/** A heavy joint of a wagon: a box with a round pin. */
export const wagonJoint = lengthwise((r, c) => [
  ...block([r.x[0], at(r.x, 0.62)], inset(r.y, size(r.y) * 0.12), r.z, c[0], { lid: light(c[0]) }),
  ...tube(
    [at(r.x, 0.74), r.y[0], mid(r.z)],
    [at(r.x, 0.74), r.y[1], mid(r.z)],
    size(r.z) * 0.42,
    size(r.z) * 0.42,
    8,
    dark(c[0], 0.1),
    { face: light(c[0], 0.08) },
  ),
  ...block(
    [at(r.x, 0.2), at(r.x, 0.4)],
    [r.y[0], r.y[1]],
    inset(r.z, size(r.z) * 0.3),
    light(c[0], 0.05),
  ),
]);
/** A cup with two handles on a wooden foot. */
export const trophy = (r, c) => {
  const p = [mid(r.x), mid(r.z)];
  const w = size(r.x) / 2;
  const metal = c[0];
  const wood = c.find((v) => v >> 16 > (v & 255) * 1.4) ?? 0x7d5a42;
  return [
    ...block(
      inset(r.x, size(r.x) * 0.08),
      [r.y[0], at(r.y, 0.14)],
      inset(r.z, size(r.z) * 0.08),
      wood,
    ),
    ...rod([p[0], at(r.y, 0.14), p[1]], [p[0], at(r.y, 0.46), p[1]], w * 0.14, metal),
    ...between(ring(8, at(r.y, 0.46), w * 0.24, 0, p), ring(8, at(r.y, 0.7), w * 0.66, 0, p), {
      sides: metal,
    }),
    ...between(ring(8, at(r.y, 0.7), w * 0.66, 0, p), ring(8, r.y[1], w * 0.78, 0, p), {
      sides: light(metal),
      lid: dark(metal, 0.4),
    }),
    ...[-1, 1].flatMap((s) => [
      ...rod(
        [p[0] + s * w * 0.62, at(r.y, 0.92), p[1]],
        [p[0] + s * w, at(r.y, 0.8), p[1]],
        w * 0.07,
        metal,
        5,
      ),
      ...rod(
        [p[0] + s * w, at(r.y, 0.8), p[1]],
        [p[0] + s * w * 0.5, at(r.y, 0.6), p[1]],
        w * 0.07,
        metal,
        5,
      ),
    ]),
  ];
};
/** A ship's propeller: broad blades around a hub on an upright axis. */
export const shipScrew = (r, c, { blades = 4 } = {}) => {
  const p = [mid(r.x), mid(r.z)];
  const w = Math.min(size(r.x), size(r.z)) / 2;
  return [
    ...between(ring(8, r.y[0], w * 0.17, 0, p), ring(8, r.y[1], w * 0.12, 0, p), {
      sides: light(c[0]),
    }),
    ...Array.from({ length: blades }, (_, i) => (i / blades) * 2 * Math.PI + 0.4).flatMap(
      (a, i) => {
        const q = (k, s, h) => [
          p[0] + Math.cos(a + s) * w * k,
          at(r.y, h),
          p[1] + Math.sin(a + s) * w * k,
        ];
        const low = [
          q(0.14, -0.5, 0.2),
          q(0.62, -0.42, 0.1),
          q(0.98, -0.12, 0.3),
          q(0.95, 0.22, 0.6),
          q(0.55, 0.46, 0.8),
          q(0.14, 0.6, 0.72),
        ];
        return between(
          low,
          low.map(([x, y, z]) => [x, y + 0.08, z]),
          { sides: mix(c[0], i % 2 ? 0xffffff : 0, 0.06) },
        );
      },
    ),
  ];
};
