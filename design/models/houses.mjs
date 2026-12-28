import {
  along,
  beam,
  block,
  chance,
  COLORS,
  door,
  facing,
  mid,
  mix,
  onWall,
  pane,
  plate,
  rail,
  side,
  stairs,
  steps,
  tube,
  wall,
} from './kit.mjs';
import { drift } from './rocks.mjs';

export const front = (at) => ({ axis: 'z', at, way: 1 });
export const rear = (at) => ({ axis: 'z', at, way: -1 });
export const right = (at) => ({ axis: 'x', at, way: 1 });
export const left = (at) => ({ axis: 'x', at, way: -1 });

/** Four walls with gables under a ridge along x. */
export function shell([x0, x1], [z0, z1], [y0, eaves, ridge], color, gable = color) {
  const thick = 0.14;
  const zm = (z0 + z1) / 2;
  return [
    ...block([x0, x1], [y0, eaves], [z1 - thick, z1], color),
    ...block([x0, x1], [y0, eaves], [z0, z0 + thick], color),
    ...[
      [x0, x0 + thick],
      [x1 - thick, x1],
    ].flatMap((at) => [
      ...wall(
        'x',
        at,
        [
          [z0, y0],
          [z1, y0],
          [z1, eaves],
          [z0, eaves],
        ],
        mix(color, 0xffffff, 0.05),
      ),
      ...wall(
        'x',
        at,
        [
          [z0, eaves],
          [z1, eaves],
          [zm, ridge],
        ],
        gable,
      ),
    ]),
  ];
}
/** Both sides of a roof with snow over them. `out` is how far they reach past the walls at the front and at the back. */
export function roof(
  x,
  [z0, z1],
  [eaves, ridge],
  { color, snow, over = 0.45, thick = 0.12, deep = 0.17 },
) {
  const zm = (z0 + z1) / 2;
  return [z0, z1].flatMap((z) => {
    const way = Math.sign(z - zm);
    const slope = (ridge - eaves) / Math.abs(z - zm);
    const edge = [z + way * over, eaves - slope * over];
    return [
      ...plate(x, [zm, ridge], edge, thick, color),
      ...(snow === undefined
        ? []
        : plate(
            [x[0] + 0.05, x[1] - 0.05],
            [zm, ridge + thick],
            [edge[0] - way * 0.1, edge[1] + thick + slope * 0.1],
            deep,
            snow,
          )),
    ];
  });
}
export const chimney = (x, y, z, color = COLORS.dark) => [
  ...tube([x, y[0], z], [x, y[1] - 0.12, z], 0.1, 0.1, 6, color),
  ...tube([x, y[1] - 0.16, z], [x, y[1], z], 0.24, 0.08, 6, COLORS.snow),
];

