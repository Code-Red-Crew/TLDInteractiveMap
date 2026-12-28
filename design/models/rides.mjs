import { along, beam, between, block, COLORS, facing, mix, plate, steps, tube } from './kit.mjs';
import { handWheel } from './rooms.mjs';
import { drift } from './rocks.mjs';

// The car, the pickup, the helicopter and the hunters' blind: each one drawing for the open map and for the inside, so that both look the same. Their nose is at -x, the ground at 0.
// `isOpen` draws what is behind the glass and leaves the glass out.

const SNOW = COLORS.snowBlue;
const DARK = 0x26292b;
const SEAT = 0xa3a4a5;
const LAMP = 0x8a3a34;
const pair = (make) => [-1, 1].flatMap((s) => make(s));
const span = (s, a, b) => (s > 0 ? [a, b] : [-b, -a]);

/** A wheel with a rim of ten sectors, half in the body. */
const wheelAt = (x, z, s, r, wide = 0.22) => {
  const outer = z * s;
  return [
    ...tube([x, r, outer - s * wide], [x, r, outer], r, r, 12, 0x2c2f31, { face: 0x3a3d3f }),
    ...tube([x, r, outer - s * 0.02], [x, r, outer + s * 0.012], r * 0.64, r * 0.6, 10, 0x85898b, {
      face: 0x9a9ea0,
    }),
    ...[0, 1, 2, 3, 4].flatMap((i) => {
      const a = (i / 5) * 2 * Math.PI;
      return beam(
        [x + Math.cos(a) * r * 0.14, r + Math.sin(a) * r * 0.14, outer + s * 0.012],
        [x + Math.cos(a) * r * 0.56, r + Math.sin(a) * r * 0.56, outer + s * 0.012],
        0.05,
        0x6b6f71,
        0.012,
      );
    }),
    ...tube([x, r, outer], [x, r, outer + s * 0.03], r * 0.14, r * 0.12, 6, 0x5b5f61),
  ];
};
/** One side of a body from [x0, x1, low, high] pieces, a little narrower at its top. */
const flank = (s, z, pieces, color) =>
  pieces.flatMap(([a, b, low, high, tone = color]) =>
    between(
      [
        [a, low, span(s, z - 0.05, z)[0]],
        [b, low, span(s, z - 0.05, z)[0]],
        [b, low, span(s, z - 0.05, z)[1]],
        [a, low, span(s, z - 0.05, z)[1]],
      ],
      [
        [a, high, span(s, z - 0.05, z)[0]],
        [b, high, span(s, z - 0.05, z)[0]],
        [b, high, span(s, z - 0.05, z)[1]],
        [a, high, span(s, z - 0.05, z)[1]],
      ],
      { sides: tone },
    ),
  );
const chairAt = (x, z, y, wide = 0.5) => [
  ...block([x, x + 0.52], [y, y + 0.16], [z - wide / 2 + 0.04, z + wide / 2 - 0.04], 0x54585a),
  ...block([x - 0.02, x + 0.54], [y + 0.16, y + 0.31], [z - wide / 2, z + wide / 2], SEAT, {
    top: { x: [x + 0.02, x + 0.52], z: [z - wide / 2 + 0.03, z + wide / 2 - 0.03] },
  }),
  ...between(
    [
      [x + 0.42, y + 0.22, z - wide / 2],
      [x + 0.57, y + 0.22, z - wide / 2],
      [x + 0.57, y + 0.22, z + wide / 2],
      [x + 0.42, y + 0.22, z + wide / 2],
    ],
    [
      [x + 0.57, y + 0.82, z - wide / 2 + 0.04],
      [x + 0.68, y + 0.82, z - wide / 2 + 0.04],
      [x + 0.68, y + 0.82, z + wide / 2 - 0.04],
      [x + 0.57, y + 0.82, z + wide / 2 - 0.04],
    ],
    { sides: mix(SEAT, 0xffffff, 0.07) },
  ),
  ...block([x + 0.61, x + 0.7], [y + 0.86, y + 1.03], [z - 0.14, z + 0.14], SEAT),
];
/** The dashboard with instruments, a glove box, pedals and the wheel on the driver's side. */
const cockpit = (x, y, wide) => [
  ...between(
    [
      [x, y + 0.34, -wide],
      [x + 0.42, y + 0.4, -wide],
      [x + 0.42, y + 0.4, wide],
      [x, y + 0.34, wide],
    ],
    [
      [x, y + 0.7, -wide],
      [x + 0.3, y + 0.68, -wide],
      [x + 0.3, y + 0.68, wide],
      [x, y + 0.7, wide],
    ],
    { sides: 0x8f9193, lid: 0x9b9d9f },
  ),
  ...block([x + 0.35, x + 0.38], [y + 0.5, y + 0.64], [wide * 0.28, wide * 0.72], DARK),
  ...block([x + 0.385, x + 0.4], [y + 0.44, y + 0.6], [-wide * 0.82, -wide * 0.26], 0x7b7d80),
  ...block([x + 0.37, x + 0.4], [y + 0.46, y + 0.62], [-0.12, 0.12], 0x33373a),
  ...tube([x + 0.36, y + 0.54, wide * 0.5], [x + 0.56, y + 0.6, wide * 0.5], 0.03, 0.025, 6, DARK),
  ...facing(
    1,
    {
      x: [-(wide * 0.5) - 0.19, -(wide * 0.5) + 0.19],
      y: [y + 0.42, y + 0.8],
      z: [x + 0.55, x + 0.59],
    },
    (r) => handWheel(r, [DARK]),
  ),
  ...block([x + 0.5, x + 1.5], [y, y + 0.16], [-0.12, 0.12], 0x4b4f52),
  ...beam([x + 0.66, y + 0.16, 0], [x + 0.72, y + 0.36, 0], 0.03, DARK),
];
const nose = (x, y, w, color) => [
  ...block([x + 0.02, x + 0.07], [y[0] + 0.02, y[1]], [-w * 0.6, w * 0.6], 0x3b3f42),
  ...[0.2, 0.42, 0.64, 0.86].flatMap((t) =>
    block(
      [x, x + 0.03],
      [y[0] + (y[1] - y[0]) * t, y[0] + (y[1] - y[0]) * t + 0.02],
      [-w * 0.58, w * 0.58],
      mix(color, 0, 0.2),
    ),
  ),
  ...pair((s) =>
    block([x + 0.005, x + 0.07], [y[0] + 0.03, y[1] - 0.01], span(s, w * 0.62, w * 0.94), 0xc3cbcc),
  ),
];
/** What is under a bonnet that is gone. */
const engineBay = (x, y, w) => [
  ...block([x[0] + 0.1, x[1]], [y[0], y[0] + 0.05], [-w + 0.1, w - 0.1], 0x1f2224),
  ...block([x[0] + 0.45, x[1] - 0.35], [y[0] + 0.05, y[1] - 0.12], [-0.3, 0.3], 0x4a4e50),
  ...block([x[0] + 0.55, x[1] - 0.45], [y[1] - 0.12, y[1] - 0.05], [-0.2, 0.2], 0x6a6d6f),
  ...block([x[0] + 0.12, x[0] + 0.2], [y[0], y[1] - 0.06], [-0.5, 0.5], 0x33373a),
  ...block([x[1] - 0.45, x[1] - 0.15], [y[0] + 0.05, y[1] - 0.14], [0.45, 0.66], 0x2a3f52),
  ...tube(
    [x[0] + 0.5, y[1] - 0.1, -0.5],
    [x[1] - 0.4, y[1] - 0.16, -0.36],
    0.05,
    0.05,
    6,
    0x5d4a40,
  ),
];
const mirror = (x, y, w) =>
  pair((s) => [
    ...beam([x, y, s * w], [x, y + 0.05, s * (w + 0.12)], 0.03, DARK),
    ...block([x - 0.03, x + 0.04], [y, y + 0.12], span(s, w + 0.1, w + 0.27), 0x6b6f71),
  ]);

