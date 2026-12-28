import { along, beam, between, COLORS, mix, ring, tube } from './kit.mjs';

// People who froze and animals that died, each in a pose of its own. A joint is [x, z, height] from the ground below; what is drawn between them are simple limbs.

const SNOW = COLORS.snowBlue;
const SKIN = 0x8d979b;
const up = ([x, z, h]) => [x, h, z];
const limb = (a, b, r0, r1, color, sides = 6) => tube(up(a), up(b), r0, r1, sides, color);

/** `core` is head, neck and hip; `arms` and `legs` are pairs of [elbow, hand] and [knee, foot]. */
const POSES = {
  spread: {
    core: [
      [-0.14, 0.7, 0.2],
      [-0.11, 0.54, 0.22],
      [-0.02, -0.06, 0.2],
    ],
    arms: [
      [
        [-0.45, 0.19, 0.16],
        [-0.63, 0.52, 0.1],
      ],
      [
        [0.32, 0.15, 0.16],
        [0.68, 0.41, 0.16],
      ],
    ],
    legs: [
      [
        [-0.26, -0.45, 0.2],
        [-0.4, -1.02, 0.1],
      ],
      [
        [0.02, -0.5, 0.2],
        [0.07, -1.05, 0.1],
      ],
    ],
  },
  side: {
    core: [
      [0.2, -0.86, 0.12],
      [0.19, -0.7, 0.16],
      [0.2, -0.08, 0.16],
    ],
    arms: [
      [
        [-0.08, -0.48, 0.12],
        [-0.5, -0.26, 0.08],
      ],
      [
        [0.54, -0.48, 0.14],
        [0.42, -0.1, 0.1],
      ],
    ],
    legs: [
      [
        [0.1, 0.36, 0.13],
        [0.02, 0.8, 0.12],
      ],
      [
        [0.28, 0.36, 0.13],
        [0.3, 0.82, 0.12],
      ],
    ],
  },
  bent: {
    core: [
      [0.17, 0.64, 0.13],
      [0.15, 0.5, 0.22],
      [0.07, 0, 0.2],
    ],
    arms: [
      [
        [-0.34, 0.21, 0.1],
        [-0.62, 0.08, 0.08],
      ],
      [
        [0.28, 0.42, 0.42],
        [0, 0.24, 0.16],
      ],
    ],
    legs: [
      [
        [-0.25, -0.46, 0.13],
        [-0.5, -0.92, 0.09],
      ],
      [
        [0.05, -0.54, 0.2],
        [0.28, -1, 0.1],
      ],
    ],
  },
  front: {
    core: [
      [0, 0.44, 0.12],
      [0.02, 0.34, 0.17],
      [0.1, -0.12, 0.2],
    ],
    arms: [
      [
        [-0.32, 0.04, 0.12],
        [-0.3, 0.38, 0.05],
      ],
      [
        [0.43, 0.34, 0.12],
        [0.2, 0.6, 0.06],
      ],
    ],
    legs: [
      [
        [-0.26, -0.5, 0.14],
        [-0.22, -0.98, 0.12],
      ],
      [
        [0.22, -0.58, 0.16],
        [0.35, -1.14, 0.08],
      ],
    ],
  },
  hip: {
    core: [
      [0.06, 0.64, 0.12],
      [0.07, 0.5, 0.2],
      [0.12, -0.3, 0.22],
    ],
    arms: [
      [
        [0.42, 0.32, 0.08],
        [0.63, 0.58, 0.05],
      ],
      [
        [0.36, 0.2, 0.32],
        [0.44, -0.08, 0.08],
      ],
    ],
    legs: [
      [
        [0.06, -0.62, 0.22],
        [-0.4, -0.76, 0.2],
      ],
      [
        [0.26, -0.66, 0.12],
        [0.1, -1.1, 0.09],
      ],
    ],
  },
  curled: {
    core: [
      [0.32, 0.66, 0.13],
      [0.14, 0.56, 0.24],
      [-0.3, -0.08, 0.24],
    ],
    back: [-0.24, 0.36, 0.26],
    arms: [
      [
        [0.2, 0.18, 0.14],
        [0.32, 0.46, 0.1],
      ],
      [
        [0.1, 0.24, 0.36],
        [0.28, 0.5, 0.26],
      ],
    ],
    legs: [
      [
        [0.28, -0.34, 0.14],
        [-0.22, -0.78, 0.1],
      ],
      [
        [0.24, -0.3, 0.32],
        [-0.08, -0.9, 0.22],
      ],
    ],
  },
  onBack: {
    core: [
      [0, 0.8, 0.16],
      [-0.03, 0.64, 0.2],
      [-0.08, 0, 0.18],
    ],
    arms: [
      [
        [-0.5, 0.34, 0.1],
        [-0.7, 0.12, 0.08],
      ],
      [
        [0.3, 0.3, 0.08],
        [0.52, 0.02, 0.12],
      ],
    ],
    legs: [
      [
        [-0.36, -0.46, 0.18],
        [-0.68, -0.88, 0.16],
      ],
      [
        [-0.12, -0.48, 0.16],
        [-0.24, -0.88, 0.12],
      ],
    ],
  },
  face: {
    core: [
      [0.2, 0.68, 0.12],
      [0.08, 0.56, 0.2],
      [-0.03, 0, 0.2],
    ],
    arms: [
      [
        [-0.35, 0.6, 0.14],
        [-0.68, 0.46, 0.07],
      ],
      [
        [0.38, 0.33, 0.16],
        [0.45, -0.08, 0.1],
      ],
    ],
    legs: [
      [
        [-0.26, -0.48, 0.16],
        [-0.54, -0.88, 0.14],
      ],
      [
        [0.1, -0.5, 0.16],
        [0.17, -1.02, 0.1],
      ],
    ],
  },
  onArm: {
    core: [
      [0.2, 0.52, 0.17],
      [0.13, 0.38, 0.24],
      [0, -0.2, 0.22],
    ],
    arms: [
      [
        [-0.15, 0.48, 0.1],
        [-0.28, 0.68, 0.07],
      ],
      [
        [-0.14, 0.1, 0.4],
        [0.06, 0.26, 0.2],
      ],
    ],
    legs: [
      [
        [0.02, -0.58, 0.14],
        [0.1, -1.05, 0.1],
      ],
      [
        [0.2, -0.62, 0.22],
        [0.4, -0.9, 0.12],
      ],
    ],
  },
  pilot: {
    core: [
      [-0.3, 0.86, 0.12],
      [-0.26, 0.7, 0.24],
      [-0.1, -0.04, 0.24],
    ],
    back: [-0.34, 0.36, 0.3],
    arms: [
      [
        [-0.56, 0.3, 0.12],
        [-0.44, -0.1, 0.1],
      ],
      [
        [0, 0.36, 0.14],
        [0.16, 0.3, 0.1],
      ],
    ],
    legs: [
      [
        [0.14, -0.46, 0.18],
        [0.27, -0.92, 0.08],
      ],
      [
        [0.38, -0.22, 0.12],
        [0.55, -0.46, 0.06],
      ],
    ],
  },
  laidOut: {
    core: [
      [0.17, -0.94, 0.16],
      [0.18, -0.74, 0.22],
      [0.18, 0.04, 0.22],
    ],
    arms: [
      [
        [-0.2, -0.42, 0.18],
        [-0.55, -0.25, 0.16],
      ],
      [
        [0.54, -0.45, 0.18],
        [0.5, 0, 0.18],
      ],
    ],
    legs: [
      [
        [0.08, 0.42, 0.18],
        [0.04, 0.8, 0.14],
      ],
      [
        [0.29, 0.42, 0.18],
        [0.32, 0.8, 0.14],
      ],
    ],
  },
  kneesUp: {
    core: [
      [0.2, 0.74, 0.2],
      [0.1, 0.58, 0.22],
      [0, 0, 0.18],
    ],
    arms: [
      [
        [0.34, 0.28, 0.16],
        [0.16, 0.1, 0.42],
      ],
      [
        [-0.15, 0.3, 0.16],
        [0.08, 0.18, 0.36],
      ],
    ],
    legs: [
      [
        [0.14, -0.58, 0.36],
        [-0.06, -1, 0.12],
      ],
      [
        [-0.2, -0.54, 0.32],
        [-0.38, -0.98, 0.1],
      ],
    ],
  },
  sitting: {
    core: [
      [0, -0.12, 0.62],
      [-0.02, 0.06, 0.6],
      [0, 0.18, 0.13],
    ],
    back: [0, 0.24, 0.38],
    arms: [
      [
        [-0.33, 0.12, 0.38],
        [-0.46, 0.18, 0.06],
      ],
      [
        [0.38, 0.06, 0.46],
        [0.04, -0.2, 0.54],
      ],
    ],
    legs: [
      [
        [-0.18, -0.14, 0.45],
        [-0.3, -0.38, 0.1],
      ],
      [
        [0.18, -0.1, 0.45],
        [0.3, -0.38, 0.1],
      ],
    ],
  },
};
/** A person in one of the poses, on the ground at `y`. */
export function body(
  pose,
  y = 0,
  {
    coat = 0x4a4b4e,
    trousers = 0x34363a,
    boots = 0x26272a,
    hair = mix(coat, 0, 0.35),
    hood = false,
    snow = false,
    long = false,
    bare = false,
  } = {},
) {
  const { core, back, arms, legs } = POSES[pose];
  const [head, neck, hip] = core;
  const middle = back ?? along(neck, hip, 0.5);
  const way = [hip[0] - neck[0], hip[1] - neck[1]];
  const l = Math.hypot(...way) || 1;
  const side = pose === 'sitting' ? [-1, 0] : [-way[1] / l, way[0] / l];
  const s = (p, k, lift = 0) => [p[0] + side[0] * k, p[1] + side[1] * k, p[2] + lift];
  // Each arm and leg begins at the side where it goes to.
  const sideOf = (q, p) => Math.sign((q[0] - p[0]) * side[0] + (q[1] - p[1]) * side[1]) || 1;
  const chest = along(neck, middle, 0.25);
  const used = [];
  const shoulder = (elbow) => {
    let k = sideOf(elbow, chest);
    if (used.includes(k)) k = -k;
    used.push(k);
    return s(chest, k * 0.17);
  };
  const hips = [];
  const thigh = (knee) => {
    let k = sideOf(knee, hip);
    if (hips.includes(k)) k = -k;
    hips.push(k);
    return s(hip, k * 0.09);
  };
  const model = [
    ...limb(neck, middle, 0.13, 0.19, coat, 8),
    ...limb(middle, hip, 0.19, 0.16, coat, 8),
    ...limb(hip, along(middle, hip, 1.22), 0.16, long ? 0.2 : 0.11, long ? coat : trousers, 8),
    ...limb(s(chest, 0.16), s(chest, -0.16), 0.09, 0.09, coat),
    ...arms.flatMap(([elbow, hand]) => {
      const a = shoulder(elbow);
      const sleeve = bare ? SKIN : coat;
      return [
        ...limb(a, elbow, 0.082, 0.066, coat),
        ...limb(elbow, along(elbow, hand, 0.86), 0.064, 0.05, sleeve),
        ...limb(along(elbow, hand, 0.84), hand, 0.042, 0.03, SKIN, 5),
      ];
    }),
    ...legs.flatMap(([knee, foot]) => {
      const a = thigh(knee);
      const f = [foot[0] - knee[0], foot[1] - knee[1]];
      const fl = Math.hypot(...f) || 1;
      const turn = pose === 'sitting' ? [0, -1] : [f[0] / fl, f[1] / fl];
      const toe = [
        foot[0] + turn[0] * 0.1,
        foot[1] + turn[1] * 0.1,
        foot[2] + (pose === 'sitting' ? -0.03 : 0.07),
      ];
      return [
        ...limb(a, knee, 0.105, 0.08, trousers),
        ...limb(knee, foot, 0.078, 0.06, trousers),
        ...limb(along(knee, foot, 0.66), foot, 0.08, 0.075, boots),
        ...limb(foot, toe, 0.07, 0.05, boots),
      ];
    }),
    // The head: a face and hair, or a hood.
    ...limb(neck, along(neck, head, 0.7), 0.06, 0.06, SKIN),
    ...limb(along(neck, head, 0.45), along(neck, head, 1.3), 0.1, 0.09, SKIN, 8),
    ...limb(
      along(neck, head, 0.75),
      along(neck, head, 1.62),
      hood ? 0.135 : 0.108,
      0.07,
      hood ? coat : hair,
      8,
    ),
    ...(hood
      ? limb(
          along(neck, head, 0.1),
          along(neck, head, 0.8),
          0.13,
          0.135,
          mix(coat, 0xffffff, 0.18),
          8,
        )
      : []),
    ...(snow
      ? snowOn(
          pose === 'sitting'
            ? [s(neck, 0.15, 0.09), s(neck, -0.15, 0.09), [head[0], head[1], head[2] + 0.12]]
            : [
                s(middle, 0.09, 0.17),
                s(middle, -0.09, 0.17),
                [hip[0], hip[1], hip[2] + 0.14],
                [neck[0], neck[1], neck[2] + 0.11],
              ],
          pose === 'sitting' ? 0.12 : 0.13,
        )
      : []),
  ];
  return model.map(({ color, p }) => ({ color, p: p.map(([x, h, z]) => [x, h + y, z]) }));
}
const snowOn = (spots, w) =>
  spots.flatMap((p, i) =>
    between(
      ring(7, p[2] - 0.09, w * (1 + (i % 2) * 0.3), i, [p[0], p[1]]),
      ring(7, p[2] - 0.015, w * 0.55, i, [p[0], p[1]]),
      { sides: SNOW },
    ),
  );

