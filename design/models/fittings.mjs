/** Machines and furniture of the insides of the expansions. Metres, y up; each is drawn as it stands, and is fitted to its room by the export. `c` is the colour of the real one. */
import { beam, between, block, COLORS, mix, steps, tube, wall } from './kit.mjs';

const DARK = 0x26282b;
const STEEL = 0x8b9094;
const SNOW = COLORS.snowBlue;
const both = (make) => [-1, 1].flatMap(make);

/** The cabin of a small helicopter without its doors, nose at +z. */
export const helicopterCabin = (c = 0x46555f) => [
  ...block([-0.88, 0.88], [0.75, 0.92], [-1.2, 2.5], mix(c, 0, 0.2)),
  ...block([-0.88, 0.88], [0.92, 2.2], [-1.2, -1.12], c),
  ...both((s) => [
    ...block([s * 0.88 - 0.04, s * 0.88 + 0.04], [0.92, 1.72], [-1.2, -0.05], c),
    ...[-1.2, -0.1, 1.05, 1.25].flatMap((z) =>
      block([s * 0.86 - 0.05, s * 0.86 + 0.05], [0.9, 2.35], [z, z + 0.1], c),
    ),
    ...block([s * 0.86 - 0.05, s * 0.86 + 0.05], [2.28, 2.4], [-1.2, 1.9], c),
    ...beam([s * 0.84, 2.32, 1.9], [s * 0.6, 1.75, 3], 0.07, c),
    ...block([s * 0.42 - 0.24, s * 0.42 + 0.24], [0.92, 1.22], [1.3, 1.8], DARK),
    ...block([s * 0.42 - 0.24, s * 0.42 + 0.24], [1.22, 1.85], [1.2, 1.32], DARK),
  ]),
  ...block([-0.7, 0.7], [0.92, 1.2], [-0.9, -0.3], DARK),
  ...block([-0.7, 0.7], [1.2, 1.8], [-1.08, -0.9], DARK),
  ...wall(
    'x',
    [-0.8, 0.8],
    [
      [2.3, 0.8],
      [2.8, 1],
      [3.05, 1.7],
      [2.5, 1.75],
      [2.3, 1.5],
    ],
    c,
  ),
  ...block([-0.6, 0.6], [1.5, 1.95], [2.32, 2.46], DARK),
];
export const helicopterGlass = (c = 0x8f9499) => [
  ...both((s) => [
    ...beam([s * 0.42, 2.38, 1.8], [s * 0.42, 1.35, 2.95], 0.72, c, 0.03),
    ...block([s * 0.86 - 0.015, s * 0.86 + 0.015], [1.5, 2.05], [-1, -0.25], c),
  ]),
];
export const helicopterSkids = (c = DARK) => [
  ...both((s) => [
    ...beam([s * 1.25, 0.06, -2], [s * 1.25, 0.06, 1.95], 0.1, c),
    ...beam([s * 1.25, 0.06, 1.95], [s * 1.25, 0.22, 2.25], 0.1, c),
    ...[-1.05, 1.1].flatMap((z) => [
      ...beam([s * 1.25, 0.08, z], [s * 1.05, 0.6, z], 0.1, c),
      ...beam([s * 1.05, 0.6, z], [s * 0.55, 0.72, z], 0.1, c),
    ]),
    ...tube([s * 1.32, 0.18, -1.35], [s * 1.44, 0.18, -1.35], 0.18, 0.18, 8, c),
  ]),
];
/** The sticks and pedals of a cockpit. */
export const cockpitSticks = (c = 0x5a5f66) =>
  both((s) => [
    ...block([s * 0.36 - 0.35, s * 0.36 + 0.35], [0.94, 0.98], [2.2, 2.26], c),
    ...block([s * 0.36 - 0.07, s * 0.36 + 0.07], [0.68, 0.82], [2, 2.12], c),
    ...beam([s * 0.36, 0.8, 2.06], [s * 0.36, 1.2, 1.98], 0.04, c),
    ...beam([s * 0.36, 1.2, 1.98], [s * 0.36, 1.55, 2.08], 0.05, c),
    ...beam([s * 0.36 + 0.25, 0.7, 1.6], [s * 0.36 + 0.25, 0.86, 2.1], 0.06, c),
  ]);
/** The wheels of a bush plane: two at the front, a small one at the tail. */
export const planeWheels = (c = 0x3c4144) => [
  ...both((s) => [
    ...beam([s * 0.25, 0, 0.3], [s * 1.25, -0.85, 1.2], 0.22, c, 0.12),
    ...tube([s * 1.3, -0.9, 1.3], [s * 1.52, -0.9, 1.3], 0.36, 0.36, 9, DARK, { face: 0x777b7e }),
  ]),
  ...tube([-0.06, -0.3, -5.1], [0.06, -0.3, -5.1], 0.18, 0.18, 8, DARK),
  ...beam([0, -0.25, -5.1], [0, 0.4, -4.3], 0.09, c),
];
export const planeFloats = (c = 0x3a302e) =>
  both((s) => {
    return [
      ...block([s * 1.3 - 0.4, s * 1.3 + 0.4], [-1.25, -0.8], [-0.2, 2.8], c, {
        top: { x: [s * 1.3 - 0.28, s * 1.3 + 0.28], z: [-0.4, 3] },
      }),
      ...beam([s * 1.3, -0.98, 2.8], [s * 1.3, -0.8, 3.9], 0.5, c, 0.2),
      ...beam([s * 1.3, -0.98, -0.2], [s * 1.3, -0.8, -1.35], 0.5, c, 0.2),
      ...beam([s * 1.3, -0.8, 1.2], [s * 1.12, -0.5, 1.6], 0.12, STEEL),
    ];
  });