/** A cabin by the lake with its door at +z: a deck, a steep roof under snow, and a porch or a railing where it has one. */
export function lakeCabin(
  room,
  {
    walls = 0x71655c,
    trim = COLORS.woodDark,
    porch = false,
    end = false,
    around = false,
    doorAt = 'front',
    gableWindow = false,
    shutters,
  } = {},
) {
  const [x0, x1] = room.x;
  const [z0, z1] = room.z;
  const ridge = room.y[1] - 0.32;
  const eaves = 2.85;
  const x = [x0 + (around ? 1.45 : 0.55), x1 - (end ? 1.85 : around ? 1.75 : 0.65)];
  const z = [z0 + (around ? 1.75 : 0.65), z1 - (porch ? 2.3 : around ? 1.7 : 0.75)];
  const base = 0.25;
  const zm = mid(z);
  const slope = (ridge - eaves) / (z[1] - zm);
  const eavesX = [x[0] - 0.4, end ? x1 - 0.1 : x[1] + 0.4];
  const posts = [
    ...(porch
      ? [x[0], mid([x[0], x[1]]), x[1], ...(end ? [x1 - 0.35] : [])].map((at) => [at, z1 - 0.3])
      : []),
    ...(end
      ? [
          [x1 - 0.35, z[0] + 0.1],
          [x1 - 0.35, zm],
        ]
      : []),
  ];
  const deck = [x0 + 0.15, x1 - 0.15];
  const deckZ = [z0 + 0.15, z1 - 0.15];
  const at = doorAt === 'front' ? mid(x) : zm;
  const F = front(z[1]);
  const bar = (a, b) => rail(a, b, 0.95, trim, { every: 1.15, thick: 0.09 });
  return [
    ...block(room.x, [0, base], room.z, COLORS.woodDark, { lid: 0x5d5149 }),
    ...block([x[0] - 0.3, x[1] + 0.1], [base, base + 0.09], [z[0] - 0.38, z[0]], COLORS.snow),
    ...block([x[0], mid(x) - 0.8], [base, base + 0.08], [z[1], z[1] + 0.35], COLORS.snow),
    ...shell(x, z, [base, eaves, ridge - 0.05], walls),
    ...x.flatMap((px) =>
      z.flatMap((pz) => block([px - 0.09, px + 0.09], [base, eaves], [pz - 0.09, pz + 0.09], trim)),
    ),
    ...[left(x[0]), right(x[1])].flatMap((face) =>
      onWall(face, z, [eaves - 0.09, eaves + 0.09], 0.06, trim),
    ),
    ...roof(eavesX, z, [eaves, ridge], { color: trim, snow: COLORS.snow, over: 0.45 }),
    ...(porch
      ? [
          ...plate(
            eavesX,
            [z[1] + 0.35, eaves - slope * 0.35 + 0.12],
            [z1 - 0.05, 2.45],
            0.1,
            trim,
          ),
          ...plate(
            [eavesX[0] + 0.05, eavesX[1] - 0.05],
            [z[1] + 0.3, eaves - slope * 0.3 + 0.3],
            [z1, 2.55],
            0.17,
            COLORS.snow,
          ),
        ]
      : []),
    ...posts.flatMap(([px, pz]) =>
      block(
        [px - 0.08, px + 0.08],
        [base, pz > z[1] ? 2.52 : eaves + 0.25],
        [pz - 0.08, pz + 0.08],
        trim,
      ),
    ),
    ...(porch
      ? [
          ...bar([x[0], base, z1 - 0.3], [at - 0.75, base, z1 - 0.3]),
          ...bar([at + 0.75, base, z1 - 0.3], [end ? x1 - 0.35 : x[1], base, z1 - 0.3]),
        ]
      : []),
    ...(end ? bar([x1 - 0.35, base, z1 - 0.3], [x1 - 0.35, base, z[0] + 0.1]) : []),
    ...(around
      ? [
          ...bar([deck[0], base, deckZ[0]], [deck[1], base, deckZ[0]]),
          ...(doorAt === 'front'
            ? [
                ...bar([deck[0], base, deckZ[1]], [at - 0.9, base, deckZ[1]]),
                ...bar([at + 0.9, base, deckZ[1]], [deck[1], base, deckZ[1]]),
                ...bar([deck[1], base, deckZ[0]], [deck[1], base, deckZ[1]]),
              ]
            : [
                ...bar([deck[0], base, deckZ[1]], [deck[1], base, deckZ[1]]),
                ...bar([deck[1], base, deckZ[0]], [deck[1], base, at - 0.9]),
                ...bar([deck[1], base, at + 0.9], [deck[1], base, deckZ[1]]),
              ]),
          ...bar([deck[0], base, deckZ[0]], [deck[0], base, deckZ[1]]),
        ]
      : []),
    ...(doorAt === 'front'
      ? door(F, at, base, { frame: trim, leaf: 0x857a70 })
      : door(right(x[1]), at, base, { frame: trim, leaf: 0x857a70 })),
    ...(doorAt === 'front' ? [x[0] + 0.85, x[1] - 0.85] : [x[0] + 1.1, x[1] - 1.1]).flatMap((u) =>
      pane(F, u, 1.75, [0.8, 0.95], { frame: trim }),
    ),
    ...[x[0] + 1.2, x[1] - 1.2].flatMap((u, i) =>
      i === 0 || shutters === undefined
        ? pane(rear(z[0]), u, 1.75, [0.8, 0.95], {
            frame: trim,
            shutters: i === 0 ? undefined : shutters,
          })
        : onWall(rear(z[0]), [u - 0.35, u + 0.35], [1.25, 2.2], 0.08, shutters),
    ),
    ...(gableWindow
      ? [left(x[0]), right(x[1])].flatMap((face) =>
          pane(face, zm, eaves + 0.75, [0.95, 0.5], { frame: trim, cross: false }),
        )
      : []),
  ];
}
/** What a fire left of such a cabin: charred boards of uneven length around fallen beams. The door is at +z. */
export function burntCabin(
  room,
  { seed = 1, around = false, porch = false, panes = 'right' } = {},
) {
  const next = chance(seed);
  const [x0, x1] = room.x;
  const [z0, z1] = room.z;
  const base = 0.25;
  const tall = room.y[1];
  const char = 0x4a4542;
  const x = [x0 + (around ? 1 : 0.55), x1 - (porch ? 1.6 : around ? 1.1 : 0.6)];
  const z = [z0 + 0.6, z1 - (around || porch ? 1.5 : 0.7)];
  const doorX = around ? mid(x) : x[0] + 1.2;
  const board = (axis, at, u, w) => {
    const high = 1.7 + next() * 1.25;
    const tone = mix(0x3b3835, 0x625c57, next());
    const span = [u, u + w * 0.94];
    const deep = [at - 0.05, at + 0.05];
    return axis === 'z'
      ? block(span, [base, high], deep, tone)
      : block(deep, [base, high], span, tone);
  };
  const row = (axis, at, [from, to], gap) =>
    steps(from, to, 0.42).flatMap(([u, v]) =>
      gap && mid([u, v]) > gap[0] && mid([u, v]) < gap[1] ? [] : board(axis, at, u, v - u),
    );
  const window = (face, u) => pane(face, u, 1.65, [0.8, 0.95], { frame: char });
  const bar = (a, b) => rail(a, b, 0.9, char, { every: 1 });
  const edge = z1 - 0.15;
  const right0 = x1 - 0.2;
  return [
    ...block(room.x, [0, base], room.z, char, { lid: 0x504a46 }),
    ...row('z', z[0], x),
    ...row('z', z[1], x, [doorX - 0.6, doorX + 0.6]),
    ...row('x', x[0], z),
    ...row('x', x[1], z),
    ...x.flatMap((px, a) =>
      z.flatMap((pz, b) =>
        block(
          [px - 0.09, px + 0.09],
          [base, 2.7 + 0.35 * ((a + b * 2 + seed) % 3)],
          [pz - 0.09, pz + 0.09],
          char,
        ),
      ),
    ),
    ...door(front(z[1]), doorX, base, { frame: char, leaf: 0x7a7168 }),
    ...(panes === 'rear'
      ? [
          ...[x[0] + 1.1, x[1] - 1.1].flatMap((u) => window(rear(z[0] - 0.05), u)),
          ...window(front(z[1] + 0.05), x[1] - 1),
        ]
      : [z[0] + 1.1, z[1] - 1].flatMap((u) => window(right(x[1] + 0.05), u))),
    ...drift(
      { x: [x[0] + 0.15, x[1] - 0.15], y: [base, 2.15], z: [z[0] + 0.15, z[1] - 0.15] },
      seed,
    ),
    ...leanTo([x[0] + 0.7, 2.15, z[1] - 0.5], [mid(x), 2.75, z[0] + 0.9], 1.5, 0x5b5651),
    ...beam([x[0] + 0.3, 1.5, z[0] + 0.4], [x[1] - 0.6, tall - 0.2, z[0] + 1.3], 0.16, char),
    ...beam([x[1] - 0.5, 1.9, z[1] - 0.6], [mid(x) + 0.3, tall - 0.45, z[0] + 0.7], 0.16, 0x37332f),
    ...beam([mid(x), 1.8, z[0] + 0.4], [x[1] - 0.4, 3, z[1] - 0.8], 0.14, char),
    ...(around
      ? [
          bar([x0 + 0.15, base, edge], [doorX - 0.9, base, edge]),
          bar([x0 + 0.15, base, edge], [x0 + 0.15, base, z[1] - 1]),
          bar([right0, base, edge], [right0, base, z[0]]),
        ].flat()
      : []),
    ...(porch
      ? [
          ...[
            [right0, edge],
            [right0, mid(z)],
            [mid(x), edge],
          ].flatMap(([px, pz], n) =>
            block([px - 0.08, px + 0.08], [base, 2.4 - 0.4 * n], [pz - 0.08, pz + 0.08], char),
          ),
          ...bar([right0, base, edge], [right0, base, z[0]]),
          ...bar([mid(x), base, edge], [right0, base, edge]),
        ]
      : []),
  ];
}
const leanTo = (a, b, wide, color) => beam(a, b, wide, color, 0.06);