/** A car with four doors. */
export function saloon({
  paint = 0x4d6271,
  isOpen = false,
  snow = true,
  bonnet = true,
  boot = true,
} = {}) {
  const w = 0.97;
  const [f, b] = [-2.72, 2.72];
  const shade = mix(paint, 0, 0.16);
  const pale = mix(paint, 0xffffff, 0.07);
  const [sill, belt, roof] = [0.38, 1.16, 1.8];
  const wheels = [-1.88, 1.5];
  const cab = [-0.86, 1.92];
  const top = [-0.36, 1.18];
  const pillar = (x0, x1, thick, tone = paint) =>
    pair((s) =>
      beam([x0, belt, s * (w - 0.05)], [x1, roof - 0.03, s * (w - 0.17)], thick, tone, 0.05),
    );
  return [
    ...block([f + 0.35, b - 0.35], [0.28, sill], [-w + 0.25, w - 0.25], DARK),
    ...pair((s) => [
      ...flank(
        s,
        w,
        [
          [f + 0.12, -2.34, sill, 0.98],
          [-2.34, -1.42, 0.82, 1.02],
          [-1.42, cab[0], sill, 1.1],
          [cab[0], 1.04, sill, belt],
          [1.04, 1.96, 0.82, belt],
          [1.96, b - 0.1, sill + 0.06, 1.1],
        ],
        paint,
      ),
      ...block([-1.42, 1.04], [sill, sill + 0.08], span(s, w - 0.03, w + 0.02), shade),
      ...block([f + 0.2, b - 0.15], [0.86, 0.89], span(s, w - 0.02, w + 0.008), pale),
      ...[-0.8, 0.52].flatMap((x) =>
        block([x, x + 0.015], [sill + 0.08, belt], span(s, w - 0.02, w + 0.006), shade),
      ),
      ...[0.34, 1.0].flatMap((x) =>
        block([x - 0.14, x], [0.98, 1.02], span(s, w, w + 0.02), 0x8d9193),
      ),
      ...wheelAt(wheels[0], w + 0.02, s, 0.39),
      ...wheelAt(wheels[1], w + 0.02, s, 0.39),
      ...wheels.flatMap((x) =>
        block([x - 0.44, x + 0.44], [0.3, 0.84], span(s, w - 0.3, w - 0.26), 0x1d1f21),
      ),
    ]),
    // Bonnet and front.
    ...(bonnet
      ? [
          ...between(
            [
              [f + 0.1, 0.92, -w + 0.02],
              [cab[0] + 0.02, 1.08, -w + 0.02],
              [cab[0] + 0.02, 1.08, w - 0.02],
              [f + 0.1, 0.92, w - 0.02],
            ],
            [
              [f + 0.12, 0.97, -w + 0.06],
              [cab[0] + 0.02, 1.15, -w + 0.06],
              [cab[0] + 0.02, 1.15, w - 0.06],
              [f + 0.12, 0.97, w - 0.06],
            ],
            { sides: paint },
          ),
          ...(snow
            ? between(
                [
                  [f + 0.3, 0.98, -0.8],
                  [cab[0] - 0.1, 1.14, -0.8],
                  [cab[0] - 0.1, 1.14, 0.8],
                  [f + 0.3, 0.98, 0.8],
                ],
                [
                  [f + 0.42, 1.08, -0.66],
                  [cab[0] - 0.2, 1.25, -0.7],
                  [cab[0] - 0.2, 1.25, 0.7],
                  [f + 0.42, 1.08, 0.66],
                ],
                { sides: SNOW },
              )
            : []),
        ]
      : engineBay([f + 0.1, cab[0]], [0.55, 1.05], w)),
    ...block([f + 0.1, f + 0.16], [0.6, 0.97], [-w + 0.02, w - 0.02], paint),
    ...nose(f + 0.05, [0.66, 0.92], w, paint),
    ...block([f - 0.04, f + 0.14], [0.42, 0.64], [-w - 0.02, w + 0.02], 0x303437),
    ...block([f - 0.05, f - 0.03], [0.48, 0.6], [-0.2, 0.2], 0xb9bcb8),
    // Boot and back.
    ...(boot
      ? block([cab[1] - 0.06, b - 0.08], [sill + 0.1, 1.12], [-w + 0.03, w - 0.03], paint, {
          top: { x: [cab[1] - 0.06, b - 0.14], z: [-w + 0.08, w - 0.08] },
        })
      : [
          ...block([cab[1] - 0.06, b - 0.08], [sill + 0.1, 0.62], [-w + 0.05, w - 0.05], 0x2a2d2f),
          ...block([b - 0.14, b - 0.08], [sill + 0.1, 1.02], [-w + 0.03, w - 0.03], paint),
        ]),
    ...(snow && boot
      ? block([cab[1] + 0.06, b - 0.2], [1.12, 1.2], [-0.78, 0.78], SNOW, {
          top: { x: [cab[1] + 0.12, b - 0.28], z: [-0.66, 0.66] },
        })
      : []),
    ...pair((s) => block([b - 0.09, b - 0.05], [0.76, 0.95], span(s, 0.42, w - 0.05), LAMP)),
    ...block([b - 0.12, b + 0.04], [0.44, 0.66], [-w - 0.02, w + 0.02], 0x303437),
    ...block([b - 0.09, b - 0.04], [0.74, 0.9], [-0.22, 0.22], 0xb9bcb8),
    ...mirror(cab[0] + 0.2, belt + 0.02, w),
    // Pillars and roof.
    ...pillar(cab[0] + 0.02, top[0], 0.07),
    ...pillar(0.52, 0.52, 0.08, shade),
    ...pillar(cab[1] - 0.02, top[1], 0.12),
    ...block([top[0] - 0.04, top[1] + 0.04], [roof - 0.05, roof], [-w + 0.13, w - 0.13], paint, {
      top: { x: [top[0] + 0.04, top[1] - 0.04], z: [-w + 0.2, w - 0.2] },
    }),
    ...(snow
      ? block([top[0] + 0.1, top[1] - 0.1], [roof, roof + 0.09], [-0.66, 0.66], SNOW, {
          top: { x: [top[0] + 0.2, top[1] - 0.2], z: [-0.54, 0.54] },
        })
      : []),
    ...(isOpen
      ? [
          ...block(cab, [sill, sill + 0.06], [-w + 0.05, w - 0.05], 0x5d6062),
          ...cockpit(cab[0] + 0.02, sill + 0.06, w - 0.1),
          ...pair((s) => chairAt(0, s * 0.44, sill + 0.06)),
          ...block([1.0, 1.56], [sill + 0.06, sill + 0.36], [-w + 0.12, w - 0.12], SEAT, {
            top: { x: [1.04, 1.56] },
          }),
          ...between(
            [
              [1.42, sill + 0.3, -w + 0.12],
              [1.58, sill + 0.3, -w + 0.12],
              [1.58, sill + 0.3, w - 0.12],
              [1.42, sill + 0.3, w - 0.12],
            ],
            [
              [1.6, sill + 0.9, -w + 0.18],
              [1.72, sill + 0.9, -w + 0.18],
              [1.72, sill + 0.9, w - 0.18],
              [1.6, sill + 0.9, w - 0.18],
            ],
            { sides: mix(SEAT, 0xffffff, 0.07) },
          ),
          ...block([1.7, cab[1]], [sill + 0.7, belt - 0.02], [-w + 0.08, w - 0.08], 0x8f9193),
          ...pair((s) => [
            ...block(
              [cab[0] + 0.1, 1.86],
              [sill + 0.06, belt - 0.03],
              span(s, w - 0.08, w - 0.05),
              0x35393b,
            ),
            ...[-0.55, 0.72].flatMap((x) => [
              ...block([x, x + 0.72], [0.74, 0.8], span(s, w - 0.16, w - 0.08), 0x6b6e70),
              ...block([x + 0.1, x + 0.2], [0.95, 0.98], span(s, w - 0.1, w - 0.08), 0xb0b3b4),
            ]),
          ]),
        ]
      : [
          ...block(
            [cab[0] + 0.04, cab[1] - 0.05],
            [belt, roof - 0.05],
            [-w + 0.09, w - 0.09],
            0x3f4d55,
            { top: { x: [top[0] + 0.02, top[1] - 0.02], z: [-w + 0.2, w - 0.2] } },
          ),
          ...block([cab[0], cab[1]], [sill, belt], [-w + 0.06, w - 0.06], shade),
        ]),
  ];
}
/** A pickup with two doors and an open bed. `rack` and `rail` make it a truck of the railway. */
export function pickup({
  paint = 0x4c6079,
  isOpen = false,
  snow = true,
  bonnet = true,
  rail = false,
  bedSnow = snow,
} = {}) {
  const w = 0.96;
  const [f, b] = [-2.86, 2.86];
  const shade = mix(paint, 0, 0.18);
  const [sill, belt, roof] = [0.44, 1.18, 1.86];
  const wheels = [-1.98, 1.5];
  const cab = [-1.1, 0.24];
  const top = [-0.8, 0.12];
  const bed = [0.32, b - 0.06];
  const [low, high] = [0.62, 1.2];
  return [
    ...block([f + 0.3, b - 0.2], [0.42, 0.56], [-0.5, 0.5], DARK),
    ...pair((s) => [
      ...flank(
        s,
        w,
        [
          [f + 0.14, -2.44, sill + 0.1, 1.05],
          [-2.44, -1.52, 0.86, 1.08],
          [-1.52, cab[0], sill, 1.12],
          [cab[0], cab[1], sill, belt],
        ],
        paint,
      ),
      ...flank(
        s,
        w,
        [
          [bed[0], 1.02, low, high],
          [1.02, 1.98, 0.9, high],
          [1.98, bed[1], low, high],
        ],
        paint,
      ),
      ...block([-1.52, cab[1]], [sill, sill + 0.09], span(s, w - 0.03, w + 0.02), shade),
      ...[cab[0] + 0.04, cab[1] - 0.05].flatMap((x) =>
        block([x, x + 0.015], [sill + 0.09, belt], span(s, w - 0.02, w + 0.006), shade),
      ),
      ...block([cab[1] - 0.26, cab[1] - 0.1], [1.0, 1.04], span(s, w, w + 0.02), 0x8d9193),
      ...wheels.flatMap((x) => [
        ...wheelAt(x, w + 0.03, s, 0.42, 0.24),
        ...block([x - 0.46, x + 0.46], [0.34, 0.88], span(s, w - 0.3, w - 0.26), 0x1d1f21),
      ]),
      ...wheels.flatMap((x) =>
        [
          [-0.48, 0.62, -0.3, 0.9],
          [-0.3, 0.9, 0.3, 0.9],
          [0.3, 0.9, 0.48, 0.62],
        ].flatMap(([a, y0, c, y1]) =>
          beam([x + a, y0, s * (w + 0.02)], [x + c, y1, s * (w + 0.02)], 0.05, 0x303437, 0.1),
        ),
      ),
    ]),
    ...(bonnet
      ? [
          ...between(
            [
              [f + 0.12, 1.0, -w + 0.03],
              [cab[0] + 0.02, 1.1, -w + 0.03],
              [cab[0] + 0.02, 1.1, w - 0.03],
              [f + 0.12, 1.0, w - 0.03],
            ],
            [
              [f + 0.14, 1.06, -w + 0.07],
              [cab[0] + 0.02, 1.17, -w + 0.07],
              [cab[0] + 0.02, 1.17, w - 0.07],
              [f + 0.14, 1.06, w - 0.07],
            ],
            { sides: paint },
          ),
          ...(snow
            ? between(
                [
                  [f + 0.3, 1.07, -0.78],
                  [cab[0] - 0.1, 1.16, -0.78],
                  [cab[0] - 0.1, 1.16, 0.78],
                  [f + 0.3, 1.07, 0.78],
                ],
                [
                  [f + 0.44, 1.2, -0.66],
                  [cab[0] - 0.2, 1.29, -0.68],
                  [cab[0] - 0.2, 1.29, 0.68],
                  [f + 0.44, 1.2, 0.66],
                ],
                { sides: SNOW },
              )
            : []),
        ]
      : engineBay([f + 0.12, cab[0]], [0.62, 1.08], w)),
    ...block([f + 0.12, f + 0.18], [0.66, 1.05], [-w + 0.03, w - 0.03], shade),
    ...nose(f + 0.07, [0.74, 1.02], w, paint),
    ...block([f - 0.03, f + 0.16], [0.46, 0.72], [-w - 0.02, w + 0.02], 0x303437),
    ...block([f - 0.045, f - 0.02], [0.54, 0.67], [-0.2, 0.2], 0xb9bcb8),
    // The bed.
    ...block(bed, [low, low + 0.06], [-w + 0.04, w - 0.04], mix(paint, 0, 0.3), {
      lid: bedSnow ? 0xb4c4cc : mix(paint, 0, 0.25),
    }),
    ...block([bed[0], bed[0] + 0.05], [low, high], [-w + 0.05, w - 0.05], paint),
    ...block([bed[1] - 0.05, bed[1]], [low, high], [-w + 0.05, w - 0.05], paint),
    ...pair((s) =>
      block([1.04, 1.96], [low + 0.06, 0.95], span(s, w - 0.32, w - 0.05), shade, {
        lid: bedSnow ? SNOW : shade,
      }),
    ),
    ...pair((s) =>
      block([bed[1] - 0.02, bed[1] + 0.02], [0.78, 1.05], span(s, w - 0.18, w - 0.03), LAMP),
    ),
    ...block([b - 0.06, b + 0.05], [0.44, 0.58], [-w + 0.1, w - 0.1], 0x303437),
    ...mirror(cab[0] + 0.18, belt + 0.06, w),
    // The cab.
    ...pair((s) => [
      ...beam(
        [cab[0] + 0.02, belt, s * (w - 0.05)],
        [top[0], roof - 0.03, s * (w - 0.16)],
        0.07,
        paint,
        0.05,
      ),
      ...beam(
        [cab[1] - 0.12, belt, s * (w - 0.05)],
        [top[1] - 0.1, roof - 0.03, s * (w - 0.16)],
        0.2,
        paint,
        0.05,
      ),
    ]),
    ...block([top[0] - 0.03, top[1] + 0.03], [roof - 0.05, roof], [-w + 0.12, w - 0.12], paint, {
      top: { x: [top[0] + 0.04, top[1] - 0.02], z: [-w + 0.18, w - 0.18] },
    }),
    ...(snow
      ? block([top[0] + 0.08, top[1] - 0.06], [roof, roof + 0.09], [-0.66, 0.66], SNOW, {
          top: { x: [top[0] + 0.16, top[1] - 0.14], z: [-0.54, 0.54] },
        })
      : []),
    ...block([cab[1] - 0.06, cab[1]], [sill, belt + 0.04], [-w + 0.05, w - 0.05], paint),
    ...(isOpen
      ? [
          ...block(cab, [sill, sill + 0.06], [-w + 0.05, w - 0.05], 0x5d6062),
          ...cockpit(cab[0] + 0.02, sill + 0.06, w - 0.1),
          ...pair((s) => chairAt(-0.42, s * 0.44, sill + 0.06)),
          ...pair((s) => [
            ...block(
              [cab[0] + 0.1, cab[1] - 0.06],
              [sill + 0.06, belt - 0.03],
              span(s, w - 0.08, w - 0.05),
              0x35393b,
            ),
            ...block([-0.75, -0.05], [0.8, 0.86], span(s, w - 0.16, w - 0.08), 0x6b6e70),
          ]),
        ]
      : [
          ...block(
            [cab[0] + 0.05, cab[1] - 0.05],
            [belt, roof - 0.05],
            [-w + 0.09, w - 0.09],
            0x3f4d55,
            { top: { x: [top[0] + 0.02, top[1] - 0.02], z: [-w + 0.19, w - 0.19] } },
          ),
          ...block(cab, [sill, belt], [-w + 0.06, w - 0.06], shade),
        ]),
    ...(rail
      ? [
          ...[bed[0] + 0.05, 1.5, bed[1] - 0.05].flatMap((x) =>
            pair((s) => beam([x, high, s * (w - 0.04)], [x, 1.95, s * (w - 0.04)], 0.05, DARK)),
          ),
          ...pair((s) =>
            [1.58, 1.95].flatMap((y) =>
              beam(
                [bed[0] + 0.05, y, s * (w - 0.04)],
                [bed[1] - 0.05, y, s * (w - 0.04)],
                0.05,
                DARK,
              ),
            ),
          ),
          ...[bed[0] + 0.05, bed[1] - 0.05].flatMap((x) =>
            beam([x, 1.95, -w + 0.04], [x, 1.95, w - 0.04], 0.05, DARK),
          ),
          ...tube([-0.35, roof, 0], [-0.35, roof + 0.22, 0], 0.09, 0.08, 8, 0xc07a2c),
          ...pair((s) =>
            tube(
              [-0.6, roof + 0.06, s * 0.5],
              [-0.72, roof + 0.06, s * 0.5],
              0.08,
              0.09,
              8,
              0x6b6f71,
              { face: 0xd5d8d0 },
            ),
          ),
          ...[f - 0.12, b + 0.1].flatMap((x) => [
            ...pair((s) => [
              ...tube(
                [x, 0.17, s * 0.72 - 0.05],
                [x, 0.17, s * 0.72 + 0.05],
                0.17,
                0.17,
                9,
                0x3a3d3f,
                { face: 0x6b6e70 },
              ),
              ...beam([x, 0.17, s * 0.6], [x + (x < 0 ? 0.35 : -0.35), 0.5, s * 0.6], 0.07, DARK),
            ]),
            ...beam([x, 0.17, -0.72], [x, 0.17, 0.72], 0.06, DARK),
          ]),
          ...pair((s) => [
            ...beam([f - 0.1, 0.66, s * 0.62], [f - 0.1, 1.12, s * 0.62], 0.06, DARK),
            ...beam([f - 0.1, 0.66, s * 0.62], [f + 0.04, 0.6, s * 0.62], 0.06, DARK),
          ]),
          ...[0.7, 0.92, 1.12].flatMap((y) =>
            beam([f - 0.1, y, -0.64], [f - 0.1, y, 0.64], 0.05, DARK),
          ),
        ]
      : []),
  ];
}