/** The cabin of a bush plane that crashed: a dark shell with window holes and two seats, nose at +z. */
export const crashedCabin = (c = 0x26282c) => [
  ...block([-0.75, 0.75], [0, 0.12], [-2, 2.6], c),
  ...both((s) => [
    ...block([s * 0.78 - 0.04, s * 0.78 + 0.04], [0.1, 0.85], [-2, 2.2], c),
    ...[-2, -0.7, 0.6, 1.9].flatMap((z) =>
      block([s * 0.78 - 0.05, s * 0.78 + 0.05], [0.8, 1.65], [z, z + 0.12], c),
    ),
    ...block([s * 0.36 - 0.25, s * 0.36 + 0.25], [0.12, 0.5], [0.7, 1.2], 0x3b352f),
    ...block([s * 0.36 - 0.25, s * 0.36 + 0.25], [0.5, 1.2], [0.6, 0.74], 0x3b352f),
  ]),
  ...block([-0.7, 0.7], [0.7, 1.1], [1.9, 2.3], 0x33373b),
  ...beam([0, 0.6, -2], [0, 0.4, -3.1], 0.2, c),
];
/** A round boiler with a tall flue. */
export const flueBoiler = (c = 0x4a4f4d) => [
  ...tube([0, 0, 0], [0, 0.12, 0], 1.03, 1.03, 10, 0x4b3331),
  ...tube([0, 0.12, 0], [0, 1.5, 0], 0.82, 0.82, 10, c),
  ...[0.5, 1.2].flatMap((y) => tube([0, y, 0], [0, y + 0.1, 0], 0.88, 0.88, 10, mix(c, 0, 0.25))),
  ...tube([0, 1.5, 0], [0, 2.05, 0], 0.9, 0.35, 10, mix(c, 0, 0.15)),
  ...tube([0, 2.05, 0], [0, 5.5, 0], 0.17, 0.17, 8, 0x5e3a36),
  ...block([-0.25, 0.25], [0.55, 0.95], [0.76, 0.9], DARK),
];
/** Three barrels in a row along z below a pipe that they are joined to. */
export const pipedBarrels = (c = 0x9a7440) => [
  ...block([-0.45, 0.45], [0, 0.08], [-1.5, 1.4], 0x5a4e46),
  ...[-0.95, 0, 0.95].flatMap((z) => [
    ...tube([0, 0.08, z], [0, 1.85, z], 0.4, 0.4, 9, c),
    ...tube([0, 0.65, z], [0, 0.75, z], 0.43, 0.43, 9, mix(c, 0, 0.35)),
    ...tube([0, 1.25, z], [0, 1.35, z], 0.43, 0.43, 9, mix(c, 0, 0.35)),
    ...beam([0, 1.85, z], [0, 2.4, z + 0.3], 0.16, STEEL),
    ...beam([0.25, 2.5, z], [0.25, 3.8, z], 0.05, STEEL),
  ]),
  ...tube([0, 2.55, -1.2], [0, 2.55, 1.8], 0.17, 0.17, 8, STEEL),
];
/** A cabinet with a slanted desk, from which cables go up into a box. */
export const cabledCabinet = (c = 0x858c90) => [
  ...block([-0.1, 0.4], [0, 1.5], [-0.45, 0.45], c),
  ...block([-0.45, -0.1], [0, 0.85], [-0.45, 0.45], mix(c, 0x3b4c5c, 0.4)),
  ...[-0.3, -0.1, 0.1, 0.3].flatMap((z) => beam([0.2, 1.5, z], [0.2, 3.25, z], 0.06, DARK)),
  ...block([0, 0.4], [3.2, 3.8], [-0.5, 0.5], mix(c, 0, 0.12)),
  ...beam([0.4, 0.7, 0], [0.9, 0.8, 0], 0.18, STEEL),
  ...beam([0.9, 0.8, 0], [0.9, 1.15, 0], 0.18, STEEL),
  ...block([0.85, 1.35], [1.1, 1.45], [-0.18, 0.18], mix(c, 0x3b4c5c, 0.3)),
];
/** A low cart on four wheels, its handle at +z. */
export const lowCart = (c = 0x7b7f7c) => [
  ...block([-0.5, 0.5], [0.26, 0.34], [-1.3, 1.3], c),
  ...both((s) => block([s * 0.6 - 0.04, s * 0.6 + 0.04], [0.26, 0.31], [-1.1, 1.1], 0x95693f)),
  ...[-1, 0, 1].flatMap((z) => block([-0.64, 0.64], [0.24, 0.27], [z - 0.04, z + 0.04], 0x95693f)),
  ...block([-0.38, 0.38], [0.34, 0.46], [1, 1.24], 0x95693f),
  ...both((s) =>
    [-0.95, 0.95].flatMap((z) =>
      tube([s * 0.36 - 0.05, 0.13, z], [s * 0.36 + 0.05, 0.13, z], 0.13, 0.13, 8, 0x55585a),
    ),
  ),
];
/** Two square air ducts side by side with a rim. */
export const twinDucts = (c = 0x7f817c) =>
  both((s) => [
    ...block([s * 0.57 - 0.5, s * 0.57 + 0.5], [0.08, 1], [-0.52, 0.52], c),
    ...block([s * 0.57 - 0.4, s * 0.57 + 0.4], [0, 0.08], [-0.42, 0.42], 0x8f7a72),
    ...block([s * 0.57 - 0.55, s * 0.57 + 0.55], [1, 1.16], [-0.56, 0.56], 0x96703f),
  ]);