/** An ice fishing hut. Its ridge runs along z and its door is at +z; `isOpen` leaves the door out. */
export function fishingHut(room, { isOpen = false } = {}) {
  const [x0, x1] = room.x;
  const [z0, z1] = room.z;
  const x = [x0 + 0.65, x1 - 0.7];
  const z = [z0 + 0.35, z1 - 0.65];
  const xm = mid(x);
  const green = 0x4a744f;
  const inner = 0x675741;
  const brown = 0x5a4335;
  const eaves = 2.75;
  const ridge = 3.4;
  const F = front(z[1]);
  const gap = [xm - 0.5, xm + 0.5];
  const half = (at, from, to, color) =>
    wall(
      'z',
      at,
      [
        [from, 0.25],
        [to, 0.25],
        [to, eaves + 0.1],
        [from, eaves + 0.1],
      ],
      color,
    );
  return [
    ...block([x[0] - 0.06, x[1] + 0.06], [0, 0.25], [z[0] - 0.06, z[1] + 0.06], brown, {
      lid: 0x746d5f,
    }),
    ...[
      [x[0], x[0] + 0.1],
      [x[1] - 0.1, x[1]],
    ].flatMap((at) => block(at, [0.25, eaves], z, mix(green, 0xffffff, 0.05))),
    ...wall(
      'z',
      [z[0], z[0] + 0.1],
      [
        [x[0], 0.25],
        [x[1], 0.25],
        [x[1], eaves],
        [xm, ridge],
        [x[0], eaves],
      ],
      green,
    ),
    ...half([z[1] - 0.1, z[1]], x[0], gap[0], green),
    ...half([z[1] - 0.1, z[1]], gap[1], x[1], green),
    ...wall(
      'z',
      [z[1] - 0.1, z[1]],
      [
        [gap[0], 2.4],
        [gap[1], 2.4],
        [x[1], eaves],
        [xm, ridge],
        [x[0], eaves],
      ],
      green,
    ),
    ...onWall(F, [gap[0] - 0.1, gap[0]], [0.25, 2.45], 0.08, brown),
    ...onWall(F, [gap[1], gap[1] + 0.1], [0.25, 2.45], 0.08, brown),
    ...onWall(F, [gap[0] - 0.1, gap[1] + 0.1], [2.38, 2.5], 0.08, brown),
    ...(isOpen
      ? tube([xm - 0.3, 0.26, mid(z)], [xm - 0.3, 0.29, mid(z)], 0.4, 0.4, 8, COLORS.snow, {
          face: 0x2f4a57,
        })
      : [
          ...block([gap[0], gap[1]], [0.28, 2.38], [z[1] - 0.12, z[1] - 0.03], 0x83b7bd),
          ...onWall(F, [gap[1] - 0.3, gap[1] - 0.12], [1.25, 1.33], 0.1, COLORS.dark),
        ]),
    ...onWall(
      { axis: 'z', at: z[1] - 0.1, way: -1 },
      [x[0] + 0.1, gap[0]],
      [0.3, 2.6],
      0.03,
      inner,
    ),

    ...[-1, 1].flatMap((way) => {
      const edge = way < 0 ? x0 : x1;
      const low = eaves - 0.12;
      const flat = (up, color, far, to) => {
        const a = [xm, ridge + up];
        const b = [far, low + up];
        const at = (d) => [
          [a[0], a[1] + d, z0 + 0.05],
          [a[0], a[1] + d, z1 - 0.35],
          [b[0], b[1] + d, z1 - 0.35],
          [b[0], b[1] + d, z0 + 0.05],
        ];
        return slab(at(0), at(to), color);
      };
      return [
        ...flat(0, brown, edge - way * 0.12, 0.09),
        ...flat(0.09, COLORS.snowBlue, edge, 0.24),
      ];
    }),
    ...chimney(x[0] + 0.7, [2.8, room.y[1]], z[0] + 0.9),
    ...wedge([gap[0] - 0.35, gap[1] + 0.35], [0, 0.25], [z[1], z1], COLORS.snow),
  ];
}
const slab = (low, high, color) => {
  const inside = [0, 1, 2].map((k) => [...low, ...high].reduce((s, p) => s + p[k], 0) / 8);
  return [
    side(color, low, inside),
    side(color, high, inside),
    ...low.map((c, i) => side(color, [c, low[(i + 1) % 4], high[(i + 1) % 4], high[i]], inside)),
  ].flat();
};
/** A ramp that rises from the far edge of z to the near one. */
const wedge = (x, [y0, y1], [near, far], color) => {
  const inside = [mid(x), y0 + (y1 - y0) / 4, near + (far - near) / 3];
  return [
    side(
      color,
      [
        [x[0], y1, near],
        [x[1], y1, near],
        [x[1], y0, far],
        [x[0], y0, far],
      ],
      inside,
    ),
    ...x.map((at) =>
      side(
        color,
        [
          [at, y0, near],
          [at, y1, near],
          [at, y0, far],
        ],
        inside,
      ),
    ),
  ].flat();
};