/** The square blind of the hunters: a room of boards on four posts, with a flat roof and stairs at +x. `lid` leaves out the roof. */
export function huntersBlind({ paint = 0x66716f, snow = true } = {}) {
  const [x, z] = [
    [-1.42, 1.42],
    [-1.42, 1.42],
  ];
  const deck = 1.95;
  const wood = (t) => mix(paint, t % 2 ? 0xffffff : 0, 0.05 + (t % 3) * 0.02);
  const dark = mix(paint, 0, 0.28);
  const post = (a, b) =>
    block([a - 0.08, a + 0.08], [0, 4.5], [b - 0.08, b + 0.08], mix(paint, 0, 0.12));
  /** Boards of a half wall from u0 to u1 along a side. */
  const wallOf = (axis, at, u0, u1) =>
    steps(deck + 0.03, 3.12, 0.27).flatMap(([a, b], i) =>
      axis === 'x'
        ? block([at - 0.03, at + 0.03], [a, b - 0.015], [u0, u1], wood(i))
        : block([u0, u1], [a, b - 0.015], [at - 0.03, at + 0.03], wood(i)),
    );
  const cross = (p, q) => [
    ...beam([p[0], 0.5, p[1]], [q[0], 1.7, q[1]], 0.1, dark, 0.16),
    ...beam([p[0], 1.7, p[1]], [q[0], 0.5, q[1]], 0.1, mix(paint, 0, 0.2), 0.16),
  ];
  const corners = [
    [x[0], z[0]],
    [x[1], z[0]],
    [x[1], z[1]],
    [x[0], z[1]],
  ];
  const stair = [0.08, 1.36];
  return [
    ...x.flatMap((a) => z.flatMap((b) => post(a, b))),
    ...[
      [0, z[0]],
      [0, z[1]],
      [x[0], 0],
      [x[1], 0],
    ].flatMap(([a, b]) =>
      block([a - 0.07, a + 0.07], [deck, 4.4], [b - 0.07, b + 0.07], mix(paint, 0, 0.12)),
    ),
    ...corners.flatMap((p, i) => {
      const q = corners[(i + 1) % 4];
      return [
        ...cross(p, q),
        ...[0.32, deck - 0.12].flatMap((y) =>
          beam([p[0], y, p[1]], [q[0], y, q[1]], 0.12, dark, 0.2),
        ),
        ...beam([p[0], 4.25, p[1]], [q[0], 4.25, q[1]], 0.08, mix(paint, 0, 0.16), 0.46),
      ];
    }),
    ...steps(z[0] - 0.22, z[1] + 0.22, 0.29).flatMap(([a, b], i) =>
      block([x[0] - 0.22, x[1] + 0.22], [deck - 0.05, deck], [a, b - 0.015], wood(i + 1)),
    ),
    ...wallOf('z', z[0], ...x),
    ...wallOf('z', z[1], ...x),
    ...wallOf('x', x[0], ...z),
    ...wallOf('x', x[1], z[0], stair[0]),
    ...[
      [z[0], x],
      [z[1], x],
    ].flatMap(([b, s]) => block(s, [3.11, 3.17], [b - 0.07, b + 0.07], dark)),
    ...block([x[0] - 0.07, x[0] + 0.07], [3.11, 3.17], z, dark),
    ...block([x[1] - 0.07, x[1] + 0.07], [3.11, 3.17], [z[0], stair[0]], dark),
    // Stairs.
    ...stair.flatMap((b) =>
      beam([x[1] + 0.2, deck - 0.08, b], [x[1] + 2.45, 0.08, b], 0.07, dark, 0.24),
    ),
    ...[0.1, 0.24, 0.38, 0.52, 0.66, 0.8, 0.93].flatMap((t, i) => {
      const p = along([x[1] + 0.2, deck - 0.05, 0], [x[1] + 2.45, 0.08, 0], t);
      return block([p[0] - 0.16, p[0] + 0.16], [p[1] - 0.02, p[1] + 0.03], stair, wood(i));
    }),
    ...(snow
      ? [
          ...drift(
            { x: [x[0] + 0.06, -0.08], y: [deck, deck + 0.24], z: [z[1] - 0.6, z[1] - 0.04] },
            2,
          ),
          ...drift(
            { x: [0.1, x[1] - 0.06], y: [deck, deck + 0.2], z: [z[0] + 0.04, z[0] + 0.5] },
            4,
          ),
        ]
      : []),
    ...block([x[0] - 0.3, x[1] + 0.3], [4.48, 4.56], [z[0] - 0.3, z[1] + 0.3], mix(paint, 0, 0.2)),
    ...(snow
      ? block([x[0] - 0.26, x[1] + 0.26], [4.56, 4.82], [z[0] - 0.26, z[1] + 0.26], SNOW, {
          top: { x: [x[0] - 0.12, x[1] + 0.12], z: [z[0] - 0.12, z[1] + 0.12] },
        })
      : []),
  ];
}