export const stretcher = (c = 0x3f5558) => [
  ...[0.02, 0.2].flatMap((y) => [
    ...both((s) => block([s * 0.33 - 0.02, s * 0.33 + 0.02], [y, y + 0.04], [-1, 1], c)),
    ...both((s) => block([-0.33, 0.33], [y, y + 0.04], [s * 0.98 - 0.02, s * 0.98 + 0.02], c)),
  ]),
  ...both((s) =>
    both((t) => block([s * 0.33 - 0.02, s * 0.33 + 0.02], [0, 0.24], [t - 0.04, t + 0.02], c)),
  ),
  ...block([-0.28, 0.28], [0.1, 0.18], [-0.94, 0.94], 0x2f4a40),
  ...both((s) => beam([0, 0.22, s * 0.98], [0.35, 0.88, s * 0.98], 0.03, c)),
];
/** A row of three seats of a plane, facing +z. */
export const seatRow = (c = 0x55687a) =>
  [-0.68, 0, 0.68].flatMap((x) => [
    ...block([x - 0.3, x + 0.3], [0.38, 0.55], [-0.2, 0.42], c),
    ...block([x - 0.3, x + 0.3], [0.15, 0.38], [-0.15, 0.36], 0xa09d98),
    ...beam([x, 0.5, -0.2], [x, 1.45, -0.45], 0.6, c, 0.12),
    ...both((s) =>
      block([x + s * 0.33 - 0.03, x + s * 0.33 + 0.03], [0.68, 0.74], [-0.25, 0.3], c),
    ),
    ...both((s) => beam([x + s * 0.2, 0.18, 0.05], [x + s * 0.2, 0, s * 0.2], 0.04, STEEL)),
  ]);