/** The homestead: dark boards on a wider base, a steep roof along x, an entrance with a flat roof and steps at -x, -z. */
export function homestead(room) {
  const x = [-3.55, 7.5];
  const z = [-2.05, 2.3];
  const teal = 0x36484f;
  const grey = 0x767b86;
  const [eaves, ridge] = [4.55, room.y[1] - 0.6];
  const porch = [room.x[0] + 0.25, -3.5];
  const shutter = { frame: 0x9aa0a8, shutters: grey };
  return [
    ...shell(x, z, [0, eaves, ridge], teal, 0x374c53),
    ...block([x[0] - 0.08, x[1] + 0.1], [0, 1.75], [z[0] - 0.14, z[1] + 0.1], mix(teal, 0, 0.12)),
    ...roof([x[0] - 0.4, room.x[1] - 0.05], z, [eaves, ridge], {
      color: grey,
      snow: 0x9db7c4,
      over: 0.5,
      deep: 0.22,
    }),
    ...beam([room.x[1] - 0.5, ridge - 0.05, mid(z)], [room.x[1], ridge - 0.05, mid(z)], 0.2, grey),
    ...onWall(right(x[1]), [z[0], z[1]], [eaves - 0.1, eaves + 0.12], 0.3, grey),
    ...pane(front(z[1]), 6, 3, [0.85, 1.3], shutter),
    ...pane(right(x[1]), 0.4, 3, [0.85, 1.3], shutter),
    ...pane(right(x[1]), mid(z), 5.6, [0.6, 0.9], shutter),
    ...[5, 0.6].flatMap((u) => pane(rear(z[0]), u, 3, [0.8, 1.2], shutter)),
    ...block(porch, [0, 4.1], [room.z[0] + 0.35, 0.3], 0x3a5058),
    ...block([porch[0] - 0.2, porch[1] + 0.1], [4.1, 4.25], [room.z[0] + 0.1, 0.5], grey),
    ...block([porch[0] - 0.15, porch[1] + 0.05], [4.25, 4.5], [room.z[0] + 0.15, 0.45], 0x9db7c4),
    ...pane(left(porch[0]), -1.2, 2.7, [0.6, 0.95], shutter),
    ...door(right(porch[1] + 0.02), room.z[0] + 0.7, 1.55, { frame: grey, leaf: 0x54666c }),
    ...stairs([-1.5, 0.1, room.z[0] + 0.7], [-3.3, 1.5, room.z[0] + 0.7], 1.1, grey, {
      rise: 0.24,
    }),
    ...chimney(5.6, [ridge - 1.8, room.y[1]], mid(z) - 0.7, 0x6b5540),
  ];
}
/** The big timber house of the camp: two floors, a porch along -z, a lean-to over the stairs at +z, steps at +x and -z. */
export function campHouse(room) {
  const x = [-5.55, 4.35];
  const z = [-4.3, 3.3];
  const wood = 0x775845;
  const trim = 0x8c664e;
  const dark = 0x5b5754;
  const inner = -2.05;
  const [floor, eaves, ridge] = [0.95, 4.55, room.y[1] - 0.3];
  const upper = 6.3;
  const zm = 0.6;
  const F = rear(inner);
  const gable = (at) => [
    ...wall(
      'x',
      at,
      [
        [inner, 0],
        [z[1], 0],
        [z[1], eaves - 0.5],
        [inner, eaves - 0.5],
      ],
      0x805e48,
    ),
    ...wall(
      'x',
      at,
      [
        [z[0], eaves - 0.5],
        [z[1], eaves - 0.5],
        [z[1], upper],
        [zm, ridge],
        [z[0], eaves],
      ],
      0x805e48,
    ),
  ];
  return [
    ...block(x, [0, upper], [z[1] - 0.15, z[1]], wood),
    ...block(x, [0, eaves - 0.4], [inner, inner + 0.15], wood),
    ...gable([x[0], x[0] + 0.15]),
    ...gable([x[1] - 0.15, x[1]]),
    ...block([x[0] - 0.08, x[1] + 0.08], [0, 0.85], [inner, z[1] + 0.08], 0x5f4637),
    ...block(x, [floor - 0.2, floor], [z[0], inner], trim),
    ...plate([room.x[0] + 0.05, x[1] + 0.5], [zm, ridge], [z[1] + 0.6, upper - 0.5], 0.16, dark),
    ...plate([room.x[0] + 0.05, x[1] + 0.5], [zm, ridge], [z[0] - 0.5, eaves - 0.45], 0.16, dark),
    ...onWall(front(z[1]), x, [3.05, 3.2], 0.05, trim),
    ...[x[0], -4, -1, x[1]].flatMap((u) =>
      onWall(front(z[1]), [u - 0.09, u + 0.09], [0.85, upper], 0.06, trim),
    ),
    ...[left(x[0]), right(x[1])].flatMap((face) => [
      ...onWall(face, [inner, z[1]], [3.05, 3.2], 0.05, trim),
      ...onWall(face, [z[0], z[1]], [eaves - 0.35, eaves - 0.2], 0.05, trim),
      ...pane(face, zm, 6.6, [0.75, 1.15], { frame: trim }),
      ...onWall(face, [zm - 0.6, zm + 0.6], [7.25, 7.33], 0.45, trim),
      ...pane(face, 1, 2.2, [0.8, 1.1], { frame: trim, shutters: 0x6b4c3a }),
    ]),
    ...pane(front(z[1]), 2.4, 2.2, [0.85, 1.1], { frame: trim, shutters: 0x6b4c3a }),
    ...pane(F, 2.7, 2.4, [0.85, 1.1], { frame: trim }),
    ...pane(F, 0.9, 2.4, [0.85, 1.1], { frame: trim }),
    ...door(F, -3.1, floor, { frame: trim, leaf: 0x5d6f67 }),
    ...onWall(F, [-4, -2.2], [3.3, 3.4], 0.9, trim),
    ...[x[0] + 0.15, -4.1, -2.1, 0.2, 2.4, x[1] - 0.1].flatMap((at) => [
      ...block([at - 0.08, at + 0.08], [floor, eaves - 0.4], [z[0] + 0.05, z[0] + 0.21], trim),
      ...block([at - 0.12, at + 0.12], [0, floor - 0.2], [z[0] + 0.05, z[0] + 0.3], 0x5f4637),
    ]),
    ...rail([-2.1, floor, z[0] + 0.12], [x[1] - 0.1, floor, z[0] + 0.12], 0.95, trim, {
      every: 0.8,
    }),
    ...stairs([-3.1, 0.05, room.z[0] + 0.1], [-3.1, floor - 0.1, z[0]], 1.2, trim),
    ...stairs([room.x[1] - 0.05, 0.05, -3.2], [x[1], floor - 0.1, -3.2], 1.2, trim),
    // The lean-to: a landing with a parapet, and a side that climbs to the wall.
    ...block([x[0], -3.9], [0, 2.5], [z[1], room.z[1] - 0.45], 0x7b5a46),
    ...wall(
      'z',
      [room.z[1] - 0.6, room.z[1] - 0.45],
      [
        [-3.9, 0],
        [-1.2, 0],
        [-1.2, 4.1],
        [-3.9, 2.5],
      ],
      0x7b5a46,
    ),
    ...block([-1.35, -1.2], [0, 4.1], [z[1], room.z[1] - 0.5], wood),
    ...pane(front(room.z[1] - 0.45), -2.3, 2.1, [0.7, 0.75], { frame: trim }),
    ...block([x[0] - 0.05, -1.15], [0, 0.8], [z[1], room.z[1] - 0.38], 0x5f4637),
    ...beam([room.x[1] - 0.6, 0.05, 1.7], [x[1] + 0.15, 3.1, 1.3], 0.3, trim, 0.06),
    ...beam([room.x[1] - 0.45, 0.05, 2.2], [x[1] + 0.15, 2.9, 2], 0.3, trim, 0.06),
    ...chimney(-4.2, [ridge - 1.2, room.y[1]], zm + 0.6, trim),
    ...chimney(-1.2, [2.6, 6.6], z[1] + 0.85, trim),
    ...beam([room.x[0], ridge - 0.02, zm], [x[0], ridge - 0.02, zm], 0.22, trim),
  ];
}
/** A barn that falls apart: boards with gaps, a way in at +z, one at the end at +x with `endGate`, and a roof with holes. */
export function barn(room, { seed = 4, endGate = false } = {}) {
  const next = chance(seed);
  const x = [-8.5, 7];
  const z = [-4.4, 3.35];
  const eaves = 4.6;
  const ridge = room.y[1] - 0.45;
  const zm = mid(z);
  const green = 0x647366;
  const wood = 0x695c53;
  const row = (axis, at, [from, to], skip = () => false) =>
    steps(from, to, 0.62).flatMap(([u, v]) => {
      if (skip(mid([u, v])) || next() < 0.1) return [];
      const span = [u, v - 0.05 - (next() < 0.25 ? 0.14 : 0)];
      const y = [next() < 0.12 ? 1.2 : 0.35, eaves];
      const tone = mix(wood, next() < 0.5 ? 0x877466 : 0x4c423c, next() * 0.7);
      return axis === 'z'
        ? block(span, y, [at - 0.05, at + 0.05], tone)
        : block([at - 0.05, at + 0.05], y, span, tone);
    });
  const isGate = (u) => u > -3.6 && u < 3.6;
  const isEndGate = (u) => endGate && Math.abs(u - zm) < 1.9;
  const slopes = [
    [
      zm,
      room.z[0] + 0.05,
      [
        [-9, -5.4],
        [-5.2, 1.3],
        [2.3, 7.5],
      ],
    ],
    [
      zm,
      room.z[1] - 0.05,
      [
        [-9, -6.2],
        [-5.9, -1.6],
        [0.2, 2.6],
        [2.9, 7.5],
      ],
    ],
  ];
  const y = (at) => ridge - (Math.abs(at - zm) / (z[1] - zm)) * (ridge - eaves);
  return [
    ...row('z', z[1], x, isGate),
    ...row('z', z[0], x),
    ...row('x', x[0], z),
    ...row('x', x[1], z, isEndGate),
    ...row('x', -3.7, [zm, z[1]]),
    ...[
      [z[0], x],
      [z[1], [x[0], -3.6]],
      [z[1], [3.6, x[1]]],
    ].flatMap(([at, span]) => block(span, [0, 0.38], [at - 0.12, at + 0.12], COLORS.wood)),
    ...[
      [x[0], z],
      ...(endGate
        ? [
            [x[1], [z[0], zm - 1.9]],
            [x[1], [zm + 1.9, z[1]]],
          ]
        : [[x[1], z]]),
    ].flatMap(([at, span]) => block([at - 0.12, at + 0.12], [0, 0.38], span, COLORS.wood)),
    ...x.flatMap((at) =>
      wall(
        'x',
        [at - 0.06, at + 0.06],
        [
          [z[0], eaves],
          [z[1], eaves],
          [zm, ridge],
        ],
        green,
      ),
    ),
    ...[z[0], z[1]].flatMap((at) =>
      block(x, [eaves - 0.12, eaves + 0.08], [at - 0.1, at + 0.1], wood),
    ),
    ...[-3.6, 0, 3.6].flatMap((at) =>
      block([at - 0.11, at + 0.11], [0, eaves], [z[1] - 0.15, z[1] + 0.1], wood),
    ),
    ...[-3, 1.5].flatMap((at) =>
      block([at - 0.1, at + 0.1], [0, eaves], [zm - 0.1, zm + 0.1], wood),
    ),
    ...steps(x[0], x[1], 1.3).flatMap(([at]) =>
      [z[0], z[1]].flatMap((edge) => beam([at, ridge, zm], [at, eaves, edge], 0.12, wood, 0.16)),
    ),
    ...beam([x[0], ridge, zm], [x[1], ridge, zm], 0.15, wood),
    ...slopes.flatMap(([a, b, patches]) =>
      patches.flatMap(([from, to], i) => {
        const cut = i === 1 ? 0.22 : 0;
        const top = a + (b - a) * cut;
        return [
          ...plate(
            [Math.max(from, room.x[0] + 0.05), to],
            [top, y(top) + 0.08],
            [b, y(b) + 0.08],
            0.08,
            green,
          ),
          ...plate(
            [Math.max(from, room.x[0]), to - 0.25],
            [top + (b - a) * 0.03, y(top + (b - a) * 0.03) + 0.16],
            [b, y(b) + 0.16],
            0.2,
            COLORS.snowBlue,
          ),
        ];
      }),
    ),
  ];
}
/** Half of a house whose other half is gone. The open end is at +z and the ridge runs along z. */
export function brokenHouse(room, { seed = 9, chimneyAt, sill = 0 } = {}) {
  const next = chance(seed);
  const x = [-2.5, 2.5];
  const back = room.z[0] + (room.z[1] - room.z[0] > 6 ? 0.9 : 0.75);
  const open = room.z[1] - (room.z[1] - room.z[0] > 6 ? 3.1 : 1.7);
  const teal = 0x374a51;
  const frame = 0x5a4a2f;
  const eaves = 5.1;
  const ridge = room.y[1] - 0.55;
  const B = rear(back);
  const boards = x.flatMap((at) =>
    Array.from({ length: 5 }, (_, i) =>
      block(
        [at - 0.07, at + 0.07],
        [sill + 0.2 * (i % 2), Math.max(0.6, 4.4 - i * 0.95 + next() * 0.6)],
        [open + i * 0.3, open + i * 0.3 + 0.27],
        i % 2 ? teal : 0x41605f,
      ),
    ).flat(),
  );
  return [
    ...wall(
      'z',
      [back, back + 0.14],
      [
        [x[0], sill],
        [x[1], sill],
        [x[1], eaves],
        [0, ridge],
        [x[0], eaves],
      ],
      teal,
    ),
    ...x.flatMap((at) => block([at - 0.07, at + 0.07], [sill, eaves], [back, open], teal)),
    ...block([x[0] - 0.1, x[1] + 0.1], [sill, 1.75], [back - 0.08, back], 0x303f45),
    ...x.flatMap((at) =>
      block(
        [at - (at < 0 ? 0.16 : 0.05), at + (at < 0 ? 0.05 : 0.16)],
        [sill, 1.75],
        [back, open + 0.7],
        0x303f45,
      ),
    ),
    ...boards,
    ...onWall(B, [x[0], x[1]], [eaves - 0.1, eaves + 0.12], 0.22, frame),
    ...pane(B, 0.3, 3, [0.85, 1.35], { frame, glass: 0x8fa2a8 }),
    ...(ridge > 8 && room.z[1] - room.z[0] > 6
      ? pane(B, 0, 6.3, [0.6, 1.1], { frame, glass: 0x2c3a3f })
      : []),
    ...onWall({ axis: 'z', at: back + 0.14, way: 1 }, [-0.1, 0.7], [2.3, 3.7], 0.05, frame),
    ...[back + 1.2, open - 0.1].flatMap((at) => [
      ...beam([x[0], eaves, at], [0, ridge - 0.2, at], 0.14, frame),
      ...beam([x[1], eaves, at], [0, ridge - 0.2, at], 0.14, frame),
      ...beam([x[0], eaves, at], [x[1], eaves, at], 0.16, frame),
      ...beam([0, eaves, at], [0, ridge - 0.3, at], 0.12, frame),
    ]),
    ...x.flatMap((at) =>
      block([at * 0.93 - 0.08, at * 0.93 + 0.08], [sill, eaves], [open - 0.2, open], frame),
    ),
    // One slope of the roof is whole, the other one ends early.
    ...[
      [x[1], 1, open + 0.5],
      [x[0], -1, back + (open - back) * 0.55],
    ].flatMap(([at, way, end]) => {
      const a = [0, ridge];
      const b = [at + way * 0.75, eaves - 0.95];
      const at4 = (up, far, from) => [
        [a[0], a[1] + up, from],
        [a[0], a[1] + up, far],
        [b[0], b[1] + up, far - (way < 0 ? 0.5 : 0)],
        [b[0], b[1] + up, from],
      ];
      return [
        ...slab(at4(0, end, room.z[0] + 0.15), at4(0.1, end, room.z[0] + 0.15), frame),
        ...slab(at4(0.1, end - 0.1, room.z[0]), at4(0.4, end - 0.25, room.z[0]), COLORS.snowBlue),
      ];
    }),
    ...beam(
      [x[1] - 0.2, eaves + 0.4, open + 0.2],
      [x[0] + 0.6, eaves + 1.2, open + 0.4],
      0.16,
      frame,
    ),
    ...(chimneyAt ? chimney(chimneyAt[0], [ridge - 1.4, room.y[1]], chimneyAt[1]) : []),
    ...beam(
      [x[0] + 0.8, sill + 0.15, room.z[1] - 0.2],
      [x[1] - 0.6, sill + 0.3, room.z[1] - 0.7],
      0.25,
      COLORS.plank,
      0.08,
    ),
    ...beam([0, ridge - 0.1, open], [0.2, ridge - 0.2, open + 1.1], 0.16, frame),
  ];
}
/** A long trailer with its door at +z and gas bottles at one end. */
export function trailer(
  room,
  {
    paint = 0x36617e,
    band,
    doorAt = -4,
    windows = [-1, 1],
    back = [-4.2, -2.6, 0.9, 2.5],
    bottles = 1,
    bottlesCount = 1,
    seed = 1,
    step = COLORS.woodDark,
  } = {},
) {
  const next = chance(seed);
  const end =
    bottles > 0 ? [room.x[0] + 0.35, room.x[1] - 0.85] : [room.x[0] + 0.85, room.x[1] - 0.35];
  const z = [room.z[0] + 0.25, room.z[1] - 1];
  const F = front(z[1]);
  const B = rear(z[0]);
  const trim = band ? 0x4e516d : 0x335170;
  const light = 0x8c9aa3;
  const leaf = band ? 0x48685c : 0x4a545a;
  const E = bottles > 0 ? right(end[1]) : left(end[0]);
  const endX = bottles > 0 ? end[1] : end[0];
  return [
    ...block([end[0] + 0.12, end[1] - 0.12], [0, 0.5], [z[0] + 0.12, z[1] - 0.12], 0x383f40),
    ...block(end, [0.35, 3.85], z, paint),
    ...(band
      ? [
          ...block(
            [end[0] - 0.03, end[1] + 0.03],
            [0.35, 0.82],
            [z[0] - 0.03, z[1] + 0.03],
            0x5e5f76,
          ),
          ...block([end[0] - 0.02, end[1] + 0.02], [1.9, 2.2], [z[0] - 0.02, z[1] + 0.02], band),
        ]
      : []),
    ...block([end[0] - 0.12, end[1] + 0.12], [3.85, 4.05], [z[0] - 0.12, z[1] + 0.12], trim),
    ...block(
      [end[0] - 0.22, end[1] + 0.22],
      [4.05, 4.5],
      [z[0] - 0.22, z[1] + 0.22],
      COLORS.snowBlue,
      { top: { x: [end[0], end[1] - 0.1], z: [z[0], z[1] - 0.05 - next() * 0.1] } },
    ),
    ...block(
      [end[0] + 0.8, end[1] - 2.6],
      [4.5, room.y[1]],
      [z[0] + 0.5, z[1] - 0.6],
      COLORS.snowBlue,
      { top: { x: [end[0] + 1.6, end[1] - 4], z: [z[0] + 1.1, z[1] - 1.3] } },
    ),
    ...windows.flatMap((u) => pane(F, u, 2.65, [0.85, 0.95], { frame: light, cross: false })),
    ...back.flatMap((u) => pane(B, u, 2.65, [0.85, 0.95], { frame: light, cross: false })),
    ...door(F, doorAt, 0.75, { frame: light, leaf, high: 2.1 }),
    ...onWall(F, [doorAt + 0.75, doorAt + 1.05], [2.45, 2.8], 0.2, 0x8a6a3a),
    ...onWall(F, [doorAt + 0.72, doorAt + 1.08], [2.8, 2.88], 0.24, COLORS.snow),
    ...block([doorAt - 0.8, doorAt + 0.8], [0, 0.7], [z[1], z[1] + 0.45], step),
    ...block([doorAt - 0.8, doorAt + 0.8], [0, 0.35], [z[1] + 0.45, z[1] + 0.85], step),
    ...block([doorAt - 0.7, doorAt + 0.6], [0.7, 0.8], [z[1] + 0.05, z[1] + 0.42], COLORS.snowBlue),
    ...onWall(E, [mid(z) - 0.2, mid(z) + 0.2], [2.35, 2.75], 0.04, 0x8a6a3a),
    ...block(
      bottles > 0 ? [endX, room.x[1]] : [room.x[0], endX],
      [0, 0.12],
      [mid(z) - 0.9, mid(z) + 1],
      COLORS.metal,
      { lid: COLORS.snow },
    ),
    ...Array.from({ length: bottlesCount }, (_, i) => {
      const at = [endX + bottles * 0.42, mid(z) + 0.55 - i * 0.75];
      return [
        ...tube([at[0], 0.12, at[1]], [at[0], 1.25, at[1]], 0.27, 0.27, 8, 0xb5b3ac),
        ...tube([at[0], 1.25, at[1]], [at[0], 1.5, at[1]], 0.27, 0.1, 8, COLORS.snow),
      ];
    }).flat(),
    ...[-0.2, -0.65].flatMap((d) => [
      ...block(
        [endX + bottles * 0.25 - 0.04, endX + bottles * 0.25 + 0.04],
        [0.1, 1.05],
        [mid(z) + d - 0.04, mid(z) + d + 0.04],
        COLORS.dark,
      ),
      ...block(
        [endX + bottles * 0.25 - 0.1, endX + bottles * 0.25 + 0.1],
        [1, 1.3],
        [mid(z) + d - 0.1, mid(z) + d + 0.1],
        0x7f898e,
      ),
    ]),
  ];
}
/** A wooden privy with its door at +z. */
export function outhouse(room) {
  const x = [room.x[0] + 0.45, room.x[1] - 0.45];
  const z = [room.z[0] + 0.5, room.z[1] - 0.55];
  const red = 0x835a58;
  return [
    ...shellAlongZ(x, z, [room.y[0], 2.4, room.y[1] - 0.25], red),
    ...door(front(z[1]), mid(x), 0.05, { frame: 0x6b4745, leaf: 0x3f5f65, wide: 0.8, high: 1.95 }),
    ...onWall(front(z[1]), [mid(x) - 0.08, mid(x) + 0.08], [1.55, 1.75], 0.13, 0xc9a48f),
  ];
}
function shellAlongZ(x, z, [y0, eaves, ridge], color) {
  const zm = mid(x);
  const slope = (ridge - eaves) / (x[1] - zm);
  return [
    ...x.flatMap((at) => block([at - 0.05, at + 0.05], [y0, eaves], z, color)),
    ...z.flatMap((at) =>
      wall(
        'z',
        [at - 0.05, at + 0.05],
        [
          [x[0], y0],
          [x[1], y0],
          [x[1], eaves],
          [zm, ridge],
          [x[0], eaves],
        ],
        color,
      ),
    ),
    ...[-1, 1].flatMap((way) => {
      const edge = way * (x[1] - zm + 0.4);
      const at = (up) => [
        [zm, ridge + up, z[0] - 0.45],
        [zm, ridge + up, z[1] + 0.5],
        [zm + edge, ridge - slope * Math.abs(edge) + up, z[1] + 0.5],
        [zm + edge, ridge - slope * Math.abs(edge) + up, z[0] - 0.45],
      ];
      return [...slab(at(0), at(0.07), 0x6b4745), ...slab(at(0.07), at(0.25), COLORS.snowBlue)];
    }),
  ];
}
/** A plastic toilet cabin; its snow is another thing. */
export function toiletCabin(room, { roofed = true } = {}) {
  const x = [room.x[0] + 0.08, room.x[1] - 0.08];
  const z = [room.z[0] + 0.05, room.z[1] - 0.05];
  const blue = 0x2b5a7b;
  const high = room.y[1] - 0.5;
  return [
    ...block(x, [0, high], z, blue),
    ...[left(x[0]), right(x[1]), rear(z[0])].flatMap((face) =>
      onWall(
        face,
        face.axis === 'x' ? [z[0] + 0.1, z[1] - 0.1] : [x[0] + 0.1, x[1] - 0.1],
        [high - 0.42, high - 0.2],
        0.03,
        COLORS.dark,
      ),
    ),
    ...[0.25, 0.5, 0.75].flatMap((part) =>
      [left(x[0]), rear(z[0])].flatMap((face) => {
        const span = face.axis === 'x' ? z : x;
        const u = span[0] + (span[1] - span[0]) * part;
        return onWall(face, [u - 0.09, u + 0.09], [0.1, high - 0.5], 0.04, 0x356d92);
      }),
    ),
    ...door(front(z[1]), mid(x), 0.1, {
      frame: 0x3b7199,
      leaf: 0x2f6488,
      wide: 1.05,
      high: high - 0.35,
    }),
    ...(roofed
      ? block([room.x[0], room.x[1]], [high, room.y[1] - 0.1], room.z, 0xb9c1c4, {
          top: { x: [x[0] + 0.3, x[1] - 0.3], z: [z[0] + 0.3, z[1] - 0.3] },
        })
      : []),
    ...tube(
      [x[1] - 0.25, high, z[0] + 0.3],
      [x[1] - 0.25, room.y[1], z[0] + 0.3],
      0.07,
      0.07,
      6,
      COLORS.dark,
    ),
  ];
}
