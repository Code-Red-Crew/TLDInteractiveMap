import {
  beam,
  between,
  block,
  chance,
  COLORS,
  door,
  fitted,
  lattice,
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
import { rock } from './rocks.mjs';
import { front, left, rear, right } from './houses.mjs';

// The large plane on Timberwolf Mountain, a broken cabin, a waterfall and the dam of Winding River, drawn by hand.

const SNOW = COLORS.snowBlue;
const SKIN = 0x8f8f90;
const RED = 0x9c3a38;
const TYRE = 0x343536;

/** A thin flat shape: an outline of [x, z] with a height for each corner. */
const slab = (outline, heightAt, thick, color, lid = color) => {
  const at = (up) => outline.map(([x, z]) => [x, heightAt(x, z) + up, z]);
  return between(at(0), at(thick), { sides: color, lid });
};
/** A sheet of metal that is bent along lines across x: [x, y, from z, to z]. */
const bent = (folds, color, thick = 0.09) =>
  folds.slice(1).flatMap(([x, y, a, b], i) => {
    const [px, py, pa, pb] = folds[i];
    const at = (up) => [
      [px, py + up, pa],
      [px, py + up, pb],
      [x, y + up, b],
      [x, y + up, a],
    ];
    return between(at(0), at(thick), { sides: color, lid: mix(color, i % 2 ? 0 : 0xffffff, 0.05) });
  });

/** The tail of the plane: its body along z, torn open at -z, with the fin and the two tailplanes at +z. */
export function planeTail() {
  const body = [
    [-23, 8.3, 7.4],
    [2, 8.6, 7.4],
    [13, 9.6, 6.4],
    [24, 11.7, 4.2],
    [33.5, 13.6, 1.4],
  ].map(([z, y, r]) => ring(10, 0, r, 0.5).map(([x, , w]) => [x, y + w, z]));
  const next = chance(12);
  const fin = [
    [3.5, 15.4],
    [17, 26],
    [26, 41],
    [32, 41],
    [27, 15],
  ];
  return [
    ...body.slice(1).flatMap((r, i) =>
      between(body[i], r, {
        sides: mix(SKIN, i % 2 ? 0 : 0xffffff, 0.05),
        lid: i === 3 ? 0x3b3c3e : null,
        bottom: null,
      }),
    ),
    // Torn sheets around the open end, and the dark inside behind them.
    ...body[0].flatMap((p, i) => {
      const q = body[0][(i + 1) % 10];
      const deep = 3 + next() * 7;
      return between(
        [p, q, [q[0], q[1], q[2] - 0.05], [p[0], p[1], p[2] - 0.05]].map(([x, y, z]) => [x, y, z]),
        [p, q, q, p].map(([x, y], n) => [
          x * (n > 1 ? 0.97 : 1),
          y,
          -23 - deep * (n % 3 ? 0.55 : 1),
        ]),
        { sides: mix(SKIN, 0, 0.12) },
      );
    }),
    ...tube([0, 8.3, -22.4], [0, 8.3, -22], 7.1, 7.1, 10, 0x26292b),
    ...block([-6.7, 6.7], [6.6, 6.9], [-27, -22.3], 0x55585a),
    ...wall(
      'x',
      [-0.42, 0.42],
      fin.map(([z, y]) => [z, y]),
      SKIN,
    ),
    ...wall(
      'x',
      [-0.47, 0.47],
      [
        [26.5, 41.05],
        [32.1, 41.05],
        [27.3, 17],
        [24.4, 17],
      ],
      RED,
    ),
    ...wall(
      'x',
      [-0.47, 0.47],
      [
        [12, 20.5],
        [16.5, 24.6],
        [23, 24.6],
        [23.4, 20.5],
      ],
      RED,
    ),
    ...[-1, 1].flatMap((s) => [
      ...slab(
        [
          [s * 4, 12.5],
          [s * 4, 27],
          [s * 33, 31],
          [s * 33, 26.5],
        ],
        (x) => 12 + (Math.abs(x) - 4) * 0.09,
        0.5,
        SKIN,
      ),
      ...slab(
        [
          [s * 6, 27.2],
          [s * 6, 28.6],
          [s * 19, 30],
          [s * 19, 28.8],
        ],
        (x) => 12 + (Math.abs(x) - 4) * 0.09,
        0.3,
        mix(SKIN, 0, 0.15),
      ),
      ...block(
        [s * 7.05, s * 7.35].sort((a, b) => a - b),
        [8, 10.3],
        [-6, 13],
        RED,
      ),
      ...[-15, -10, -5, 0].flatMap((z) =>
        block(
          [s * 7.1, s * 7.42].sort((a, b) => a - b),
          [10.6, 11.8],
          [z, z + 1],
          0x35424a,
        ),
      ),
    ]),
  ];
}
/** The three pieces of its wings. */
export function planeWing(kind) {
  const flap = (x, z, y, wide, deep) =>
    block([x, x + wide], [y - 1.4, y], [z, z + deep], mix(SKIN, 0, 0.18));
  if (kind === 'A') {
    const y = (x) => (x < 4 ? -4.6 + (x + 27) * 0.12 : -0.9 + (x - 4) * 0.42);
    return [
      ...slab(
        [
          [-27.4, -18],
          [-27.4, 10.6],
          [3.4, 11.4],
          [2, 0],
        ],
        y,
        1.1,
        SKIN,
      ),
      ...slab(
        [
          [4.5, 1.5],
          [4, 11.6],
          [26, 18.4],
          [28, 15],
          [18, 7],
        ],
        y,
        0.7,
        mix(SKIN, 0xffffff, 0.05),
      ),
      ...[
        [-16, 1.4],
        [-10, 1.2],
        [-6.5, 2.4],
        [5, 1.4],
        [9, 1.6],
        [16, 2],
      ].flatMap(([x, w]) => flap(x, x < 4 ? 10.8 : 11.5 + (x - 4) * 0.28, y(x) + 0.4, w, 3.6)),
    ];
  }
  if (kind === 'C') {
    const y = (x) => -3.8 + (26 - x) * 0.085;
    return [
      ...slab(
        [
          [10, -9.5],
          [26, -16],
          [24.5, 1],
          [2, 7],
          [-23, 13.5],
          [-23, 7.6],
        ],
        y,
        0.8,
        SKIN,
      ),
      ...wall(
        'x',
        [-24, -23.5],
        [
          [7.4, 0.2],
          [13.6, 0.2],
          [16, 6.2],
          [14, 6.2],
        ],
        RED,
      ),
      ...[
        [-6, 9],
        [3, 6.6],
        [8.5, 5.4],
      ].flatMap(([x, z]) => flap(x, z, y(x) + 0.3, 1.6, 4)),
      ...block([9.6, 10.4], [-5.8, -3], [0, 9], 0x6e7072),
    ];
  }
  return [
    ...slab(
      [
        [-5.6, -6.2],
        [-5.6, 1],
        [-4.6, 3.2],
        [3, 4.4],
        [3, -2],
      ],
      (x) => -3.1 + (x + 5.6) * 0.09,
      0.5,
      SKIN,
    ),
    ...between(
      [
        [3, -2.35, -2],
        [3, -2.35, 4.4],
        [3.9, -1.9, 4.2],
        [3.9, -1.9, -1.2],
      ],
      [
        [5.8, 3.4, 3.4],
        [5.8, 3.4, 6],
        [6, 3.5, 6],
        [6, 3.5, 3.4],
      ],
      { sides: RED },
    ),
  ];
}
/** One of its engines on the ground, looking to -x, with the pylon that held it. */
export function planeEngine() {
  const at = (x) => [x, 6, 0];
  return [
    ...tube(at(-9.9), at(-8.6), 4.5, 5, 10, RED, { ends: false }),
    ...tube(at(-8.6), at(-1), 5, 5, 10, SKIN, { ends: false }),
    ...tube(at(-1), at(5.1), 5, 4.3, 10, mix(SKIN, 0, 0.06), { face: 0x3c3e40 }),
    ...tube(at(5.1), at(6.1), 3.2, 3.1, 10, 0x55585a),
    ...tube(at(6.1), at(9.2), 2.9, 1.9, 10, RED, { face: 0x1f2224 }),
    ...tube(at(-9.7), at(-9.4), 4.1, 4.1, 10, 0x25282a),
    ...Array.from({ length: 6 }, (_, i) => {
      const a = (i / 6) * Math.PI * 2;
      return beam(
        [-9.8, 6, 0],
        [-9.75, 6 + Math.cos(a) * 3.9, Math.sin(a) * 3.9],
        0.7,
        0x4b4e50,
        0.08,
      );
    }).flat(),
    ...tube(at(-10.4), at(-9.7), 0.25, 0.9, 8, 0x9a9b9c),
    ...block([-8, 3.2], [2.5, 3.6], [3.6, 4.6], RED),
    ...beam([-8.6, 1.8, 6], [3.8, 1.8, 6], 1.1, mix(SKIN, 0, 0.12), 3),
  ];
}
const wheelAt = ([x, y, z], r, wide) => [
  ...tube([x - wide / 2, y, z], [x + wide / 2, y, z], r, r, 9, TYRE),
  ...tube([x - wide / 2 - 0.05, y, z], [x + wide / 2 + 0.05, y, z], r * 0.5, r * 0.5, 9, 0x77797b),
];
/** Its landing gear: two wheels that lie wheels up, or four that stand. */
export const frontGear = () => [
  ...[-0.95, 0.95].flatMap((x) => wheelAt([x, -1.8, 0], 1.72, 0.8)),
  ...tube([-1, -1.8, 0], [1, -1.8, 0], 0.32, 0.32, 6, 0x4d5052),
  ...tube([0, -1.8, 0], [0, -5.4, 0], 0.28, 0.24, 6, 0x6a6d6f),
  ...tube([0, -3.2, 0], [0, -4.7, 0], 0.33, 0.33, 6, RED),
  ...tube([0, -5.4, 0], [0.1, -7.7, -0.1], 0.34, 0.08, 5, 0x55585a),
  ...beam([0.15, -2.6, -0.4], [0.15, -4.4, -1.7], 0.14, 0x77797b),
  ...beam([0.15, -4.4, -1.7], [0.15, -5.4, -0.2], 0.14, 0x77797b),
];
export const rearGear = () => [
  ...[
    [-1.6, 1.75, 2.1],
    [1.6, 1.75, 2.1],
    [-1.6, 1.75, -2.1],
  ].flatMap((p) => wheelAt(p, 1.78, 1)),
  ...moved(swung(wheelAt([0, 0, 0], 1.78, 1), -0.35), [1.7, 1.75, -2]),
  ...beam([0, 1.75, -2.2], [0, 1.75, 2.2], 0.5, 0x4d5052),
  ...[-2.1, 2.1].flatMap((z) => tube([-1.2, 1.75, z], [1.2, 1.75, z], 0.28, 0.28, 6, 0x4d5052)),
  ...tube([0, 1.75, 0], [0.05, 5, 0.2], 0.3, 0.27, 6, 0x6a6d6f),
  ...tube([0, 3.2, 0.1], [0.05, 4.6, 0.2], 0.37, 0.37, 6, RED),
  ...tube([0.05, 5, 0.2], [0.35, 7, 0.4], 0.32, 0.06, 5, 0x55585a),
  ...beam([0, 4.9, 0], [0, 3.4, 1.9], 0.14, 0x77797b),
];
/** Torn sheets of its skin. */
export const planeSheet = (kind) =>
  ({
    A: () =>
      bent(
        [
          [-2.85, 0.6, -1.8, 1.7],
          [-2.2, -0.45, -1.9, 1.9],
          [0.1, -0.35, -1.7, 1.9],
          [2.85, 0.1, -1.95, 1.9],
        ],
        SKIN,
      ),
    B: () =>
      [
        [
          [-4.5, 1.2],
          [-4, -1.9],
          [-3.2, -2.65],
          [-3.2, 1.2],
        ],
        [
          [-3.2, 1.2],
          [-3.2, -2.65],
          [0, -2.6],
          [0, 2.7],
        ],
        [
          [0, 2.7],
          [0, -2.6],
          [3, -2.65],
          [3, 1.1],
        ],
        [
          [3, 1.1],
          [3, -2.65],
          [4.5, -2.7],
        ],
      ].flatMap((outline, i) =>
        wall(
          'z',
          [
            0.1 + (i === 0 ? -0.35 : i === 3 ? -0.25 : 0),
            0.2 + (i === 0 ? -0.35 : i === 3 ? -0.25 : 0),
          ],
          outline,
          mix(SKIN, i % 2 ? 0 : 0xffffff, 0.05),
        ),
      ),
    C: () => [
      ...plate([-4.8, 4.6], [-0.6, 2.4], [0.55, -0.1], 0.09, SKIN),
      ...plate([-4.8, 3.2], [-0.6, 2.4], [-0.35, 2.9], 0.09, mix(SKIN, 0, 0.12)),
    ],
    D: () =>
      bent(
        [
          [-6.3, 0.5, 1.4, 3.6],
          [-4.8, -0.3, 0.6, 3.9],
          [-1.5, -0.1, -0.9, 2.9],
          [2.9, 0.4, -3.8, 1.2],
          [6.2, -0.4, -0.6, 0.1],
        ],
        SKIN,
      ),
    F: () => {
      const line = [
        [-0.75, 1.45, 0.24],
        [-0.66, 0.65, 0.22],
        [-0.05, -0.3, 0],
        [0.25, -1.2, -0.05],
        [0.75, -1.45, -0.25],
      ];
      return line.slice(1).flatMap((p, i) => beam(line[i], p, 0.09, 0x3b3a39, 0.13));
    },
  })[kind]();
/** A cargo container with one corner cut off, open at +x. */
export function cargoBox() {
  const teal = 0x24484c;
  const outline = [
    [-2, -1.4],
    [-0.02, -1.4],
    [-0.02, 0.95],
    [-0.45, 1.4],
    [-2, 1.4],
  ].map(([x, z]) => [x, z]);
  const side = ([a, b], [c, d]) =>
    between(
      [
        [a, -0.8, b],
        [c, -0.8, d],
        [c * 0.97 - 0.03, -0.8, d * 0.95],
        [a * 0.97 - 0.03, -0.8, b * 0.95],
      ],
      [
        [a, 0.8, b],
        [c, 0.8, d],
        [c * 0.97 - 0.03, 0.8, d * 0.95],
        [a * 0.97 - 0.03, 0.8, b * 0.95],
      ],
      { sides: teal },
    );
  return [
    ...slab(outline, () => -0.8, 0.06, 0x1d3a3e),
    ...slab(outline, () => 0.74, 0.06, 0x2b5458),
    ...[
      [0, 1],
      [2, 3],
      [3, 4],
      [4, 0],
    ].flatMap(([a, b]) => side(outline[a], outline[b])),
    ...[-0.77, 0.77].flatMap((y) => beam([-0.05, y, -1.4], [-0.05, y, 0.95], 0.08, 0x3d5a5c)),
  ];
}

/** A cabin that is falling in: board walls on posts, a porch at +z, bare rafters, and snow on what is left of the roof. */
export function fallenCabin() {
  const wood = 0x55402f;
  const pale = 0x6f6152;
  const x = [-4.6, 3.9];
  const z = [-4.4, 0.95];
  const zm = -1.7;
  const [floor, eaves, ridge] = [0.9, 4.6, 7.9];
  const next = chance(17);
  const slope = (ridge - eaves) / (z[1] - zm);
  const boards = (make, span, gap) =>
    steps(floor, eaves, 0.42).flatMap(([a, b]) => {
      const tone = mix(wood, next() < 0.5 ? 0 : 0x8a7560, next() * 0.2);
      const cut =
        gap && a > 1.6
          ? [
              [span[0], gap[0] + next() * 0.7],
              [gap[1] - next() * 0.7, span[1]],
            ]
          : [span];
      return cut.flatMap((s) => make(s, [a + 0.02, b - 0.02], tone));
    });
  const rafter = (u, s, down) =>
    beam(
      [u, ridge, zm],
      [u + (next() - 0.5) * 0.4, ridge - slope * down, zm + s * down],
      0.17,
      mix(pale, 0, next() * 0.25),
      0.2,
    );
  return [
    ...block([x[0] - 0.1, x[1] + 0.1], [floor - 0.3, floor], [z[0] - 0.1, 3], 0x5b4a3c),
    ...x.flatMap((u) =>
      [z[0], z[1], 2.8].flatMap((w) =>
        block([u - 0.14, u + 0.14], [0, w > 2 ? 4.3 : eaves], [w - 0.14, w + 0.14], pale),
      ),
    ),
    ...boards((s, y, c) => block(s, y, [z[1] - 0.07, z[1] + 0.07], c), x),
    ...boards((s, y, c) => block(s, y, [z[0] - 0.07, z[0] + 0.07], c), x, [-1.6, 1.6]),
    ...x.flatMap((u) => boards((s, y, c) => block([u - 0.07, u + 0.07], y, s, c), z)),
    ...x.flatMap((u) => [
      ...beam([u, eaves, z[0]], [u, ridge, zm], 0.2, pale),
      ...beam([u, eaves, z[1]], [u, ridge, zm], 0.2, pale),
      ...wall(
        'x',
        [u - 0.05, u + 0.05],
        [
          [z[0] + 0.1, eaves],
          [z[1] - 0.1, eaves],
          [zm + 0.5, ridge - 0.9],
          [zm - 0.5, ridge - 0.9],
        ],
        mix(wood, 0, 0.1),
      ),
    ]),
    ...door(front(z[1] + 0.05), -0.6, floor, { frame: pale, leaf: 0x3d3128, wide: 1.1, high: 2.1 }),
    ...[-3.2, 2.2].flatMap((u) => pane(front(z[1] + 0.05), u, 2.9, [1.1, 1.1], { frame: pale })),
    ...[left(x[0] - 0.05), right(x[1] + 0.05)].flatMap((face) =>
      [-3, -0.6].flatMap((w) => pane(face, w, 3, [1.2, 1.2], { frame: 0x9a9184 })),
    ),
    ...pane(rear(z[0] - 0.05), 2.6, 2.9, [1.1, 1.1], { frame: pale }),
    ...beam([-5.8, ridge, zm], [4.9, ridge - 0.25, zm], 0.24, pale),
    ...steps(-5.6, 4.9, 0.82).flatMap(([u], i) => [
      ...rafter(u, 1, i % 4 === 2 ? 2.4 : 3.3),
      ...rafter(u + 0.2, -1, i % 5 === 1 ? 2 : 3.3),
    ]),
    ...[1.2, 2.3].flatMap((d) =>
      [1, -1].flatMap((s) =>
        beam(
          [-5.6, ridge - slope * d + 0.12, zm + s * d],
          [4.8, ridge - slope * d + 0.05, zm + s * d],
          0.11,
          pale,
        ),
      ),
    ),
    // What is left of the roof, and of the snow on it.
    ...plate([-6, -1.4], [zm, ridge + 0.1], [2.1, ridge + 0.1 - slope * 3.8], 0.12, 0x5f5145),
    ...plate([-6, -1.6], [zm + 0.1, ridge + 0.22], [2.2, ridge + 0.22 - slope * 3.8], 0.3, SNOW),
    ...plate([-1.4, 3.4], [0.6, 5.15], [3.1, 4.4], 0.12, 0x5f5145),
    ...plate([-1.3, 3.5], [0.4, 5.35], [3.2, 4.5], 0.3, SNOW),
    ...plate(
      [2.2, 5],
      [zm - 1.6, ridge - slope * 1.6 + 0.15],
      [z[0] - 0.6, eaves - 0.6],
      0.28,
      SNOW,
    ),
    ...plate([-6, -3.6], [zm - 1, ridge - slope + 0.15], [z[0] - 0.6, eaves - 0.6], 0.28, SNOW),
    ...beam([-5.4, 4.35, 2.85], [4.3, 4.35, 2.85], 0.2, pale),
    ...rail([-4.5, floor, 2.85], [-1.6, floor, 2.85], 1, pale),
    ...[
      [-0.5, -0.9],
      [0.4, 0.6],
      [1.4, 2.3],
    ].flatMap(([a, b]) => beam([a, 1.4, z[0] - 0.1], [b, 0.1, -8.2], 0.24, pale, 0.1)),
    ...tube([3, 6.2, -2.9], [3, 8.1, -2.9], 0.13, 0.13, 6, COLORS.dark),
    ...tube([3, 7.9, -2.9], [3, 8.2, -2.9], 0.25, 0.08, 6, COLORS.dark),
  ];
}
/** A frozen waterfall in steps. */
export function waterfall() {
  const line = [
    [-12, 55],
    [-6.5, 53.5],
    [-4.5, 32],
    [0.5, 30],
    [2, 8],
    [6, 4.5],
    [8.5, -55],
  ];
  const blue = [0x1e4a63, 0x173d54, 0x255670, 0x173d54, 0x255670, 0x1b445c];
  const strands = [-10, -6.2, -2.8, 0.6, 3.6, 7.2, 10];
  return swung(
    line.slice(1).flatMap(([d, y], i) =>
      strands.slice(1).flatMap((u, n) => {
        const a = strands[n];
        const out = n % 2 ? 0.7 : 0;
        const [pd, py] = line[i];
        const four = [
          [a, py, pd + out],
          [u, py, pd + out],
          [u, y, d + out],
          [a, y, d + out],
        ];
        const color = mix(blue[i], n % 2 ? 0xffffff : 0, 0.07);
        return [
          { color, p: [four[0], four[3], four[2]] },
          { color, p: [four[0], four[2], four[1]] },
          { color, p: [four[0], four[2], four[3]] },
          { color, p: [four[0], four[1], four[2]] },
        ];
      }),
    ),
    0.464,
  );
}
/** A hollow in dark rock, open at +z, with snow on it. */
export const rockShelter = () => [
  ...rock(
    { x: [-3.9, 4.6], y: [-0.3, 5], z: [-0.6, 2.2] },
    { seed: 3, stone: 0x3c404c, snow: 0.5 },
  ),
  ...rock(
    { x: [-3.9, -2.4], y: [-0.2, 4.9], z: [0.4, 5.2] },
    { seed: 5, stone: 0x353945, snow: 0.4 },
  ),
  ...rock({ x: [3, 4.7], y: [-0.2, 4.9], z: [0.4, 5.2] }, { seed: 6, stone: 0x353945, snow: 0.4 }),
  ...block([-3.6, 4.4], [4.4, 5], [0.2, 4.8], 0x3c404c, { top: { x: [-3.2, 4], z: [0.4, 4.6] } }),
  ...block([-3.4, 4.2], [4.95, 5.5], [0.2, 4.7], SNOW, { top: { x: [-2.7, 3.4], z: [0.8, 4] } }),
];
/** A two-handed saw that lies flat. */
export const longSaw = () => [
  ...block([-0.75, 0.95], [-0.01, 0.01], [-0.26, -0.03], 0x6f6b69, { top: { z: [-0.25, -0.05] } }),
  ...steps(-0.75, 0.95, 0.14).flatMap(([a, b]) =>
    beam([mid([a, b]), 0, -0.04], [mid([a, b]), 0, 0.02], 0.06, 0x6f6b69, 0.02),
  ),
  ...block([-1.08, -0.75], [-0.025, 0.025], [-0.26, -0.03], 0x7c3228),
  ...block([0.8, 0.85], [-0.03, 0.03], [-0.52, -0.2], 0x7c3228),
];
/** The bonnet, a seat and the doors of a pickup, which its body has lost. */
export const truckPieces = () => [
  ...[-0.86, 0.86].flatMap((z) => [
    ...block([0.05, 1.3], [0.02, 0.82], [z - 0.04, z + 0.04], 0x36393b),
    ...wall(
      'z',
      [z - 0.02, z + 0.02],
      [
        [0.12, 0.82],
        [1.25, 0.82],
        [0.95, 1.35],
        [0.2, 1.33],
      ],
      0x5d646a,
    ),
  ]),
  ...beam([1.3, 0.85, 0], [0.98, 1.38, 0], 1.55, 0x5d646a, 0.04),
  ...block([1.45, 2.75], [0.62, 0.78], [-0.82, 0.82], 0x54595c, { top: { x: [1.48, 2.65] } }),
  ...block([1.5, 2.6], [0.78, 0.92], [-0.75, 0.75], SNOW, {
    top: { x: [1.6, 2.45], z: [-0.62, 0.62] },
  }),
];

/** The dam of the river, with two buildings on it and a mast on the right one. */
export function riverDam(room) {
  const wallColor = 0x37474a;
  const pale = 0x43565a;
  const dark = 0x222d30;
  const roof = 0x4a5c5f;
  const windows = (face, from, to, y, n, glass) =>
    Array.from({ length: n }, (_, i) => from + ((i + 0.5) / n) * (to - from)).flatMap((u) =>
      onWall(
        face,
        [u - ((to - from) / n) * 0.36, u + ((to - from) / n) * 0.36],
        [y, y + 3],
        0.4,
        glass,
      ),
    );
  const edge = (a, b) => [
    ...rail(a, b, 3, 0x56686b, { every: 9, thick: 0.35, bars: [1] }),
    ...beam([a[0], a[1] + 0.3, a[2]], [b[0], b[1] + 0.3, b[2]], 1.4, SNOW, 0.6),
  ];
  const model = [
    ...block([-112, -52], [0, 68], [-4, 34], wallColor, { lid: roof }),
    ...block([-52, -38], [0, 68], [-14, 12], pale, { lid: roof }),
    ...block([46, 86], [0, 68], [-14, 34], wallColor, { lid: roof }),
    ...block([-40, 47], [0, 60], [-14, 8], wallColor, { lid: dark }),
    // The gates between piers, and the long hall behind them.
    ...Array.from({ length: 8 }, (_, i) => -38.5 + i * 12).flatMap((u) => [
      ...block([u - 1.3, u + 1.3], [0, 68], [-14, 11], pale, { lid: roof }),
      ...block([u - 0.9, u + 0.9], [68, 92], [-12.4, -10.6], pale),
    ]),
    ...Array.from({ length: 7 }, (_, i) => -36.5 + i * 12).flatMap((u) =>
      block([u, u + 8], [6, 60], [8, 8.5], mix(wallColor, 0, 0.18)),
    ),
    ...block([-42, 47], [40, 93], [-25, -12], wallColor, { lid: roof }),
    ...block([-43, 48], [92, 93.6], [-26, -11], pale, { lid: SNOW }),
    // The left building.
    ...block([-80, -42], [55, 103], [-36, -9], wallColor, { lid: roof }),
    ...block([-81, -41], [103, 105], [-37, -8], pale, { lid: roof }),
    ...block([-66, -50], [105, 109], [-30, -18], pale, { lid: SNOW }),
    ...windows(front(-9), -78, -44, 79, 8, 0x8b8a56),
    ...windows(front(-9), -78, -44, 88, 8, 0x54707f),
    ...windows(front(-9), -78, -44, 96, 8, 0x54707f),
    ...windows(left(-80), -34, -12, 88, 5, 0x54707f),
    // The right one, with its mast.
    ...block([47, 84], [55, 98], [-41, -13], wallColor, { lid: roof }),
    ...block([46, 85], [98, 100], [-42, -12], pale, { lid: roof }),
    ...windows(front(-13), 50, 82, 78, 8, 0x8b8a56),
    ...windows(front(-13), 50, 82, 86, 8, 0x54707f),
    ...windows(right(84), -38, -16, 86, 5, 0x54707f),
    ...[
      [56, -30],
      [64, -30],
      [64, -22],
      [56, -22],
    ].flatMap(([a, b], i, all) => {
      const [c, d] = all[(i + 1) % 4];
      const top = ([u, w]) => [60 + (u - 60) * 0.45, 114, -26 + (w + 26) * 0.45];
      return [
        ...beam([a, 100, b], top([a, b]), 0.7, 0x4a5a5c),
        ...lattice([[a, 100, b], top([a, b])], [[c, 100, d], top([c, d])], 3, 0.4, 0x4a5a5c),
      ];
    }),
    ...[106, 111].flatMap((y) => beam([53, y, -26], [67, y, -26], 0.6, 0x4a5a5c)),
    ...edge([-112, 68, 33.5], [-52, 68, 33.5]),
    ...edge([46, 68, 33.5], [86, 68, 33.5]),
    ...edge([-111.5, 68, -4], [-111.5, 68, 33.5]),
    ...edge([85.5, 68, -14], [85.5, 68, 33.5]),
    ...[
      [-100, 8],
      [-84, 22],
      [62, 24],
    ].flatMap(([u, w], i) =>
      block([u - 5, u + 5], [68, 69.4], [w - 1.2 - i, w + 1.2 + i], 0x7d5240),
    ),
    ...block([-93, -86], [68, 73], [16, 22], pale, { lid: SNOW }),
    ...door(front(-9), -75, 68, { frame: 0x59696b, leaf: 0x7d5240, wide: 3, high: 6 }),
    // The long stairs down its left side.
    ...beam([87, 2, -8], [87, 68, 6], 2.4, 0x5b6a6c, 0.8),
  ];
  return fitted(swung(model, 0.07), room);
}
/** Two housings of pumps beside each other, with a lamp on one. */
export function pumpHouses(room) {
  const c = 0x5f656f;
  const one = (from) => [
    ...block([from, from + 5.3], [0, 0.7], [0, 9.7], mix(c, 0, 0.25)),
    ...between(
      [
        [from + 0.1, 0.7],
        [from + 5.2, 0.7],
        [from + 5.2, 5.9],
        [from + 4.1, 7.2],
        [from + 1.1, 7.2],
        [from + 0.1, 5.9],
      ].map(([x, y]) => [x, y, 0.1]),
      [
        [from + 0.1, 0.7],
        [from + 5.2, 0.7],
        [from + 5.2, 5.9],
        [from + 4.1, 7.2],
        [from + 1.1, 7.2],
        [from + 0.1, 5.9],
      ].map(([x, y]) => [x, y, 9.6]),
      { sides: c },
    ),
    ...[2.4, 4.8, 7.2].flatMap((z) =>
      block([from + 0.02, from + 5.28], [0.7, 5.9], [z - 0.1, z + 0.1], mix(c, 0, 0.12)),
    ),
  ];
  return fitted(
    [
      ...one(0),
      ...one(12.9),
      ...tube([16.6, 7.2, 0.7], [16.6, 9.4, 0.7], 0.06, 0.06, 5, COLORS.dark),
      ...block([16.4, 16.8], [9.4, 9.9], [0.5, 0.9], 0x8a4038),
    ],
    room,
  );
}
void size;