/** An open cabinet with old electric parts, its open side at +z. */
export const electricCabinet = (c = 0x35313a) => [
  ...block([-0.7, 0.7], [0, 0.1], [-0.8, 0.8], c),
  ...block([-0.7, 0.7], [1.5, 1.6], [-0.8, 0.8], c),
  ...block([-0.7, 0.7], [0, 1.6], [-0.8, -0.72], c),
  ...both((s) => block([s * 0.66 - 0.04, s * 0.66 + 0.04], [0, 1.6], [-0.8, 0.8], c)),
  ...block([-0.45, 0.2], [0.1, 0.55], [-0.4, 0.4], 0x6b665f),
  ...block([-0.5, 0.45], [0.75, 0.82], [-0.6, 0.5], 0x59545c),
  ...block([-0.4, 0], [0.82, 1.25], [-0.4, 0.2], 0x7a5a3e),
  ...tube([0.28, 0.82, 0], [0.28, 1.3, 0], 0.14, 0.14, 8, 0x6f7377),
];
/** A desk of a radar with a slanted back, its front at +x. */
export const radarDesk = (c = 0x4a6a5d) => [
  ...wall(
    'z',
    [-0.62, 0.62],
    [
      [-0.55, 0],
      [0.25, 0],
      [0.35, 0.85],
      [-0.55, 0.95],
    ],
    c,
  ),
  ...block([-0.1, 0.7], [0.85, 0.97], [-0.75, 0.75], mix(c, 0, 0.12)),
  ...beam([0.05, 0.95, 0], [-0.45, 1.6, 0], 1.45, c, 0.16),
  ...tube([-0.12, 1.3, 0], [-0.06, 1.36, 0], 0.24, 0.24, 10, 0x39415c),
  ...both((s) => block([0.1, 0.6], [0.97, 1], [s * 0.4 - 0.2, s * 0.4 + 0.2], DARK)),
  ...both((s) => beam([0, 1.22, s * 0.52], [-0.2, 1.48, s * 0.52], 0.2, 0xa4aca4, 0.18)),
];
export const farmTable = (c = 0x83665f) => [
  ...block([-0.95, 0.85], [0.84, 0.9], [-0.6, 0.6], c),
  ...block([-0.85, 0.75], [0.74, 0.84], [-0.5, 0.5], mix(c, 0, 0.12)),
  ...[-0.86, 0.68].flatMap((x) =>
    [-0.5, 0.42].flatMap((z) => block([x, x + 0.09], [0, 0.76], [z, z + 0.09], c)),
  ),
];
/** A wooden chair, its back at -z. */
export const farmChair = (c = 0x7b605a) => [
  ...block([-0.24, 0.24], [0.52, 0.57], [-0.24, 0.26], c),
  ...both((s) => [
    ...beam([s * 0.2, 0.52, 0.2], [s * 0.24, 0, 0.26], 0.045, c),
    ...beam([s * 0.2, 0.52, -0.2], [s * 0.24, 0, -0.26], 0.045, c),
    ...beam([s * 0.2, 0.57, -0.22], [s * 0.21, 1, -0.32], 0.04, c),
    ...beam([s * 0.07, 0.57, -0.22], [s * 0.07, 1, -0.32], 0.05, c, 0.02),
    ...beam([s * 0.22, 0.28, -0.23], [s * 0.22, 0.28, 0.23], 0.025, c),
  ]),
  ...block([-0.26, 0.26], [0.97, 1.08], [-0.36, -0.31], c),
];
export const oilHeater = (c = 0x55704f) => [
  ...tube([0, 0, 0], [0, 0.42, 0], 0.13, 0.13, 8, c),
  ...tube([0, 0.42, 0], [0, 0.6, 0], 0.2, 0.2, 8, 0x3f4644),
  ...[-0.1, 0.1].flatMap((x) => block([x - 0.05, x + 0.05], [0.6, 0.68], [-0.13, 0.13], DARK)),
  ...block([-0.07, 0.07], [0.27, 0.36], [0.1, 0.15], DARK),
];
/** An upright organ, its keys at -z. */
export const organ = (c = 0x7d7674) => [
  ...block([-0.7, 0.7], [0, 2.3], [0.05, 0.5], c),
  ...block([-0.7, 0.7], [0.8, 0.95], [-0.5, 0.05], c),
  ...block([-0.6, 0.6], [0.95, 0.98], [-0.45, -0.2], 0xc9c5bb),
  ...both((s) => block([s * 0.62 - 0.06, s * 0.62 + 0.06], [0, 0.8], [-0.45, -0.35], c)),
  ...block([-0.55, 0.55], [1.2, 2.1], [0.02, 0.06], mix(c, 0, 0.3)),
  ...[-0.4, -0.2, 0, 0.2, 0.4].flatMap((x) => block([x - 0.04, x + 0.04], [1.25, 2], [0, 0.04], c)),
];
/** The bed of a flat wagon along z, with a hoop at both ends when `hoops`. */
export const wagonBed = (c = 0x2f2323, { hoops = true } = {}) => [
  ...block([-1.9, 1.9], [0, 0.3], [-7.5, 7.5], c),
  ...block([-1.3, 1.3], [-0.4, 0], [-3, 3], mix(c, 0, 0.2)),
  ...both((s) =>
    hoops
      ? [
          ...both((t) =>
            block(
              [t * 1.5 - 0.05, t * 1.5 + 0.05],
              [0.3, 1.95],
              [s * 7.4 - 0.05, s * 7.4 + 0.05],
              c,
            ),
          ),
          ...block([-1.55, 1.55], [1.88, 1.98], [s * 7.4 - 0.05, s * 7.4 + 0.05], c),
          ...block([-0.9, 0.9], [0.3, 1.2], [s * 7.4 - 0.04, s * 7.4 + 0.04], c),
        ]
      : block([-0.9, 0.9], [0.3, 0.8], [s * 7.4 - 0.05, s * 7.4 + 0.05], c),
  ),
];
/** The pipes of a pump house: two wide ones that come level from +x, bend and go down, and a thin one beside them. */
export const pumpPipes = (c = 0x71555a) => {
  const ring = (x, z, r) => tube([x, 1.15, z], [x + 0.16, 1.15, z], r, r, 9, mix(c, 0, 0.2));
  const main = (z) => [
    ...tube([2.8, 1.15, z], [-3.6, 1.15, z], 0.36, 0.36, 9, c),
    ...tube([-3.5, 1.15, z], [-4.35, 0.6, z], 0.38, 0.42, 9, c),
    ...tube([-4.3, 0.75, z], [-5.9, -3.8, z], 0.42, 0.42, 9, mix(c, 0, 0.06)),
    ...[2, 0.3, -0.9, -2.6].flatMap((x) => ring(x, z, 0.44)),
    ...tube([-1.6, 1.15, z], [-1.2, 1.15, z], 0.58, 0.58, 9, mix(c, 0, 0.1)),
    ...block([-1.55, -1.25], [1.7, 2.05], [z - 0.12, z + 0.12], mix(c, 0, 0.25)),
  ];
  return [
    ...main(-2.95),
    ...main(-1.15),
    ...tube([-1.4, 0.7, -1.15], [-1.7, 0.7, -0.1], 0.17, 0.17, 8, c),
    ...tube([-1.6, 0.7, -0.1], [-4.2, 0.7, -0.1], 0.17, 0.17, 8, c),
    ...tube([-4.15, 0.75, -0.1], [-5.7, -3.7, -0.1], 0.2, 0.2, 8, c),
    ...ring(-2.9, -0.1, 0.01),
  ];
};
/** A ramp of planks that goes up along x to a stand on braced posts. */
export const plankRamp = (c = 0x6d655c) => [
  ...both((s) => [
    ...beam([-4.6, 0.05, s * 0.75], [0, 2.6, s * 0.75], 0.16, c),
    ...[0.05, 1.4, 2.55].flatMap((x) =>
      block([x, x + 0.14], [0, 2.6], [s * 0.95 - 0.07, s * 0.95 + 0.07], c),
    ),
    ...beam([0.1, 1.2, s * 0.95], [2.5, 2.4, s * 0.95], 0.08, STEEL),
    ...beam([0.1, 1.2, s * 0.95], [2.5, 0.1, s * 0.95], 0.08, STEEL),
  ]),
  ...steps(0, 1, 0.075).flatMap(([a]) =>
    beam(
      [-4.6 + a * 4.6, 0.12 + a * 2.55, -0.85],
      [-4.6 + a * 4.6, 0.12 + a * 2.55, 0.85],
      0.28,
      mix(c, 0, a % 0.15 ? 0.1 : 0),
      0.05,
    ),
  ),
  ...block([-0.1, 2.8], [2.6, 2.75], [-1.3, 1.3], c),
];
/** The rotor of a machine that lies along z. */
export const rotorShaft = (c = 0x51626d) => [
  ...tube([0, 0, 0], [0, 0, 4.6], 0.12, 0.12, 8, STEEL),
  ...tube([0, 0, 1.2], [0, 0, 3.9], 0.34, 0.34, 10, c),
  ...[1.35, 3.6].flatMap((z) => tube([0, 0, z], [0, 0, z + 0.14], 0.36, 0.36, 10, 0xa5824a)),
  ...[0, 4.5].flatMap((z) => tube([0, 0, z], [0, 0, z + 0.12], 0.33, 0.33, 10, 0x5c4540)),
  ...[1, 3.95].flatMap((z) => tube([0, 0, z], [0, 0, z + 0.2], 0.26, 0.26, 10, 0x6a463c)),
];
/** A counter on an iron frame. */
export const ironCounter = (c = 0x6c6a6d) => [
  ...block([-0.8, 0.8], [1.14, 1.2], [-0.5, 0.5], 0xa3aba4),
  ...both((s) => [
    ...both((t) =>
      block([s * 0.68 - 0.05, s * 0.68 + 0.05], [0, 1.14], [t * 0.4 - 0.05, t * 0.4 + 0.05], c),
    ),
    ...block([s * 0.68 - 0.05, s * 0.68 + 0.05], [0, 0.1], [-0.45, 0.45], c),
    ...block([s * 0.68 - 0.05, s * 0.68 + 0.05], [1.02, 1.14], [-0.45, 0.45], c),
    ...block([-0.7, 0.7], [1.02, 1.14], [s * 0.4 - 0.04, s * 0.4 + 0.04], c),
    ...beam([s * 0.65, 0.75, -0.4], [s * 0.4, 1.08, -0.4], 0.06, c),
  ]),
];
/** The counter, cupboards and fridge along a wall of an infirmary, fronts at -z. */
export const clinicWall = (c = 0x7e8584) => [
  ...block([-1.5, 3], [0, 0.85], [-0.45, 0.25], c),
  ...block([-1.55, 3.05], [0.85, 0.92], [-0.5, 0.28], mix(c, 0xffffff, 0.15)),
  ...block([-1.6, -0.6], [0, 1.8], [-0.3, 0.3], mix(c, 0, 0.12)),
  ...block([-3, -1.6], [0, 1.25], [-0.25, 0.25], c),
  ...block([2, 2.9], [1.25, 2.5], [-0.35, -0.02], c),
  ...[0.2, 1.1, 2].flatMap((x) =>
    block([x - 0.35, x + 0.35], [0.12, 0.75], [-0.48, -0.45], mix(c, 0xffffff, 0.12)),
  ),
  ...block([0.55, 0.85], [0.92, 1.05], [-0.3, 0], 0x5a6f84),
];
/** A large air unit on a roof: a box with ducts at both z ends. */
export const airUnit = (c = 0x4e535a) => [
  ...block([-1.15, 1.15], [0, 0.16], [-0.5, 0.5], mix(c, 0, 0.15)),
  ...block([-1.1, 1.1], [0.16, 1.7], [-0.45, 0.45], c),
  ...both((s) => block([-0.45, 0.45], [0.35, 1.3], [s * 1.1 - 0.7, s * 1.1 + 0.7], c)),
  ...both((s) =>
    steps(0.45, 1.6, 0.16).flatMap(([y]) =>
      block([s * 1.11 - 0.02, s * 1.11 + 0.02], [y, y + 0.08], [-0.34, 0.34], DARK),
    ),
  ),
];
/** A box of an air vent with louvres at +x; its other side is cut off above. */
export const louvreBox = (c = 0x5d656d) => [
  ...block([-1.15, 1.15], [0, 0.22], [-1.25, 1.25], mix(c, 0, 0.12)),
  ...wall(
    'z',
    [-1.15, 1.15],
    [
      [-1.08, 0.2],
      [1.08, 0.2],
      [1.08, 2],
      [-0.5, 2],
      [-1.08, 1.4],
    ],
    c,
  ),
  ...steps(0.35, 1.85, 0.2).flatMap(([y]) =>
    block([1.08, 1.12], [y, y + 0.11], [-0.95, 0.95], DARK),
  ),
];
/** A square vent with louvres at both z sides. */
export const squareVent = (c = 0x5f676c) => [
  ...block([-0.6, 0.6], [0, 0.15], [-0.55, 0.55], mix(c, 0, 0.12)),
  ...block([-0.55, 0.55], [0.15, 1.5], [-0.5, 0.5], c),
  ...both((s) =>
    steps(0.3, 1.35, 0.15).flatMap(([y]) =>
      block([-0.42, 0.42], [y, y + 0.09], [s * 0.51 - 0.02, s * 0.51 + 0.02], DARK),
    ),
  ),
];
/** An iron bunk bed along z, with mattresses when `made`. */
export const ironBunk = (c = 0x6d6d66, { made = true } = {}) => [
  ...both((s) => [
    ...both((t) =>
      block([s * 0.56 - 0.03, s * 0.56 + 0.03], [0, 2.05], [t * 1.1 - 0.03, t * 1.1 + 0.03], c),
    ),
    ...[0.42, 1.45].flatMap((y) =>
      block([s * 0.56 - 0.02, s * 0.56 + 0.02], [y, y + 0.06], [-1.1, 1.1], c),
    ),
    ...[0.42, 1.45, 2].flatMap((y) =>
      block([-0.56, 0.56], [y, y + 0.06], [s * 1.1 - 0.02, s * 1.1 + 0.02], c),
    ),
  ]),
  ...[0.44, 1.47].flatMap((y) =>
    made
      ? [
          ...block([-0.52, 0.52], [y, y + 0.16], [-1.05, 1.05], 0x8f96a4),
          ...block([-0.53, 0.53], [y + 0.14, y + 0.2], [-1.04, 0.45], 0x4d6b82),
          ...block([-0.35, 0.35], [y + 0.16, y + 0.25], [0.65, 1], 0xb9bcc6),
        ]
      : [-0.8, -0.4, 0, 0.4, 0.8].flatMap((z) =>
          block([-0.54, 0.54], [y, y + 0.03], [z, z + 0.09], c),
        ),
  ),
];
/** A chair on wheels, its back at +x. */
export const deskChair = (c = 0x454c52) => [
  ...block([-0.3, 0.25], [0.48, 0.56], [-0.27, 0.27], c),
  ...beam([0.27, 0.55, 0], [0.38, 1.1, 0], 0.5, c, 0.06),
  ...tube([0, 0.15, 0], [0, 0.48, 0], 0.04, 0.04, 6, STEEL),
  ...both((s) => [
    ...beam([0, 0.17, 0], [s * 0.3, 0.09, 0], 0.05, STEEL),
    ...beam([0, 0.17, 0], [0, 0.09, s * 0.3], 0.05, STEEL),
    ...block([s * 0.3 - 0.03, s * 0.3 + 0.03], [0, 0.08], [-0.03, 0.03], DARK),
    ...block([-0.03, 0.03], [0, 0.08], [s * 0.3 - 0.03, s * 0.3 + 0.03], DARK),
    ...block([-0.15, 0.2], [0.72, 0.76], [s * 0.3 - 0.03, s * 0.3 + 0.03], DARK),
  ]),
];
export const coatStand = (c = 0x5b3228) => [
  ...tube([0, 0.15, 0], [0, 2, 0], 0.03, 0.03, 6, c),
  ...both((s) => [
    ...beam([0, 0.35, 0], [s * 0.18, 0, s * 0.18], 0.04, c),
    ...beam([0, 0.35, 0], [s * 0.18, 0, -s * 0.18], 0.04, c),
    ...beam([0, 1.6, 0], [s * 0.18, 1.85, s * 0.18], 0.03, c),
    ...beam([0, 1.6, 0], [s * 0.18, 1.85, -s * 0.18], 0.03, c),
  ]),
];
/** A machine with a slanted top, three pipes over it along x, its gauges at -x. */
export const pipedMachine = (c = 0x96887d) => [
  ...block([-1.6, 1.4], [0, 1.1], [-1.05, 1.05], c),
  ...block([-1.3, 1.4], [1.1, 1.85], [-1, 1], mix(c, 0xffffff, 0.08)),
  ...[-0.55, 0, 0.55].flatMap((z) => [
    ...tube([-0.9, 2.15, z], [1.6, 2.15, z], 0.09, 0.09, 6, 0x6b4a45),
    ...tube([-0.9, 1.8, z], [-0.9, 2.2, z], 0.09, 0.09, 6, 0x6b4a45),
    ...tube([-1.38, 1.5, z], [-1.3, 1.5, z], 0.17, 0.17, 8, 0xc9ccc6),
    ...block([-1.63, -1.6], [0.35, 0.9], [z - 0.17, z + 0.17], DARK),
  ]),
  ...both((s) => tube([-0.7, 0.62, s * 1.04], [-0.7, 0.62, s * 1.12], 0.25, 0.25, 8, 0xb3b8b2)),
];
/** A flat cart of a mine along z with three wheels at each side and a green end at -z. */
export const oreFlatCart = (c = 0x6f5a5a) => [
  ...block([-1.6, 1.6], [0.72, 0.9], [-2.3, 2.3], c),
  ...block([-1.55, 1.55], [0.9, 1.8], [-2.3, -2.1], 0x465238),
  ...[-1.3, 0, 1.3].flatMap((x) => block([x - 0.1, x + 0.1], [0.9, 1.8], [-2.36, -2.3], c)),
  ...block([-0.9, 0.9], [0.25, 0.72], [-1.7, 1.7], 0x3e4a33, {
    top: { x: [-1.3, 1.3], z: [-2, 2] },
  }),
  ...both((s) =>
    [-1.1, 0, 1.1].flatMap((z) =>
      tube([s * 1.2 - 0.12, 0.3, z], [s * 1.2 + 0.12, 0.3, z], 0.3, 0.3, 8, 0x5e4b4c),
    ),
  ),
];
/** Two chutes of iron plate that meet at a corner, on a slope down. */
export const oreChutes = (c = 0x4d4a56) => {
  const side = mix(c, 0, 0.15);
  return [
    ...block([-9.8, 0.4], [2.6, 3], [-15.6, -13.6], c),
    ...both((s) => block([-9.8, 0.4], [2.6, 4.6], [-14.6 + s - 0.08, -14.6 + s + 0.08], side)),
    ...block([-5.2, 0.4], [0.4, 2.8], [-15.6, -12.4], mix(c, 0, 0.25)),
    ...beam([-9, 3.4, -13.6], [-9, 4.4, -4.8], 2.2, c, 0.3),
    ...both((s) => beam([-9 + s * 1.1, 4, -13.6], [-9 + s * 1.1, 5, -4.8], 0.12, side, 1.5)),
    ...block([-10.2, -7.8], [2.2, 5], [-16, -13.4], side),
  ];
};
/** A basin of steel on a wall, the wall at -z. */
export const basin = (c = 0x84898b) => [
  ...block([-0.28, 0.28], [0.25, 0.5], [-0.25, 0.22], c),
  ...block([-0.2, 0.2], [0.48, 0.51], [-0.12, 0.16], mix(c, 0, 0.45)),
  ...block([-0.28, 0.28], [0.5, 0.8], [-0.25, -0.18], c),
  ...block([-0.03, 0.03], [0.55, 0.6], [-0.18, -0.05], 0xb5babc),
  ...block([-0.1, 0.1], [0, 0.25], [-0.25, -0.1], c),
];
export const deskPhone = (c = 0x2f3337) => [
  ...block([-0.28, 0.28], [0, 0.07], [-0.13, 0.13], c),
  ...block([-0.27, -0.15], [0.07, 0.12], [-0.12, 0.12], DARK),
  ...block([-0.05, 0.12], [0.07, 0.08], [-0.02, 0.1], 0xa7acad),
];
/** An old radio, its dial at +x. */
export const oldRadio = (c = 0x57504a) => [
  ...block([-0.28, 0.24], [0, 0.4], [-0.34, 0.34], c),
  ...block([0.24, 0.26], [0.18, 0.36], [-0.3, 0.05], 0x8f8a73),
  ...[-0.2, 0, 0.2].flatMap((z) => tube([0.24, 0.09, z], [0.3, 0.09, z], 0.035, 0.035, 6, DARK)),
  ...block([0.24, 0.26], [0.18, 0.36], [0.1, 0.3], DARK),
];
export const roadCone = (c = 0xa85a32) => [
  ...block([-0.2, 0.2], [0, 0.05], [-0.2, 0.2], mix(c, 0, 0.3)),
  ...tube([0, 0.05, 0], [0, 0.7, 0], 0.14, 0.03, 8, c),
  ...tube([0, 0.32, 0], [0, 0.44, 0], 0.1, 0.08, 8, 0xc9c9c4),
];
/** A saw with a band around two wheels, its table at the middle. */
export const bandSaw = (c = 0x4f6156) => [
  ...block([-0.2, 0.2], [0, 0.5], [-0.35, 0.35], c),
  ...block([-0.3, 0.3], [0.66, 0.7], [-0.4, 0.3], STEEL),
  ...block([-0.08, 0.08], [0.5, 1.4], [-0.42, -0.28], c),
  ...block([-0.1, 0.1], [1, 1.45], [-0.4, 0.35], c),
];
export const deskLamp = (c = 0x3c4a44) => [
  ...block([-0.1, 0.1], [0, 0.03], [-0.08, 0.08], c),
  ...beam([0, 0.03, 0], [0, 0.4, 0], 0.02, 0x9b8250),
  ...block([-0.18, 0.18], [0.36, 0.46], [-0.08, 0.08], c),
];
/** A small box with a lighter front at its +z side. */
export const wallBox = (c = 0x666b6d) => [
  ...block([-0.5, 0.5], [0, 1], [-0.5, 0.4], c),
  ...block([-0.4, 0.4], [0.1, 0.9], [0.4, 0.5], mix(c, 0xffffff, 0.15)),
];
export const redLamp = (c = 0x5c5d5e) => [
  ...block([-0.12, 0.12], [0, 0.4], [-0.1, -0.04], c),
  ...tube([0, 0.2, -0.04], [0, 0.2, 0.1], 0.1, 0.08, 8, 0x9c2f28),
];
export const drift = () => [
  ...block([-1, 1], [0, 0.6], [-1, 1], SNOW, { top: { x: [-0.6, 0.55], z: [-0.55, 0.6] } }),
  ...block([-0.6, 0.55], [0.6, 1], [-0.55, 0.6], SNOW, {
    top: { x: [-0.25, 0.2], z: [-0.2, 0.25] },
  }),
];
/** A wire hook on a plate. */
export const wallPeg = (c = 0x6d6660) => [
  ...block([-0.05, 0.05], [0, 0.3], [-0.1, -0.07], c),
  ...beam([0, 0.12, -0.07], [0, 0.08, 0.07], 0.03, c),
  ...beam([0, 0.08, 0.07], [0, 0.18, 0.1], 0.03, c),
];
export const vest = (c = 0x37414a) => [
  ...block([-0.27, 0.27], [0, 0.45], [-0.06, 0.06], c),
  ...both((s) => block([s * 0.18 - 0.07, s * 0.18 + 0.07], [0.45, 0.68], [-0.05, 0.05], c)),
  ...[-0.13, 0.13].flatMap((x) =>
    block([x - 0.09, x + 0.09], [0.08, 0.24], [0.06, 0.09], mix(c, 0, 0.2)),
  ),
];
/** A gauge on a stand, its face at +z. */
export const gauge = (c = 0x5b5552) => [
  ...tube([0, 0.35, -0.08], [0, 0.35, 0.1], 0.25, 0.25, 9, c, { face: 0xc6c4b8 }),
  ...block([-0.04, 0.04], [0, 0.15], [-0.05, 0.05], c),
];
/** A rack of a telegraph: two rows of wooden posts with a board of instruments, held up by slanted poles at -z. */
export const telegraphRack = (c = 0x57524d) => [
  ...[-1.15, -0.4, 0.4, 1.15].flatMap((x) => [
    ...block([x - 0.05, x + 0.05], [0, 1.8], [0, 0.08], c),
    ...beam([x, 1.2, 0], [x, 0, -0.35], 0.06, c),
    ...block([x - 0.05, x + 0.05], [0, 0.04], [-0.35, 0.33], c),
  ]),
  ...[0.92, 1.52, 1.76].flatMap((y) => block([-1.25, 1.25], [y, y + 0.07], [0.08, 0.13], c)),
  ...[-0.72, 0, 0.72].flatMap((x) => [
    ...block([x - 0.15, x + 0.15], [1.55, 1.8], [0.12, 0.24], 0x6f6a63),
    ...block([x - 0.05, x + 0.05], [1.62, 1.72], [0.24, 0.27], 0xa3834f),
    ...beam([x, 1.55, 0.18], [x, 0.1, 0.1], 0.03, 0x7b4a33),
  ]),
  ...block([-1.28, -1.02], [1.45, 1.82], [0.1, 0.34], 0x35564c),
];
/** A telegraph set on an iron frame: a cabinet with dials above, a box below, a small desk between them; its front at +z. */
export const telegraphSet = (c = 0x3b4f47) => [
  ...both((s) => block([s * 0.44 - 0.04, s * 0.44 + 0.04], [0, 2.2], [-0.05, 0.05], 0x55504b)),
  ...block([-0.38, 0.38], [1.2, 2], [-0.12, 0.2], c),
  ...block([-0.36, 0.36], [0, 0.55], [-0.15, 0.25], c),
  ...block([-0.4, 0.4], [0.82, 0.87], [-0.1, 0.35], 0x6a6058),
  ...[-0.2, 0.05, 0.25].flatMap((x) =>
    tube([x, 1.75, 0.2], [x, 1.75, 0.24], 0.08, 0.08, 8, 0xb5b2a4),
  ),
  ...block([-0.3, 0.3], [1.3, 1.55], [0.2, 0.22], 0x6f4a35),
  ...[-0.15, 0, 0.15].flatMap((x) => beam([x, 0.55, 0.05], [x, 1.2, 0.05], 0.025, 0x7b4a33)),
];
/** A lamp that fell and broke: its shade on its side, the foot in pieces. */
export const brokenLamp = (c = 0x8d8d8b) => [
  ...tube([0, 0.24, 0.32], [0, 0.22, 0.72], 0.2, 0.3, 9, mix(c, 0xffffff, 0.12)),
  ...beam([0, 0.2, 0.3], [0, 0.08, -0.1], 0.05, 0x5d5a55),
  ...block([-0.18, 0.05], [0, 0.12], [-0.35, -0.12], c),
  ...block([0.02, 0.24], [0, 0.07], [-0.6, -0.4], mix(c, 0, 0.12)),
  ...block([-0.2, -0.08], [0, 0.05], [-0.72, -0.62], c),
];
export const pillow = (c = 0x8b8c95) => [
  ...block([-0.32, 0.32], [0, 0.08], [-0.22, 0.22], c),
  ...block([-0.34, 0.34], [0.05, 0.1], [-0.24, 0.24], mix(c, 0xffffff, 0.06)),
  ...block([-0.32, 0.32], [0.1, 0.16], [-0.22, 0.22], c, {
    top: { x: [-0.24, 0.24], z: [-0.15, 0.15] },
  }),
];
/** A camp bed on legs along z, its pillow at -z. */
export const campBed = (c = 0x5f9189) => [
  ...both((s) =>
    both((t) =>
      block(
        [s * 0.42 - 0.04, s * 0.42 + 0.04],
        [0, 0.42],
        [t * 0.85 - 0.04, t * 0.85 + 0.04],
        0x3a5a5a,
      ),
    ),
  ),
  ...block([-0.5, 0.5], [0.42, 0.48], [-1.05, 1.05], 0x4b453e),
  ...block([-0.47, 0.47], [0.48, 0.68], [-1.02, 1.02], 0x8c8a86),
  ...block([-0.48, 0.48], [0.68, 0.74], [-1, 1], c),
  ...block([-0.3, 0.3], [0.74, 0.84], [-0.92, -0.5], 0x9a958f),
];
/** The boards that close the space below a winding stair: a wall that bends round the middle of a tower and gets lower, with a cupboard at its high end. */
export const stairCladding = (c = 0x6a5c57) => {
  const N = 14;
  const spot = (i, r) => {
    const a = 2.05 - (i / N) * 1.88;
    return [Math.cos(a) * r, -Math.sin(a) * r];
  };
  const high = (i) => 2.4 * (1 - (i / N) ** 1.5) + 0.02;
  return Array.from({ length: N }, (_, i) => i).flatMap((i) => {
    const [p, q] = [spot(i, 2.33), spot(i + 1, 2.33)];
    const [s, t] = [spot(i, 2.39), spot(i + 1, 2.39)];
    const tone = mix(c, 0, i % 2 ? 0.08 : 0);
    const wallPart = between(
      [
        [p[0], 0, p[1]],
        [q[0], 0, q[1]],
        [t[0], 0, t[1]],
        [s[0], 0, s[1]],
      ],
      [
        [p[0], high(i), p[1]],
        [q[0], high(i + 1), q[1]],
        [t[0], high(i + 1), t[1]],
        [s[0], high(i), s[1]],
      ],
      { sides: tone },
    );
    if (i > 3) return wallPart;
    const [u, v] = [spot(i, 2.82), spot(i + 1, 2.82)];
    return [
      ...wallPart,
      ...between(
        [
          [s[0], 0, s[1]],
          [t[0], 0, t[1]],
          [v[0], 0, v[1]],
          [u[0], 0, u[1]],
        ],
        [
          [s[0], 1.1, s[1]],
          [t[0], 1.1, t[1]],
          [v[0], 1.1, v[1]],
          [u[0], 1.1, u[1]],
        ],
        { sides: mix(c, 0xffffff, 0.08) },
      ),
    ];
  });
};
/** A market stand: three bins with snow in them behind a board, its high back at +z. */
export const binStand = (c = 0x55634b) => [
  ...[-1.3, 1.2].flatMap((x) => block([x, x + 0.1], [-0.25, 1.2], [-0.5, 0.5], c)),
  ...block([-1.3, 1.3], [0, 1.25], [0.42, 0.5], c),
  ...block([-1.3, 1.3], [0, 0.95], [-0.5, -0.42], c),
  ...[-0.42, 0.36].flatMap((x) => block([x, x + 0.07], [0.3, 1.05], [-0.45, 0.45], c)),
  ...block([-1.36, 1.36], [1.25, 1.31], [0.4, 0.56], mix(c, 0, 0.12)),
  ...block([-1.2, 1.2], [0.3, 0.36], [-0.42, 0.42], mix(c, 0, 0.25)),
  ...[-0.82, 0, 0.8].flatMap((x) =>
    block([x - 0.32, x + 0.32], [0.36, 0.78], [-0.4, 0.4], SNOW, {
      top: { x: [x - 0.24, x + 0.26], z: [-0.25, 0.36] },
    }),
  ),
];
