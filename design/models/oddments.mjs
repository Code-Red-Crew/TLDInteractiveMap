/** Small and odd things that no other file has a drawing for. Metres, y up. A room is the space that the thing takes: { x: [from, to], y, z }. */
import { beam, between, block, chance, COLORS, mid, mix, size, steps, tube, wall } from './kit.mjs';

const SNOW = COLORS.snowBlue;
const BOARD = 0x5b4a42;

/** A round pipe or rod along the longest side of its room. */
export const rod = ({ x, y, z }, color, sides = 8) => {
  const all = [x, y, z];
  const k = all.map(size).indexOf(Math.max(...all.map(size)));
  const wide = Math.min(...all.filter((_, i) => i !== k).map(size)) / 2;
  const end = (e) => all.map((span, i) => (i === k ? span[e] : mid(span)));
  return tube(end(0), end(1), wide, wide, sides, color);
};
/** A square beam along the longest side of its room, thicker at one end. */
export const footedBeam = ({ x, y, z }, color = BOARD) => [
  ...block(
    [mid(x) - size(x) * 0.3, mid(x) + size(x) * 0.3],
    [mid(y) - size(y) * 0.3, mid(y) + size(y) * 0.3],
    z,
    color,
  ),
  ...block(x, y, [z[0], z[0] + size(z) * 0.06], mix(color, 0, 0.12)),
];
export const lens = ({ x, y, z }) => {
  const r = size(x) / 2;
  const at = (h) => [mid(x), h, z[1] - r];
  return [
    ...tube(at(y[0]), at(y[1]), r, r, 8, 0x5c5c5c, { face: 0xa7a09c }),
    ...block([mid(x) - r * 0.2, mid(x) + r * 0.2], y, [z[0], z[1] - r * 1.8], 0x2c2a2a),
  ];
};
export const bark = ({ x, y, z }) => [
  ...block(x, [y[0], mid(y)], [z[0] + size(z) * 0.1, z[1]], 0x4a3622),
  ...block(
    [mid(x) - size(x) * 0.3, mid(x) + size(x) * 0.3],
    [mid(y), y[1]],
    [z[0], z[1] - size(z) * 0.15],
    0x57402a,
  ),
];
export const officePhone = ({ x, y, z }) => {
  const slope = (a, b) => [
    [a, y[0]],
    [b, y[0]],
    [b, mid(y) - 0.02],
    [a, y[1] - 0.02],
  ];
  return [
    ...wall('z', z, slope(x[0], x[1]), 0x2f3b45),
    ...block([x[0] + 0.03, x[1] - 0.06], [y[1] - 0.05, y[1]], [z[0] + 0.01, z[0] + 0.06], 0x222a31),
    ...block(
      [mid(x) - 0.04, mid(x) + 0.05],
      [mid(y), mid(y) + 0.035],
      [mid(z), z[1] - 0.04],
      0x8f999f,
    ),
  ];
};
export const labDesk = ({ x, y, z }) => {
  const c = 0x7b8087;
  const top = y[0] + size(y) * 0.66;
  const back = x[0] + size(x) * 0.33;
  return [
    ...block(x, [top - 0.04, top], z, c),
    ...z.flatMap((at, i) =>
      block([x[0] + 0.02, x[1] - 0.08], [y[0], top], i ? [at - 0.05, at] : [at, at + 0.05], c),
    ),
    ...z.flatMap((at, i) =>
      block([x[0], back], [top, y[1]], i ? [at - 0.05, at] : [at, at + 0.05], c),
    ),
    ...block([x[0], back], [y[1] - 0.05, y[1]], z, c),
    ...block(
      [x[0] + 0.05, x[1] - 0.15],
      [top - 0.3, top - 0.04],
      [z[0] + 0.06, z[0] + 0.7],
      0x565d68,
    ),
  ];
};
export const smallBox = ({ x, y, z }) => block(x, y, z, 0x7f7565, { lid: 0xbdb38f });
/** A gate of bars that lies on the ground. */
export const fallenGate = ({ x, y, z }) => {
  const c = 0x5d5250;
  const h = [y[1] - 0.14, y[1] - 0.02];
  return [
    ...steps(z[0], z[1], size(z) / 6).flatMap(([a]) => block(x, h, [a + 0.08, a + 0.2], c)),
    ...[x[0] + size(x) * 0.2, x[1] - 0.12].flatMap((a) =>
      block([a, a + 0.12], [h[1] - 0.1, y[1]], z, mix(c, 0, 0.1)),
    ),
  ];
};
/** An orange tipping wagon that lies on its side: the open box at -x, its frame and wheels at +x. */
export const tippedSkip = ({ x, y, z }) => {
  const orange = 0xc0532a;
  const inner = 0x6d2c18;
  const box = [x[0], x[0] + size(x) * 0.56];
  const face = (at, k) => [
    [at, mid(y) - (size(y) / 2) * k, mid(z) - size(z) * 0.44 * k],
    [at, mid(y) + (size(y) / 2) * k, mid(z) - size(z) * 0.44 * k],
    [at, mid(y) + (size(y) / 2) * k, mid(z) + size(z) * 0.44 * k],
    [at, mid(y) - (size(y) / 2) * k, mid(z) + size(z) * 0.44 * k],
  ];
  const frame = [x[0] + size(x) * 0.72, x[0] + size(x) * 0.8];
  return [
    ...between(face(box[0], 1), face(box[1], 0.72), {
      sides: orange,
      lid: mix(orange, 0, 0.2),
      bottom: inner,
    }),
    ...[-0.3, 0.3].flatMap((s) =>
      block(frame, [mid(y) + size(y) * s - 0.09, mid(y) + size(y) * s + 0.09], z, orange),
    ),
    ...z.flatMap((at, i) =>
      block(
        frame,
        [y[0] + 0.2, y[1] - 0.2],
        i ? [at - 0.35, at - 0.15] : [at + 0.15, at + 0.35],
        orange,
      ),
    ),
    ...beam([box[1], mid(y), mid(z)], [frame[0], mid(y), mid(z)], 0.3, 0x4b3a3c),
    ...[-0.32, 0.32].flatMap((a) =>
      [-0.32, 0.32].flatMap((b) =>
        beam(
          [frame[1], mid(y) + size(y) * a, mid(z) + size(z) * b],
          [x[1] - 0.2, mid(y) + size(y) * a, mid(z) + size(z) * b],
          0.08,
          0x3b2c30,
        ),
      ),
    ),
    ...[-0.32, 0.32].flatMap((a) =>
      [-0.32, 0.32].flatMap((b) =>
        tube(
          [x[1] - 0.22, mid(y) + size(y) * a - 0.05, mid(z) + size(z) * b],
          [x[1] - 0.22, mid(y) + size(y) * a + 0.05, mid(z) + size(z) * b],
          0.22,
          0.22,
          8,
          0x3b2c30,
        ),
      ),
    ),
  ];
};
/** Three long pipes on a wall, two low and one high. */
export const wallPipes = ({ x, y, z }) =>
  [y[0] + 0.08, y[0] + 0.42, y[1] - 0.08].flatMap((h, i) =>
    tube([x[0], h, mid(z)], [x[1], h, mid(z)], 0.07, 0.07, 6, i ? 0x84482b : 0x4c4b4c),
  );