/** An animal on its side: `line` is the back from the nose to the tail as [x, z, height, thickness], `feet` two joints for each leg. */
const beast = (line, feet, { fur, belly, wound, ears = [], hooves = 0x231e1d, thick = 0.07 }) => [
  ...line
    .slice(1)
    .flatMap((q, i) =>
      limb(line[i], q, line[i][3], q[3], i % 2 ? fur : mix(fur, 0xffffff, 0.05), 8),
    ),
  ...feet.flatMap(([a, b, c]) => [
    ...limb(a, b, thick * 1.6, thick * 0.8, fur),
    ...limb(b, c, thick * 0.75, thick * 0.45, belly, 5),
    ...limb(c, along(b, c, 1.12), thick * 0.55, thick * 0.5, hooves, 5),
  ]),
  ...ears.flatMap(([a, b]) => limb(a, b, thick * 0.8, 0.004, mix(fur, 0, 0.15), 4)),
  ...(wound
    ? between(
        wound.map(up),
        wound.map(([x, z, h]) => [x * 0.985, h + 0.03, z * 0.985]),
        { sides: 0x4e2025 },
      )
    : []),
];
/** A dead wolf: the back to -x, the head at -z, its tail behind. */
export const wolf = (y = 0) =>
  beast(
    [
      [-1.14, -0.62, 0.05, 0.03],
      [-1.02, -0.74, 0.09, 0.055],
      [-0.9, -0.82, 0.14, 0.11],
      [-0.72, -0.62, 0.19, 0.15],
      [-0.62, -0.3, 0.23, 0.2],
      [-0.6, 0.1, 0.22, 0.17],
      [-0.6, 0.38, 0.2, 0.15],
      [-0.5, 0.56, 0.13, 0.055],
      [-0.28, 0.76, 0.06, 0.03],
    ],
    [
      [
        [-0.45, -0.42, 0.22],
        [-0.2, -0.5, 0.12],
        [-0.06, -0.62, 0.06],
      ],
      [
        [-0.45, -0.34, 0.12],
        [-0.1, -0.36, 0.08],
        [0.24, -0.42, 0.05],
      ],
      [
        [-0.45, 0.34, 0.2],
        [-0.2, 0.18, 0.1],
        [0.14, 0.06, 0.06],
      ],
      [
        [-0.45, 0.42, 0.1],
        [-0.18, 0.5, 0.07],
        [0, 0.28, 0.05],
      ],
    ],
    {
      fur: 0x43434a,
      belly: 0x35322e,
      thick: 0.055,
      hooves: 0x292725,
      ears: [
        [
          [-0.95, -0.9, 0.2],
          [-0.93, -1.02, 0.28],
        ],
        [
          [-0.84, -0.88, 0.22],
          [-0.8, -1, 0.3],
        ],
      ],
      wound: [
        [-0.5, -0.42, 0.36],
        [-0.38, -0.36, 0.3],
        [-0.34, 0.2, 0.28],
        [-0.5, 0.26, 0.34],
      ],
    },
  ).map(({ color, p }) => ({ color, p: p.map(([a, h, b]) => [a, h + y, b]) }));