/** The helicopter: a cabin with a glass nose, a thin tail, skids and four blades. The nose is at -x. */
export function helicopter({ paint = 0x2f3a3d, isOpen = false, snow = true, blades = true } = {}) {
  const light = mix(paint, 0xffffff, 0.12);
  const loop = (x, y0, y1, w) => [
    [x, y0, -w * 0.62],
    [x, y0, w * 0.62],
    [x, y0 + (y1 - y0) * 0.3, w],
    [x, y0 + (y1 - y0) * 0.72, w],
    [x, y1, w * 0.62],
    [x, y1, -w * 0.62],
    [x, y0 + (y1 - y0) * 0.72, -w],
    [x, y0 + (y1 - y0) * 0.3, -w],
  ];
  const hull = [
    loop(-2.75, 1.45, 1.95, 0.3),
    loop(-2.2, 1.12, 2.5, 0.72),
    loop(-1.35, 1.05, 2.95, 0.88),
    loop(0.7, 1.05, 3, 0.88),
    loop(2, 1.7, 3, 0.55),
    loop(3.1, 2.35, 2.95, 0.26),
  ];
  const skin = hull.slice(1).flatMap((b, i) => {
    const a = hull[i];
    return a.flatMap((p, k) => {
      const j = (k + 1) % 8;
      const isSide = k === 2 || k === 6;
      const isTop = k === 4 || k === 3 || k === 5;
      const isGlass = i < 2 && k !== 0 && !(i === 1 && isTop);
      if (
        isOpen &&
        ((i === 2 && isSide) || (isGlass && i < 2) || (i === 2 && isTop) || (i === 1 && isTop))
      )
        return [];
      const inner = (q) => [q[0], q[1] + (q[1] > 2 ? -0.03 : 0.03), q[2] * 0.95];
      const tone = isGlass || (i === 2 && isSide) ? 0x3b4a50 : k % 2 ? paint : light;
      return between([a[k], a[j], b[j], b[k]].map(inner), [a[k], a[j], b[j], b[k]], {
        sides: tone,
        lid: tone,
        bottom: mix(tone, 0, 0.2),
      });
    });
  });
  const frame = (k, i, thick = 0.07) => beam(hull[i][k], hull[i + 1][k], thick, paint);
  const seat = (x, z) => [
    ...block([x, x + 0.5], [1.12, 1.4], [z - 0.23, z + 0.23], 0x1e2224),
    ...block([x - 0.02, x + 0.52], [1.4, 1.52], [z - 0.25, z + 0.25], 0x2b3033),
    ...between(
      [
        [x + 0.42, 1.5, z - 0.24],
        [x + 0.54, 1.5, z - 0.24],
        [x + 0.54, 1.5, z + 0.24],
        [x + 0.42, 1.5, z + 0.24],
      ],
      [
        [x + 0.56, 2.2, z - 0.2],
        [x + 0.66, 2.2, z - 0.2],
        [x + 0.66, 2.2, z + 0.2],
        [x + 0.56, 2.2, z + 0.2],
      ],
      { sides: 0x343a3d },
    ),
    ...block([x + 0.58, x + 0.66], [2.2, 2.38], [z - 0.13, z + 0.13], 0x2b3033),
  ];
  return [
    ...skin,
    ...[1, 2, 3].flatMap((i) =>
      hull[i].flatMap((p, k) =>
        k === 0 || k === 7 || k === 1 ? [] : beam(p, hull[i][(k + 1) % 8], 0.07, paint),
      ),
    ),
    ...[2, 3, 4, 5, 6].flatMap((k) => [frame(k, 0, 0.05), frame(k, 1), frame(k, 2)].flat()),
    // The engine on the roof and the mast.
    ...(isOpen
      ? []
      : block([-0.9, 1.5], [2.95, 3.5], [-0.42, 0.42], light, {
          top: { x: [-0.6, 1.2], z: [-0.3, 0.3] },
        })),
    ...(isOpen ? [] : tube([0.1, 3.4, 0], [0.1, 4.1, 0], 0.09, 0.07, 7, 0x3a3e40)),
    // The tail.
    ...between(loop(3.0, 2.38, 2.92, 0.25), loop(8.4, 2.62, 2.86, 0.1), { sides: paint }),
    ...between(
      [
        [8, 1.5, -0.05],
        [8.7, 1.5, -0.05],
        [8.7, 1.5, 0.05],
        [8, 1.5, 0.05],
      ],
      [
        [8.35, 4.05, -0.04],
        [8.8, 4.05, -0.04],
        [8.8, 4.05, 0.04],
        [8.35, 4.05, 0.04],
      ],
      { sides: light },
    ),
    ...block([5.3, 5.9], [2.66, 2.74], [-1.45, 1.45], paint, { lid: snow ? SNOW : light }),
    ...(isOpen
      ? []
      : pair((s) =>
          beam([8.45, 2.75, s * 0.12], [8.7, 2.75 + s * 0.75, s * 0.12], 0.05, 0x26292b, 0.12),
        )),
    // Skids.
    ...pair((s) => [
      ...tube([-2.1, 0.36, s * 1.12], [1.5, 0.36, s * 1.12], 0.055, 0.055, 6, 0x26292b),
      ...tube([-2.1, 0.36, s * 1.12], [-2.5, 0.62, s * 1.12], 0.055, 0.045, 6, 0x26292b),
      ...[-1.3, 0.7].flatMap((x) => [
        ...tube([x, 1.12, s * 0.5], [x, 0.85, s * 0.98], 0.05, 0.05, 6, 0x33383a),
        ...tube([x, 0.85, s * 0.98], [x, 0.36, s * 1.12], 0.05, 0.05, 6, 0x33383a),
      ]),
    ]),
    ...(blades && !isOpen
      ? [
          [0.25, 5.2, 0.4],
          [1.9, 5.9, -1.3],
          [3.3, 5.4, 0.8],
          [5, 5.6, -0.6],
        ].flatMap(([a, l, drop]) =>
          beam(
            [0.1 + Math.cos(a) * 0.2, 4.1, Math.sin(a) * 0.2],
            [0.1 + Math.cos(a) * l, 4.1 + drop, Math.sin(a) * l],
            0.3,
            0x2a2d2e,
            0.05,
          ),
        )
      : []),
    ...(snow && !isOpen ? drift({ x: [-0.4, 1.3], y: [3.46, 3.62], z: [-0.3, 0.3] }, 3) : []),
    ...(isOpen
      ? [
          ...block([-2.25, 0.75], [1.05, 1.12], [-0.8, 0.8], 0x3a3f42),
          ...pair((s) => seat(-1.35, s * 0.4)),
          ...block([0.1, 0.62], [1.12, 1.46], [-0.72, 0.72], 0x2b3033),
          ...block([0.56, 0.7], [1.4, 2.15], [-0.72, 0.72], 0x343a3d),
          ...block([-2.3, -1.95], [1.12, 1.9], [-0.3, 0.3], 0x262b2e, {
            top: { x: [-2.2, -1.95] },
          }),
          ...block([-1.96, -1.94], [1.45, 1.85], [-0.24, 0.24], 0x4b565a),
          ...[-0.14, 0.02, 0.18].flatMap((z) =>
            [1.52, 1.7].flatMap((y) =>
              tube([-1.945, y, z], [-1.93, y, z], 0.05, 0.05, 7, 0xa9b1ac),
            ),
          ),
          ...pair((s) =>
            tube([-1.55, 1.12, s * 0.4], [-1.62, 1.62, s * 0.4], 0.02, 0.025, 6, 0x5b6063),
          ),
          ...block([-1.3, -0.4], [1.12, 1.3], [-0.1, 0.1], 0x2f3538),
          ...block([0.76, 0.84], [1.12, 2.8], [-0.78, 0.78], 0x343b3e),
        ]
      : []),
  ];
}