export const flashlight = ({ x, y, z }) => {
  const at = (part) => [mid(x), mid(y), z[0] + size(z) * part];
  const r = size(x) / 2;
  return [
    ...tube(at(0), at(0.24), r, r * 0.95, 8, 0x242322, { face: 0x9aa3cf }),
    ...tube(at(0.24), at(0.4), r * 0.8, r * 0.5, 8, 0xc4901f),
    ...tube(at(0.4), at(0.88), r * 0.5, r * 0.45, 8, 0xc4901f),
    ...tube(at(0.88), at(1), r * 0.5, r * 0.5, 8, 0x242322),
  ];
};
/** A wing of a small plane that was torn off and lies a little bent. */
export const tornWing = () => {
  const pale = 0x96989a;
  const strip = (a, b, ya, yb) => {
    const flat = (up) => [
      [a, ya + up, -0.75],
      [b, yb + up, -0.75],
      [b, yb + 0.12 + up, 1],
      [a, ya + 0.12 + up, 1],
    ];
    return between(flat(0), flat(0.16), { sides: mix(pale, 0, 0.2), lid: pale });
  };
  return [
    ...strip(-4.2, -0.6, 0.5, 0.42),
    ...strip(-0.5, 2.9, 0.42, 0.32),
    ...strip(3, 4.6, 0.32, 0.28),
    ...beam([-3.9, 0.5, 1.1], [2.4, 0.25, 1.35], 0.12, 0x6d7073, 0.08),
    ...[-2.2, 1.2].flatMap((x) => beam([x, 0.4, 0.4], [x + 0.2, 0.05, 1.1], 0.1, 0x3a3b3c)),
  ];
};
/** A trough of rock that is open above: a floor and a jagged wall at both sides. */
export const rockTrough = ({ x, y, z }) => {
  const color = 0x46525a;
  const pick = chance(5);
  const part = size(x) / 6;
  const heights = [0.45, 0.72, 0.95, 1, 0.8, 0.5];
  const floor = y[0] + size(y) * 0.22;
  return heights.flatMap((h, i) => {
    const span = [x[0] + part * i, x[0] + part * (i + 1)];
    const top = (side) => y[0] + size(y) * Math.min(1, h * (0.92 + pick() * (side ? 0.12 : 0.08)));
    const deep = size(z) / 2;
    const c = mix(color, 0, (i % 3) * 0.06);
    const flank = (s, high) => {
      const line = [
        [mid(z) + s * deep * (0.82 + pick() * 0.1), y[0] + size(y) * 0.05],
        [mid(z) + s * deep, mid(y)],
        [mid(z) + s * deep * 0.8, high],
        [mid(z) + s * deep * 0.62, high - size(y) * 0.08],
        [mid(z) + s * deep * 0.52, floor],
      ];
      return wall('x', span, line, c);
    };
    return [
      ...block(
        span,
        [y[0] + size(y) * 0.02 * (i % 2), floor],
        [mid(z) - deep * 0.84, mid(z) + deep * 0.84],
        c,
      ),
      ...flank(-1, top(0)),
      ...flank(1, top(1)),
    ];
  });
};
/** Two ends of a railway bridge whose middle fell: high trestles of beams, and on them the bent spans of a truss. */
export const brokenBridge = () => {
  const iron = 0x7a5350;
  const timber = 0x57504a;
  const legs = (posts, low, high, levels) => [
    ...posts.flatMap((x) =>
      [-1, 1].flatMap((s) => beam([x, low, s * 6.8], [x, high(x), s * 4.4], 0.8, timber)),
    ),
    ...posts.flatMap((x) => [
      ...beam([x, low, 0], [x, high(x), 0], 0.6, timber),
      ...levels.flatMap((y) =>
        beam([x, y, -6.2 + (y - low) * 0.06], [x, y, 6.2 - (y - low) * 0.06], 0.5, timber),
      ),
      ...levels
        .slice(1)
        .flatMap((y, i) => beam([x, levels[i], -5.6], [x, y, 5], 0.35, mix(timber, 0, 0.12))),
    ]),
    ...levels.flatMap((y) =>
      [-1, 1].flatMap((s) => {
        const z = s * (6.7 - (y - low) * 0.07);
        return beam([posts[0], y, z], [posts.at(-1), y + 0.4, z], 0.6, timber);
      }),
    ),
  ];
  const deck = (a, b) => [
    ...[-3.6, 3.6].flatMap((z) => beam([...a, z], [...b, z], 1, iron, 1.4)),
    ...steps(0, 1, 0.08).flatMap(([p]) => {
      const [x, y] = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p + 0.8];
      return beam([x, y, -4.4], [x, y, 4.4], 0.9, mix(iron, 0, 0.2), 0.35);
    }),
  ];
  const truss = (low, high) =>
    [-4, 4].flatMap((z) => [
      ...high.slice(1).flatMap((q, i) => beam([...high[i], z], [...q, z], 0.8, iron)),
      ...low.flatMap((q, i) =>
        [high[i], high[i + 1]]
          .filter(Boolean)
          .flatMap((top) => beam([...q, z], [...top, z], 0.65, iron)),
      ),
    ]);
  const across = (points) => points.flatMap(([x, y]) => beam([x, y, -4], [x, y, 4], 0.6, iron));
  const left = [
    [-26, 18.8],
    [-19.5, 23.6],
    [-12, 25],
  ];
  const right = [
    [7, 26.2],
    [13, 26.6],
    [20.5, 28],
    [28.5, 24.8],
  ];
  return [
    ...legs([-32.8, -25.8, -18.5, -13.2, -11.4], -20.4, (x) => 11 + x * 0.1, [-11, -5.4, 0, 5.4]),
    ...legs(
      [15.8, 17.6, 22.9, 30.2, 37.2],
      -17.6,
      (x) => 11.4 + x * 0.14,
      [-8.2, -2.4, 3, 7.8, 12],
    ),
    ...deck([-36.5, 9.6], [-4.5, 13]),
    ...deck([8.5, 14], [40, 19.4]),
    ...truss(
      [
        [-30, 11],
        [-18.8, 12.4],
        [-13, 13],
      ],
      left,
    ),
    ...truss(
      [
        [9.5, 15],
        [15, 16],
        [23, 17.2],
        [32, 18.6],
      ],
      right,
    ),
    ...across([...left, ...right]),
    ...[-5, 5].flatMap((z) => [
      ...beam([-3.8, 10.8, z * 0.8], [-18.4, 0.4, z], 0.6, timber),
      ...beam([11.6, 11.6, z * 0.8], [22.8, 2.6, z], 0.6, timber),
    ]),
    // Snow on the beams across and in heaps on the decks.
    ...[...left, ...right].flatMap(([x, y]) =>
      beam([x, y + 0.45, -4.3], [x, y + 0.45, 4.3], 1.3, SNOW, 0.35),
    ),
    ...[
      [-33, 10.9, -1.5],
      [-22, 12.1, 1.6],
      [-9, 13.4, -1.2],
      [12, 15.5, 1.4],
      [24, 17.5, -1.5],
      [35, 19.4, 1],
    ].flatMap(([x, y, z]) => beam([x - 2, y, z], [x + 2, y + 0.4, z + 0.8], 2.6, SNOW, 0.3)),
  ];
};
/** The bare cellar walls of a house, with the flight of steps down into them at +x. */
export const cellarWalls = () => {
  const stone = 0x626466;
  const lid = 0x6f675f;
  return [
    ...block([-6.2, 3.4], [-4.3, 0.55], [-2.6, 7.8], stone, { lid }),
    ...block([-6.2, -1.3], [-4.3, 0.55], [-7.9, -2.6], stone, { lid }),
    ...block([-5.9, -4], [0.5, 0.62], [-7.6, -2.9], 0x36433f),
    ...wall(
      'z',
      [-1.2, 1],
      [
        [3.4, -1.9],
        [6.2, -1.9],
        [6.2, 0.1],
        [3.4, 1.1],
      ],
      0x787a70,
    ),
    ...block([4.2, 6], [0.3, 0.46], [-0.8, 0.8], 0x3f6156),
  ];
};
/** A flat tray whose sides slope. */
export const tray = ({ x, y, z }, color) => {
  const ringOf = (h, by) => [
    [x[0] + by, h, z[0] + by],
    [x[1] - by, h, z[0] + by],
    [x[1] - by, h, z[1] - by],
    [x[0] + by, h, z[1] - by],
  ];
  return between(ringOf(y[0], Math.min(size(x), size(z)) * 0.15), ringOf(y[1], 0), {
    sides: color,
    lid: mix(color, 0, 0.12),
  });
};
/** The tail of a helicopter, its end at -z. */
export const helicopterTail = ({ x, y, z }) => {
  const c = 0x26313a;
  const h = y[0] + size(y) * 0.45;
  const boom = (at, half, low) => [
    [mid(x) - 0.12, low, at],
    [mid(x) + 0.12, low, at],
    [mid(x) + 0.12, h + half, at],
    [mid(x) - 0.12, h + half, at],
  ];
  return [
    ...between(boom(z[1], 0.2, h - 0.4), boom(z[0] + 0.9, 0.2, h), { sides: c }),
    ...wall(
      'x',
      [mid(x) - 0.06, mid(x) + 0.06],
      [
        [z[0] + 1.6, h],
        [z[0] + 1.3, y[1]],
        [z[0] + 0.8, y[1]],
        [z[0] + 1, h],
        [z[0] + 0.8, y[0] + 0.3],
        [z[0] + 1.3, y[0] + 0.4],
      ],
      c,
    ),
    ...block(x, [h - 0.05, h + 0.05], [z[0] + 1.3, z[0] + 1.9], c),
    ...beam([mid(x), y[0] + 0.35, z[0] + 1.1], [mid(x), y[0] + 0.25, z[0]], 0.06, 0x3a4047),
  ];
};
/** A rotor with four blades that turns around the x axis. */
export const tailRotor = ({ x, y, z }) => {
  const c = 0x4b4448;
  const [h, w] = [mid(y), mid(z)];
  const r = size(y) / 2;
  const thin = [mid(x) - 0.03, mid(x) + 0.03];
  return [
    ...block(thin, [h + 0.4, h + r], [w - 0.3, w + 0.05], c),
    ...block(thin, [h - r, h - 0.4], [w - 0.05, w + 0.3], c),
    ...block(thin, [h - 0.05, h + 0.3], [w + 0.4, w + r], c),
    ...block(thin, [h - 0.3, h + 0.05], [w - r, w - 0.4], c),
    ...beam([mid(x), h - 0.6, w], [mid(x), h + 0.6, w], 0.1, 0x2c2a2d),
    ...beam([mid(x), h, w - 0.6], [mid(x), h, w + 0.6], 0.1, 0x2c2a2d),
    ...tube([x[0], h, w], [x[1], h, w], 0.18, 0.18, 6, 0x2c2a2d),
  ];
};
/** A pair of wheels that lies flat, with its leg at -x. */
export const landingWheels = ({ x, y, z }) => {
  const r = size(z) / 2;
  const at = x[1] - r;
  const wheel = (a, b) =>
    tube([at, a, mid(z)], [at, b, mid(z)], r, r, 9, 0x57585a, { face: 0x8d8f91 });
  return [
    ...wheel(y[0] + 0.1, mid(y) - 0.08),
    ...wheel(mid(y) + 0.08, y[1] - 0.1),
    ...tube([x[0] + 0.1, mid(y), mid(z)], [at, mid(y), mid(z)], 0.07, 0.07, 6, 0x9b9da0),
    ...tube([x[0] + 0.1, y[0], mid(z)], [x[0] + 0.1, y[1], mid(z)], 0.09, 0.09, 6, 0x9b9da0),
  ];
};
/** A bent clamp of rusty iron. */
export const rustyClamp = () => [
  ...block([-0.28, 0.28], [0, 0.18], [-0.32, 0.32], 0x4c211a),
  ...block([-0.28, -0.12], [0.18, 0.6], [-0.3, 0.3], 0x562a20),
  ...block([0.14, 0.28], [0.18, 0.5], [-0.3, 0.3], 0x562a20),
  ...block([-0.4, 0.05], [0.56, 0.66], [-0.2, 0.36], 0x4c211a),
];
export const battery = () => [
  ...block([-0.21, 0.21], [0, 0.21], [-0.115, 0.115], 0x5b6066),
  ...block([-0.22, 0.22], [0.21, 0.25], [-0.125, 0.125], 0x2d5596),
  ...block([-0.17, 0.17], [0.25, 0.28], [-0.08, 0.05], 0x2d5596),
  ...[-0.13, 0.13].flatMap((x) => block([x - 0.02, x + 0.02], [0.25, 0.29], [0.06, 0.1], 0x2f3236)),
];
/** Snow on a round tank: a cap on its roof and a drift around its foot. */
export const tankSnow = ({ x, y, z }) => {
  const c = [mid(x), mid(z)];
  const r = size(x) / 2;
  const up = (h) => [c[0], h, c[1]];
  return [
    ...tube(up(y[1] - 1.1), up(y[1] - 0.6), r * 0.88, r * 0.74, 8, SNOW),
    ...tube(up(y[1] - 0.6), up(y[1]), r * 0.74, r * 0.15, 8, SNOW),
    ...tube(up(y[0]), up(y[0] + 1), r, r * 0.55, 8, SNOW),
  ];
};
/** A flat girder of iron with crosses, along x. */
export const girder = ({ x, y, z }, color = 0x5f4244) => [
  ...z.flatMap((at, i) => block(x, y, i ? [at - 0.18, at] : [at, at + 0.18], color)),
  ...steps(x[0] + 0.3, x[1] - 0.3, size(x) / 4.3).flatMap(([a, b]) => [
    ...block([a, a + 0.14], [mid(y) - 0.05, mid(y) + 0.05], z, color),
    ...beam([a, mid(y), z[0] + 0.1], [b, mid(y), z[1] - 0.1], 0.08, color),
    ...beam([a, mid(y), z[1] - 0.1], [b, mid(y), z[0] + 0.1], 0.08, color),
  ]),
  ...block([x[1] - 0.44, x[1] - 0.3], [mid(y) - 0.05, mid(y) + 0.05], z, color),
];
/** A board that fills its room. */
export const plainBoard = ({ x, y, z }, color) => block(x, y, z, color);
/** A large sign on posts, held up by slanted beams at +z. */
export const signOnPosts = ({ x, y, z }) => {
  const c = 0x6f5a4c;
  const back = z[0] + 0.12;
  return [
    ...block(x, [y[1] - size(y) * 0.52, y[1]], [z[0], back], c),
    ...block(
      [x[0] + 0.1, x[1] - 0.1],
      [y[1] - size(y) * 0.5, y[1] - 0.1],
      [z[0] - 0.02, z[0]],
      0x747a80,
    ),
    ...steps(x[0], x[1], size(x) / 7).flatMap(([a]) => [
      ...block([a, a + 0.14], [y[0], y[1] - size(y) * 0.5], [z[0], back], c),
      ...beam(
        [a + 0.07, y[0], z[1] - 0.08],
        [a + 0.07, y[1] - size(y) * 0.3, back],
        0.12,
        mix(c, 0, 0.12),
      ),
    ]),
    ...[0.18, 0.36].flatMap((p) =>
      block(x, [y[0] + size(y) * p, y[0] + size(y) * p + 0.14], [z[0], back], c),
    ),
  ];
};
/** A floor or roof of loose boards that lie across x on two beams; some are missing. */
export const boardDeck = ({ x, y, z }, color = BOARD) => {
  const pick = chance(Math.round(size(z) * 10));
  const top = Math.min(y[1], y[0] + size(y) * 0.95);
  const under = top - 0.12;
  return [
    ...steps(z[0], z[1], 0.52).flatMap(([a, b], i) =>
      i % 7 === 4
        ? []
        : block(
            [x[0] + pick() * 0.12, x[1] - pick() * 0.2],
            [under, under + 0.07],
            [a + 0.03, b - 0.06 - pick() * 0.08],
            mix(color, 0, pick() * 0.15),
          ),
    ),
    ...[0.06, 0.5, 0.88].flatMap((p) =>
      block(
        [x[0] + size(x) * p, x[0] + size(x) * p + 0.16],
        [under - 0.16, under],
        z,
        mix(color, 0, 0.2),
      ),
    ),
    ...(size(y) > 0.8
      ? [
          ...block([x[0], x[1]], [y[0] + size(y) * 0.45, under], [z[1] - 0.14, z[1]], color),
          ...block([mid(x), mid(x) + 0.25], [y[0], under], [z[1] - 0.12, z[1]], mix(color, 0, 0.1)),
        ]
      : []),
  ];
};
/** A wall of upright boards around a window, that lies flat: its foot at +z. */
export const fallenWindowWall = ({ x, y, z }, color = BOARD) => {
  const pick = chance(3);
  const h = [mid(y), mid(y) + 0.08];
  return [
    ...steps(x[0], x[1], 0.4).flatMap(([a, b], i, all) => {
      const isWindow = Math.abs(i - all.length / 2 + 0.5) < 1.6;
      const span = [a + 0.02, b - 0.05];
      const c = mix(color, 0, pick() * 0.15);
      return isWindow
        ? [
            ...block(span, h, [z[0] + pick() * 0.2, z[0] + size(z) * 0.4], c),
            ...block(span, h, [z[0] + size(z) * 0.65, z[1]], c),
          ]
        : block(span, h, [z[0] + size(z) * (0.05 + pick() * 0.12), z[1]], c);
    }),
    ...[0.18, 0.82].flatMap((p) =>
      block(x, [y[0], h[0]], [z[0] + size(z) * p, z[0] + size(z) * p + 0.18], mix(color, 0, 0.2)),
    ),
    ...block([x[0] + 0.2, x[1]], [y[0], y[1]], [z[1] - 0.5, z[1]], color),
  ];
};
/** The front of a shed that lies flat: a doorway between two panels, and rafters that meet at -z. */
export const fallenShedFront = ({ x, y, z }, color = BOARD) => {
  const h = [y[0] + 0.3, y[0] + 0.5];
  const eaves = z[0] + size(z) * 0.4;
  const c = mix(color, 0, 0.15);
  return [
    ...[
      [x[0] + 0.3, x[0] + 2.1],
      [x[1] - 2.1, x[1] - 0.3],
    ].flatMap((span) =>
      steps(span[0], span[1], 0.36).flatMap(([a, b], i) =>
        block([a, b - 0.05], h, [eaves + (i % 2) * 0.1, z[1]], mix(color, 0, (i % 3) * 0.06)),
      ),
    ),
    ...block([x[0] + 0.3, x[1] - 0.3], [h[0], h[1] + 0.05], [eaves - 0.2, eaves], c),
    ...x.flatMap((side) =>
      beam([side, mid(h), eaves + 0.1], [mid(x), mid(h), z[0] + 0.1], 0.2, color),
    ),
    ...[-1.9, -0.7, 0.7, 1.9].flatMap((a) =>
      block(
        [mid(x) + a - 0.07, mid(x) + a + 0.07],
        h,
        [z[0] + Math.abs(a) * 0.75 + 0.3, eaves - 0.2],
        c,
      ),
    ),
    ...[x[0] + 0.3, mid(x) - 1.7, mid(x) + 1.7, x[1] - 0.45].flatMap((a) =>
      block([a, a + 0.16], [y[0], y[1] - 0.2], [eaves - 0.1, eaves + 0.06], c),
    ),
  ];
};
/** A seat of a toilet, open at -x. */
export const toiletSeat = ({ x, y, z }) => {
  const c = 0x85705a;
  const w = size(z) * 0.22;
  return [
    ...block([x[0], x[1] - 0.2], y, [z[0], z[0] + w], c),
    ...block([x[0], x[1] - 0.2], y, [z[1] - w, z[1]], c),
    ...block([x[1] - 0.26, x[1] - 0.1], y, [z[0] + 0.03, z[1] - 0.03], c),
    ...[-0.08, 0.08].flatMap((a) =>
      block([x[1] - 0.1, x[1]], y, [mid(z) + a - 0.03, mid(z) + a + 0.03], 0x8c867c),
    ),
  ];
};
/** Two upright posts with three rungs between them, wide in z. */
export const rungFrame = ({ x, y, z }, color = 0x6b5049) => [
  ...z.flatMap((at, i) => block(x, y, i ? [at - 0.12, at] : [at, at + 0.12], color)),
  ...[0.14, 0.5, 0.86].flatMap((p) =>
    block(
      [mid(x) - 0.03, mid(x) + 0.03],
      [y[0] + size(y) * p - 0.04, y[0] + size(y) * p + 0.04],
      z,
      mix(color, 0, 0.25),
    ),
  ),
];
/** A small old tractor without its tyres, nose at +x. */
export const strippedTractor = () => {
  const ochre = 0x5f4623;
  const dark = 0x211e1b;
  return [
    ...block([-1.2, 1.9], [0.5, 0.8], [-0.4, 0.4], dark),
    ...block([-1.2, 0.1], [0.75, 0.9], [-0.8, 0.8], ochre),
    ...block([0.4, 2.2], [0.8, 1.6], [-0.5, 0.5], ochre),
    ...block([2.2, 2.27], [0.85, 1.5], [-0.4, 0.4], dark),
    ...block([-1.2, -0.6], [0.95, 1.4], [-0.28, 0.28], 0x2c2d30),
    ...tube([0.1, 1.75, 0], [0.14, 1.8, 0], 0.24, 0.24, 8, dark),
    ...beam([0.4, 1.45, 0], [0.12, 1.76, 0], 0.06, dark),
    ...[-1, 1].flatMap((s) => [
      ...wall(
        'z',
        [s * 1.1 - 0.27, s * 1.1 + 0.27],
        [
          [-1.6, 0.9],
          [0, 0.9],
          [-0.3, 1.45],
          [-1.2, 1.6],
          [-1.6, 1.4],
        ],
        ochre,
      ),
      ...tube([-0.8, 0.45, s * 0.8], [-0.8, 0.45, s * 1.6], 0.26, 0.18, 8, dark, { face: ochre }),
      ...tube([1.6, 0.25, s * 0.5], [1.6, 0.25, s * 0.75], 0.25, 0.25, 8, dark, { face: ochre }),
      ...tube([2.2, 1.35, s * 0.62], [2.32, 1.35, s * 0.62], 0.13, 0.13, 6, 0x77797b),
    ]),
    ...beam([-0.8, 0.45, -1], [-0.8, 0.45, 1], 0.2, dark),
    ...beam([1.6, 0.25, -0.6], [1.6, 0.25, 0.6], 0.14, dark),
  ];
};
/** Boards one over another between two posts. */
export const boardedPosts = ({ x, y, z }, color = 0x5a4d50) => [
  ...x.flatMap((at, i) => block(i ? [at - 0.18, at] : [at, at + 0.18], y, z, color)),
  ...steps(y[0] + 0.1, y[1] - 0.02, size(y) / 6).flatMap(([a, b], i) =>
    beam(
      [x[0] + 0.1, mid([a, b]) + (i % 3 === 1 ? 0.05 : 0), mid(z)],
      [x[1] - 0.1, mid([a, b]) - (i % 3 === 1 ? 0.05 : 0), mid(z)],
      0.05,
      mix(color, 0, (i % 3) * 0.07),
      0.28,
    ),
  ),
];
/** What is left of the frame of a stone cabin: sills and a few posts. */
export const cabinPosts = ({ x, y, z }) => {
  const c = 0x655c52;
  const t = 0.24;
  const post = (a, b, h) => block([a, a + t], [y[0], y[0] + h], [b, b + t], c);
  return [
    ...block([x[0], x[0] + size(x) * 0.63], [y[0], y[0] + 0.15], [z[0], z[0] + t], c),
    ...block([x[0] + size(x) * 0.71, x[1]], [y[0], y[0] + 0.15], [z[0], z[0] + t], c),
    ...block([x[0], x[0] + 2.5], [y[0], y[0] + 0.15], [z[1] - t, z[1]], c),
    ...block([x[0], x[0] + t], [y[0], y[0] + 0.15], z, c),
    ...block([x[1] - t, x[1]], [y[0], y[0] + 0.15], z, c),
    ...post(x[0], z[0], 4.1),
    ...post(x[0] + 2.6, z[0], 3.7),
    ...post(x[0], mid(z), 4.18),
    ...post(x[0], z[1] - t, 2.4),
    ...post(x[1] - t, z[0], 2.5),
    ...post(x[1] - t, z[1] - t, 2.4),
    ...block([x[0], x[0] + 2.8], [y[0] + 3.5, y[0] + 3.66], [z[0], z[0] + t], c),
    ...block([x[0], x[0] + t], [y[0] + 3.6, y[0] + 3.76], [z[0], mid(z)], c),
    ...beam([x[0] + 0.1, y[0] + 3.1, z[0] + 0.1], [x[0] + 0.6, y[0] + 3.6, z[0] + 0.1], 0.14, c),
  ];
};
/** The broken stone walls of the same cabin, lower towards the gap in the front and the back. */
export const cabinStones = ({ x, y, z }) => {
  const c = 0x67635f;
  const t = 0.3;
  const stairs = (from, way, count, high, at) =>
    Array.from({ length: count }, (_, i) =>
      block(
        [from + way * i * 0.5, from + way * (i + 1) * 0.5].sort((a, b) => a - b),
        [y[0], y[0] + high * (1 - i / count)],
        [at, at + t],
        mix(c, 0, (i % 3) * 0.06),
      ),
    ).flat();
  return [
    ...stairs(x[0], 1, 9, 1.7, z[0]),
    ...stairs(x[1], -1, 4, 1.6, z[0]),
    ...stairs(x[0], 1, 4, 1.7, z[1] - t),
    ...[x[0], x[1] - t].flatMap((a) => [
      ...block([a, a + t], [y[0], y[0] + 1.35], z, c),
      ...block([a, a + t], [y[0] + 1.35, y[0] + 1.65], [z[0] + 0.4, mid(z) - 0.5], mix(c, 0, 0.08)),
      ...block([a, a + t], [y[0] + 1.35, y[0] + 1.6], [mid(z) + 0.4, z[1] - 0.8], mix(c, 0, 0.05)),
    ]),
    ...block([x[0], x[0] + t], [y[0] + 1.6, y[1]], [z[0], z[0] + 0.35], c),
  ];
};
/** A shelf on three brackets, the wall at its +z side. */
export const wallShelf = ({ x, y, z }, color = 0x8b9a88) => [
  ...block(x, [y[1] - 0.05, y[1]], z, color),
  ...[x[0] + 0.05, mid(x), x[1] - 0.05].flatMap((a) =>
    beam([a, y[1] - 0.05, mid(z) + 0.05], [a, y[0] + 0.03, z[0] + 0.05], 0.05, mix(color, 0, 0.25)),
  ),
];
/** A flat round patch of water. */
export const pool = ({ x, y, z }, color) =>
  tube([mid(x), y[0], mid(z)], [mid(x), y[0] + 0.02, mid(z)], size(x) / 2, size(x) / 2, 10, color, {
    ends: true,
  });