/** A dead moose: its back to +x and its legs to -x. */
export const moose = (y = 0) =>
  beast(
    [
      [1.62, -1.92, 0.14, 0.1],
      [1.78, -1.62, 0.2, 0.15],
      [1.95, -1.34, 0.3, 0.17],
      [1.86, -0.95, 0.42, 0.32],
      [1.68, -0.45, 0.46, 0.45],
      [1.62, 0.3, 0.44, 0.43],
      [1.62, 0.95, 0.38, 0.34],
      [1.62, 1.24, 0.32, 0.16],
    ],
    [
      [
        [1.45, -0.72, 0.4],
        [1.02, -0.9, 0.26],
        [0.42, -0.62, 0.2],
      ],
      [
        [1.4, -0.6, 0.2],
        [0.9, -0.62, 0.12],
        [0.3, -0.3, 0.1],
      ],
      [
        [1.4, 0.85, 0.4],
        [0.95, 0.88, 0.26],
        [0.42, 0.62, 0.2],
      ],
      [
        [1.4, 1, 0.2],
        [0.92, 1.26, 0.14],
        [0.36, 1.04, 0.1],
      ],
    ],
    {
      fur: 0x3b302d,
      belly: 0x5a4c45,
      thick: 0.1,
      ears: [
        [
          [2.05, -1.36, 0.4],
          [2.5, -1.38, 0.42],
        ],
        [
          [1.95, -1.4, 0.44],
          [2.02, -1.5, 0.82],
        ],
      ],
      wound: [
        [1.62, -0.52, 0.88],
        [1.85, -0.4, 0.84],
        [1.82, -0.02, 0.84],
        [1.58, 0, 0.87],
      ],
    },
  ).map(({ color, p }) => ({ color, p: p.map(([a, h, b]) => [a, h + y, b]) }));
/** Two antlers of a moose, as broad hands with points. */
export const mooseAntlers = ({ x, y, z }) => {
  const c = 0x7d5a3c;
  return [0, 1].flatMap((i) => {
    const a = [x[i ? 1 : 0] - (i ? 0.75 : -0.35), y[0] + (i ? 0.25 : 1), z[0] + (i ? 0.95 : 0.35)];
    const palm = [a, [a[0] + 0.45, a[1] - 0.16, a[2] + 0.1]];
    return [
      ...beam(palm[0], palm[1], 0.34, c, 0.06),
      ...[0, 0.2, 0.4, 0.6, 0.8, 1].flatMap((t) => {
        const p = along(palm[0], palm[1], t);
        return tube(
          p,
          [p[0] + (t - 0.5) * 0.4, p[1] + 0.34, p[2] - 0.12],
          0.035,
          0.008,
          5,
          mix(c, 0xffffff, 0.08),
        );
      }),
    ];
  });
};