/** A steamer with a wheelhouse, bow at -x and its water line near 0.9: it takes players to another island. */
export function steamer() {
  const BAND = 0x9a3f14;
  const BELOW = 0x8a7463;
  const DECK = 0x6d5442;
  const CABIN = 0xb7a08d;
  const DARK = 0x4a3a33;
  const TYRE = 0x2f3436;
  const BRASS = 0xc08f3e;
  // Half of the outline seen from above, from the bow to the stern: [part of the length, part of the width].
  const half = [
    [0, 0],
    [0.09, 0.34],
    [0.2, 0.68],
    [0.34, 0.94],
    [0.5, 1],
    [0.8, 1],
    [1, 0.84],
  ];
  const outline = (y, x0, x1, wide, rise = 0) => {
    const at = ([u, w], s) => [
      x0 + (x1 - x0) * u,
      y + rise * Math.max(0, 1 - u / 0.45),
      s * w * wide,
    ];
    return [
      ...half.map((p) => at(p, 1)),
      ...half
        .slice(1)
        .reverse()
        .map((p) => at(p, -1)),
    ];
  };
  const layers = [
    outline(-0.85, -5.4, 7, 0.16),
    outline(0.1, -6, 9.3, 1.35),
    outline(0.95, -6.35, 9.75, 2),
    outline(1.9, -6.75, 9.8, 2.25, 0.35),
    outline(2.15, -6.85, 9.8, 2.28, 0.95),
  ];
  const tyre = (x, y, z, r) =>
    tube([x, y, z - 0.13], [x, y, z + 0.13], r, r, 8, TYRE).concat(
      tube([x, y, z - 0.15], [x, y, z + 0.15], r * 0.5, r * 0.5, 8, mix(BAND, 0, 0.25)),
    );
  const side = (s) => [
    // The railing at the stern and the wall of the house with two round windows.
    ...block([5.3, 9.8], [2.1, 2.75], [s * 2.02 - 0.06, s * 2.02 + 0.06], 0x6f2f22, { lid: DARK }),
    ...block([-0.6, 2.6], [1.95, 4.75], [s * 1.62 - 0.05, s * 1.62 + 0.05], CABIN),
    ...block([-0.6, 2.6], [1.95, 2.9], [s * 1.64 - 0.06, s * 1.64 + 0.06], DARK),
    ...[0.3, 1.7].flatMap((x) => [
      ...tube([x, 3.55, s * 1.62 - 0.09], [x, 3.55, s * 1.62 + 0.09], 0.27, 0.27, 8, BRASS),
      ...tube([x, 3.55, s * 1.62 - 0.11], [x, 3.55, s * 1.62 + 0.11], 0.18, 0.18, 8, COLORS.glass),
    ]),
    // The windows of the wheelhouse.
    ...block([-3.1, -0.6], [2.1, 3.05], [s * 1.6 - 0.05, s * 1.6 + 0.05], DARK),
    ...[-3.05, -1.95, -0.65].flatMap((x) =>
      block([x - 0.06, x + 0.06], [3.05, 4.75], [s * 1.6 - 0.06, s * 1.6 + 0.06], DARK),
    ),
    ...block([-3, -0.7], [3.08, 4.4], [s * 1.6 - 0.015, s * 1.6 + 0.015], COLORS.glass),
    ...block([-0.7, 2.5], [4.86, 4.93], [s * 1.5 - 0.05, s * 1.5 + 0.05], BRASS),
    ...beam([2.6, 3.7, s * 1.4], [3.7, 4.3, s * 1.4], 0.06, BRASS),
  ];
  return [
    ...between(layers[0], layers[1], { sides: mix(BELOW, 0xffffff, 0.12) }),
    ...between(layers[1], layers[2], { sides: BELOW }),
    ...between(layers[2], layers[3], { sides: BAND }),
    ...between(layers[3], layers[4], { sides: 0x58443c, lid: DECK }),
    ...side(1),
    ...side(-1),
    ...block([-3.12, -3.02], [2.2, 3.05], [-1.6, 1.6], DARK),
    ...block([-3.1, -3.04], [3.05, 4.4], [-1.55, 1.55], COLORS.glass),
    ...[-1.55, -0.5, 0.5, 1.55].flatMap((z) =>
      block([-3.14, -3], [3.05, 4.75], [z - 0.06, z + 0.06], DARK),
    ),
    ...block([2.55, 2.65], [1.95, 4.75], [-1.62, 1.62], CABIN),
    ...block([2.6, 2.7], [2.05, 4.1], [-0.45, 0.45], DARK),
    ...block([-3.6, 2.75], [4.72, 4.86], [-1.88, 1.88], DARK),
    ...block([-0.9, 2.6], [4.86, 4.98], [-1.4, 1.4], COLORS.snowBlue),
    ...plate([2.7, 3.9], [-1.5, 4.55], [1.5, 4.55], 0.1, COLORS.snowBlue),
    // The hatch over the hold with snow, and the stern.
    ...block([4, 8.6], [2, 2.3], [-1.3, 1.3], mix(DECK, 0, 0.15), { lid: COLORS.snowBlue }),
    ...block([9.68, 9.8], [2.1, 2.75], [-1.9, 1.9], 0x6f2f22, { lid: DARK }),
    // Funnel, mast, rudder and screw.
    ...tube([1.85, 4.8, 0.8], [1.85, 6.4, 0.8], 0.21, 0.21, 8, BAND),
    ...tube([1.85, 6.4, 0.8], [1.85, 6.58, 0.8], 0.27, 0.27, 8, 0x2f3e58),
    ...tube([-6.3, 3, 0], [-6.3, 7.4, 0], 0.05, 0.03, 5, DARK),
    ...tube([-6.3, 3, 0], [-6.3, 3.7, 0], 0.1, 0.08, 6, DARK),
    ...block([9.45, 9.85], [-0.75, 1], [-0.06, 0.06], BAND),
    ...tube([9.1, 0, 0], [9.4, 0, 0], 0.3, 0.12, 6, BRASS),
    ...block([6.8, 9.85], [-0.86, -0.74], [-0.07, 0.07], BELOW),
    ...[
      [-1.8, 2.45, 2.1, 0.42],
      [-0.8, 2.4, 2.32, 0.5],
      [2, 1.4, 2.35, 0.52],
      [3.6, 1.45, 2.35, 0.42],
      [4.5, 1.5, 2.35, 0.42],
      [6.3, 2.2, 2.35, 0.5],
      [0.5, 1.4, -2.35, 0.5],
      [1.8, 1.35, -2.35, 0.55],
      [5.9, 2, -2.35, 0.55],
      [7.7, 2.25, -2.3, 0.5],
    ].flatMap((t) => tyre(...t)),
    ...tube([1.6, 2.8, -1.82], [1.6, 2.8, -1.7], 0.48, 0.48, 8, 0xb5461c),
    ...tube([1.6, 2.8, -1.84], [1.6, 2.8, -1.68], 0.28, 0.28, 8, CABIN),
  ];
}
/** An iron box with a tall mast of lattice and its antennas on top. */
export function transmitter() {
  const GREEN = 0x52683f;
  const RED = 0x9c4b46;
  const IRON = 0x33343a;
  return [
    ...block([-0.45, 0.45], [-1.2, 0], [-0.45, 0.45], 0x8a9096),
    ...block([-0.76, 0.78], [-0.3, 1.8], [-0.92, 0.92], GREEN, { lid: COLORS.snowBlue }),
    ...block([-0.68, 0.7], [1.8, 2.05], [-0.82, 0.82], COLORS.snowBlue),
    ...block([0.76, 0.8], [0.7, 1.4], [-0.55, 0.55], 0x3e4a38),
    ...[-0.18, 0.18].flatMap((x) =>
      [-0.18, 0.18].flatMap((z) => beam([x, 2, z], [x * 0.8, 6.2, z * 0.8], 0.05, RED)),
    ),
    ...[2.4, 3.2, 4, 4.8, 5.6].flatMap((y, i) => [
      ...beam([i % 2 ? 0.17 : -0.17, y, 0.17], [i % 2 ? -0.16 : 0.16, y + 0.75, 0.16], 0.04, RED),
      ...beam([i % 2 ? -0.17 : 0.17, y, -0.17], [i % 2 ? 0.16 : -0.16, y + 0.75, -0.16], 0.04, RED),
    ]),
    ...tube([0, 2, 0], [0, 13.3, 0], 0.07, 0.05, 6, mix(RED, 0xffffff, 0.1)),
    ...tube([0, 13.3, 0], [0, 14, 0], 0.025, 0.01, 4, IRON),
    ...beam([-0.8, 11.85, 0.35], [0.8, 11.85, -0.35], 0.07, IRON),
    ...beam([-0.35, 11.85, -0.75], [0.35, 11.85, 0.75], 0.07, IRON),
    ...block([-0.42, -0.3], [11.8, 12.8], [-0.82, -0.66], 0x9aa0a4),
    ...tube([0.8, 9.6, -0.35], [0.8, 12.8, -0.35], 0.02, 0.012, 4, IRON),
    ...beam([0, 10, 0], [0.8, 10, -0.35], 0.04, IRON),
  ];
}
/** The box for trades: yellow, with shelves behind an open front and a sloping lid under snow. */
export function tradeBox({ x, y, z }) {
  const PAINT = 0x9a9635;
  const [x0, x1] = [x[0] + 0.05, x[1] - 0.08];
  const [z0, z1] = [z[0] + 0.08, z[1] - 0.08];
  const [low, top] = [y[0] + 0.1, y[1] - 0.35];
  return [
    ...block([x0 + 0.04, x1 - 0.04], [y[0], low], [z0 + 0.04, z1 - 0.04], 0x67604f),
    ...block([x0, x1], [low, low + 0.1], [z0, z1], PAINT),
    ...block([x1 - 0.05, x1], [low, top], [z0, z1], PAINT),
    ...[z0, z1 - 0.05].flatMap((a) => block([x0, x1], [low, top], [a, a + 0.05], PAINT)),
    ...[0.3, 0.55, 0.8].flatMap((f) =>
      block(
        [x0 + 0.05, x1 - 0.05],
        [low + (top - low) * f, low + (top - low) * f + 0.03],
        [z0 + 0.05, z1 - 0.05],
        0x4c4a22,
      ),
    ),
    ...block([x0 + 0.02, x0 + 0.06], [low + 0.1, top], [z0 + 0.05, z1 - 0.05], 0x1f2019),
    ...plate([x0 - 0.05, x1 + 0.05], [z[0], top + 0.02], [z[1], top + 0.02], 0.12, 0x5a5240),
    ...block([x0, x1], [top + 0.1, top + 0.26], [z0 + 0.03, z1 - 0.03], SNOW),
  ];
}
/** The snow that the steamer has pushed up around its stern. The boat leans, and so the snow rises along x in its axes. */
export function snowRamp({ x, y, z }) {
  const around = (far, up, n = 11) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * 2 * Math.PI;
      const u = x[0] + (x[1] - x[0]) * (0.5 + 0.5 * far * Math.cos(a) * (i % 2 ? 0.92 : 1));
      return [
        u,
        y[0] - 0.35 + (y[1] - y[0]) * ((u - x[0]) / (x[1] - x[0])) + up,
        z[1] * far * Math.sin(a) * (i % 3 ? 1 : 0.9),
      ];
    });
  return [
    ...between(around(1, 0), around(0.72, 0.3), { sides: mix(SNOW, 0xffffff, 0.2) }),
    ...between(around(0.72, 0.3), around(0.4, 0.42), { sides: mix(SNOW, 0xffffff, 0.35) }),
  ];
}
