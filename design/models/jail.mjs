import {
  beam,
  between,
  block,
  COLORS,
  mid,
  mix,
  moved,
  onWall,
  rail,
  size,
  steps,
  swung,
  tube,
} from './kit.mjs';
import { coach, lampMast } from './crossing.mjs';
import { front, left, rear, right } from './houses.mjs';
import { barracks, boxAt, prisonWall, tyreRack, watchTower } from './prison.mjs';
import { pickup } from './rides.mjs';

// The buildings of the prison as survivors find it, drawn by hand from plain boxes: the castle at the gate with the cell
// wings behind it, the barracks with the infirmary, and the workshop.

const SNOW = COLORS.snowBlue;
const STONE = 0x353d4a;
const TRIM = 0x66717f;
const PANE = 0x1d2127;
const GLASS = 0x7f97a4;
const TIMBER = 0x5a5048;
const RUBBLE = 0x4a5059;

/** Puts a model that is drawn around the middle of its own axes at its place: `degrees` is where its x points, from +x to +z. */
const put = (model, [x, z], degrees = 0) =>
  moved(swung(model, (-degrees * Math.PI) / 180), [x, 0, z]);
const around = (long) => [-long / 2, long / 2];

/** A row of windows with a sill on one side of a house. */
const windows = (face, span, count, [y0, y1], wide = 1.1, color = PANE) =>
  steps(span[0], span[1], size(span) / count).flatMap((part) => {
    const u = mid(part);
    return [
      ...onWall(face, [u - wide / 2, u + wide / 2], [y0, y1], 0.08, color),
      ...onWall(face, [u - wide / 2 - 0.15, u + wide / 2 + 0.15], [y0 - 0.25, y0], 0.16, TRIM),
    ];
  });

/** A house with a flat roof: a pale foot, dark walls, an edge of stone and snow. `rows` are the heights of its windows. */
function ward({
  wide,
  deep,
  high,
  low = 0,
  rows = [],
  long = 0,
  short = 0,
  pane = 1.1,
  color = STONE,
  glass = PANE,
}) {
  const [x, z] = [around(wide), around(deep)];
  return [
    ...block(x, [low, high - 0.6], z, color),
    ...(low
      ? []
      : block(
          [x[0] - 0.12, x[1] + 0.12],
          [0, 2.9],
          [z[0] - 0.12, z[1] + 0.12],
          mix(color, 0, 0.18),
          {
            lid: TRIM,
          },
        )),
    ...rows.flatMap((y) => [
      ...(long ? [front(z[1]), rear(z[0])] : []).flatMap((face) =>
        windows(face, x, long, y, pane, glass),
      ),
      ...(short ? [right(x[1]), left(x[0])] : []).flatMap((face) =>
        windows(face, z, short, y, pane, glass),
      ),
    ]),
    ...block([x[0] - 0.25, x[1] + 0.25], [high - 0.7, high], [z[0] - 0.25, z[1] + 0.25], TRIM, {
      lid: SNOW,
    }),
  ];
}

/** A box on a roof with dark slats on two sides: a fan, a store or the head of a stairwell. */
const roofBox = ([x, z], [wide, deep], [y0, y1], degrees = 0, color = TRIM) =>
  put(
    [
      ...block(around(wide), [y0, y1], around(deep), color, { lid: SNOW }),
      ...[front(deep / 2), rear(-deep / 2)].flatMap((face) =>
        onWall(
          face,
          around(wide * 0.64),
          [y0 + (y1 - y0) * 0.25, y0 + (y1 - y0) * 0.75],
          0.05,
          mix(color, 0, 0.5),
        ),
      ),
    ],
    [x, z],
    degrees,
  );
const roundVents = (spots, y) =>
  spots.flatMap(([x, z]) => [
    ...tube([x, y, z], [x, y + 1.1, z], 0.55, 0.55, 8, TRIM),
    ...tube([x, y + 1.1, z], [x, y + 1.5, z], 0.75, 0.6, 8, SNOW),
  ]);

/** Steps of stone up to a door: `degrees` is where they go down to. */
const flight = (spot, degrees, { wide = 2.7, run = 3.3, top = 3.3, bottom = 0.4 } = {}) => {
  const count = 5;
  return put(
    [
      ...Array.from({ length: count }, (_, i) =>
        block(
          [(i * run) / count - run / 2, ((i + 1) * run) / count - run / 2],
          [0, top - ((top - bottom) * i) / count],
          around(wide),
          0x59626d,
          { lid: SNOW },
        ),
      ).flat(),
      ...[-1, 1].flatMap((s) =>
        beam(
          [-run / 2, top + 0.2, (s * wide) / 2],
          [run / 2, bottom + 0.5, (s * wide) / 2],
          0.3,
          TRIM,
          0.7,
        ),
      ),
    ],
    spot,
    degrees,
  );
};
const doorway = (face, u, y, [wide, high] = [1.8, 2.8]) => [
  ...onWall(face, [u - wide / 2 - 0.3, u + wide / 2 + 0.3], [y, y + high + 0.3], 0.1, TRIM),
  ...onWall(face, [u - wide / 2, u + wide / 2], [y, y + high], 0.16, PANE),
];

/** The teeth on the edge of a castle's roof. */
const teeth = (corners, y) =>
  corners.flatMap((a, i) => {
    const b = corners[(i + 1) % corners.length];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const degrees = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    const count = Math.max(1, Math.round(long / 1.7));
    return Array.from({ length: count }, (_, k) => (k + 0.5) / count).flatMap((t) =>
      boxAt(
        [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
        [0.9, 0.5],
        degrees,
        [y - 0.1, y + 0.8],
        TRIM,
        SNOW,
      ),
    );
  });
const square = ([x0, x1], [z0, z1]) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
/** Walls over a plan of any corners. */
const prism = (corners, [y0, y1], color, lid = color, grow = 0) => {
  const c = [0, 1].map((k) => corners.reduce((sum, p) => sum + p[k], 0) / corners.length);
  const loop = (y) =>
    corners.map(([x, z]) => {
      const far = Math.hypot(x - c[0], z - c[1]);
      const k = (far + grow) / far;
      return [c[0] + (x - c[0]) * k, y, c[1] + (z - c[1]) * k];
    });
  return between(loop(y0), loop(y1), { sides: color, lid });
};

/** The castle at the gate: two wings of two floors and a tower between them, with an arch over the steps. */
function castle() {
  const floors = [
    [4.6, 6.8],
    [8.6, 10.6],
  ];
  const tower = [
    [-2.2, -10],
    [2.2, -10],
    [5.2, -6.8],
    [5.2, 6.2],
    [3.8, 7.7],
    [-3.8, 7.7],
    [-5.2, 6.2],
    [-5.2, -6.8],
  ];
  const [x, z] = [around(42.4), around(13)];
  return [
    ...ward({ wide: 42.4, deep: 13, high: 12, short: 3, rows: floors }),
    ...floors.flatMap((y) =>
      [
        [-21.2, -6],
        [6, 21.2],
      ].flatMap((span) => [
        ...windows(rear(z[0]), span, 6, y),
        ...windows(front(z[1]), [span[0] < 0 ? -21.2 : 7.4, span[0] < 0 ? -7.4 : 21.2], 5, y),
      ]),
    ),
    ...block([x[0] - 0.1, x[1] + 0.1], [7.5, 7.8], [z[0] - 0.1, z[1] + 0.1], TRIM),
    ...moved(ward({ wide: 13.2, deep: 5.4, high: 12, long: 3, rows: floors }), [0, 0, 9.1]),
    ...teeth(square(x, z), 12),
    ...teeth(square([-6.6, 6.6], [6.7, 11.8]), 12),
    // The tower.
    ...prism(tower, [0, 15.8], STONE),
    ...prism(tower, [0, 2.9], mix(STONE, 0, 0.18), TRIM, 0.2),
    ...prism(tower, [7.5, 7.9], TRIM, TRIM, 0.12),
    ...prism(tower, [11.6, 12], TRIM, TRIM, 0.12),
    ...prism(tower, [15.5, 16.2], TRIM, SNOW, 0.35),
    ...teeth(tower, 16.2),
    ...[-3.3, 0, 3.3].flatMap((s) =>
      [left(-5.2), right(5.2)].flatMap((face) =>
        windows(face, [s - 0.8, s + 0.8], 1, [12.9, 14.7]),
      ),
    ),
    ...[8.8, 12.9].flatMap((y) => windows(rear(-10), [-2.2, 2.2], 2, [y, y + 1.9])),
    ...[-5.2, 5.2].flatMap((u) => [
      ...tube([u, 0, -6.8], [u, 17.4, -6.8], 1.05, 1.05, 8, mix(STONE, TRIM, 0.35)),
      ...tube([u, 16.8, -6.8], [u, 18, -6.8], 1.35, 1.35, 8, TRIM, { face: SNOW }),
    ]),
    ...doorway(rear(-10), 0, 3.4, [2.8, 3.4]),
    ...flight([0, -11.9], -90, { wide: 5.6, run: 3.6, top: 3.4 }),
    ...[-1, 1].flatMap((s) =>
      beam([s * 3, 1.6, -10], [s * 5.4, 1.6, -7.4], 0.5, mix(STONE, TRIM, 0.4), 3.2),
    ),
    // Doors at the ends.
    ...doorway(right(x[1]), 0.1, 3.4),
    ...doorway(left(x[0]), -1.4, 3.4),
    ...roofBox([8.4, 2.4], [3.5, 2.7], [11.9, 13.3]),
    ...roofBox([-12.4, 0], [2.8, 3.4], [11.9, 12.9]),
    ...roundVents(
      [
        [-1.6, -2],
        [1.4, 3],
      ],
      16.1,
    ),
    ...roundVents(
      [
        [15, -2.4],
        [17, -2.2],
      ],
      11.9,
    ),
  ];
}

/** A wing of cells: long and low, with a row of small windows high in its walls and a door at its end. */
const cells = () => [
  ...ward({
    wide: 29.9,
    deep: 8.6,
    high: 8.6,
    long: 9,
    rows: [[5.4, 6.8]],
    pane: 1.3,
    glass: GLASS,
  }),
  ...doorway(right(14.95), 0, 3.2),
  ...flight([16.6, 0], 0, { wide: 2, run: 3.4, top: 3.2 }),
  ...tube([12, 8.5, -1.6], [12, 10, -1.6], 0.22, 0.22, 6, PANE),
  ...roundVents([[-2, 1.4]], 8.5),
];

/** Slabs of a fallen roof, on a heap. */
const slabs = (list, color = RUBBLE) =>
  list.flatMap(([x, z, long, wide, y0, y1, degrees], i) => {
    const a = (degrees * Math.PI) / 180;
    const by = [(Math.cos(a) * long) / 2, (Math.sin(a) * long) / 2];
    return beam(
      [x - by[0], y0, z - by[1]],
      [x + by[0], y1, z + by[1]],
      wide,
      i % 3 === 1 ? SNOW : mix(color, 0, (i % 2) * 0.15),
      0.35,
    );
  });

/** A hall whose roof has fallen in: walls all around, snow on what is left of the roof, and slabs under the hole. */
function openHall([x0, x1], [z0, z1], high, [hx0, hx1], [hz0, hz1]) {
  const roof = (x, z) => block(x, [high - 0.6, high], z, TRIM, { lid: SNOW });
  const wall = (x, z) => block(x, [0, high - 0.6], z, STONE);
  return [
    ...block([x0, x1], [0, 3.1], [z0, z1], 0x3b3f46),
    ...wall([x0, x1], [z0, z0 + 0.5]),
    ...wall([x0, x1], [z1 - 0.5, z1]),
    ...wall([x0, x0 + 0.5], [z0, z1]),
    ...wall([x1 - 0.5, x1], [z0, z1]),
    ...roof([x0 - 0.2, hx0], [z0 - 0.2, z1 + 0.2]),
    ...roof([hx1, x1 + 0.2], [z0 - 0.2, z1 + 0.2]),
    ...roof([hx0, hx1], [z0 - 0.2, hz0]),
    ...roof([hx0, hx1], [hz1, z1 + 0.2]),
    ...slabs([
      [hx0 + 1, mid([hz0, hz1]), size([hz0, hz1]) * 0.7, 2, 3.6, 7.4, 80],
      [hx1 - 1.2, mid([hz0, hz1]) + 0.6, size([hz0, hz1]) * 0.6, 1.8, 6.8, 3.5, 100],
      [mid([hx0, hx1]), hz1 - 1.2, size([hx0, hx1]) * 0.8, 1.5, 3.4, 5.6, 10],
    ]),
  ];
}

/** A corridor from one spot to another. */
const corridor = (a, b, wide, high = 8) => {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const degrees = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return put(
    ward({
      wide: long,
      deep: wide,
      high,
      long: Math.max(1, Math.round(long / 4)),
      rows: [[4.6, 6]],
      pane: 1.4,
      glass: GLASS,
    }),
    [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    degrees,
  );
};

/** A way of boards with a railing, on posts where `foot` is given, along spots `[x, z]`. */
const boardwalk = (spots, y, { wide = 1.7, foot } = {}) =>
  spots.slice(1).flatMap((b, i) => {
    const a = spots[i];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [ux, uz] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
    const side = (s, [x, z]) => [x - uz * s * (wide / 2), z + ux * s * (wide / 2)];
    return [
      ...beam([a[0], y, a[1]], [b[0], y, b[1]], wide, TIMBER, 0.16),
      ...[-1, 1].flatMap((s) => {
        const [p, q] = [side(s, a), side(s, b)];
        return rail([p[0], y, p[1]], [q[0], y, q[1]], 1.1, mix(TIMBER, 0, 0.2), {
          every: 3,
          thick: 0.09,
          bars: [1],
        });
      }),
      ...(foot === undefined
        ? []
        : steps(0, long, 3.2).flatMap(([, t]) =>
            [-1, 1].flatMap((s) => {
              const [x, z] = side(s, [a[0] + ux * (t - 0.3), a[1] + uz * (t - 0.3)]);
              return beam([x, foot, z], [x, y, z], 0.2, mix(TIMBER, 0, 0.2));
            }),
          )),
    ];
  });

/** The house of the warden: two floors and a watch room with glass all around, behind it a lower half with machines on its roof. */
const wardens = () => [
  ...put(
    ward({
      wide: 9.6,
      deep: 16,
      high: 11.6,
      long: 2,
      short: 4,
      rows: [
        [4.4, 6.4],
        [8.4, 10],
      ],
    }),
    [-3.8, 29.5],
    2,
  ),
  ...put(
    ward({
      wide: 9.4,
      deep: 17.4,
      high: 11.6,
      long: 2,
      short: 4,
      rows: [
        [4.4, 6.4],
        [8.4, 10],
      ],
    }),
    [-13.2, 28.6],
    2,
  ),
  ...put(
    ward({
      wide: 9.6,
      deep: 9.8,
      high: 15.6,
      low: 11.4,
      long: 3,
      short: 3,
      rows: [[12.6, 14.1]],
      pane: 2.6,
      glass: GLASS,
    }),
    [-13, 32],
    2,
  ),
  ...put(
    ward({
      wide: 10.8,
      deep: 8,
      high: 16.2,
      low: 11.4,
      long: 3,
      short: 2,
      rows: [[12.6, 14.1]],
      pane: 3,
      glass: GLASS,
    }),
    [-14.2, 23.4],
    2,
  ),
  ...roofBox([-4.7, 25], [5, 1.4], [11.5, 12.8], 2),
  ...roofBox([-2.9, 28.9], [4.2, 3.2], [11.5, 13.7], 2),
  ...roofBox([-2.2, 32.4], [2.3, 3.4], [11.5, 13], 2),
  ...roofBox([-1.6, 35.4], [3.4, 2.8], [11.5, 13.3], 2),
  ...flight([-7.9, 18.9], -90, { wide: 2, run: 2.7, top: 3 }),
  ...flight([-15.6, 19.2], 180, { wide: 2, run: 2.7, top: 3 }),
];

/** The hall behind the cells, the day room on its roof and the pipes. */
const hall = () => [
  ...put(openHall([-9, 9], [-15.4, -6], 8.4, [-0.6, 6], [-11.6, -8.4]), [10.7, 20.4], 2),
  ...put(openHall([-9, 9], [-6, 15.4], 8.4, [1.8, 6.4], [1.4, 12]), [10.7, 20.4], 2),
  ...put(
    [
      ...ward({
        wide: 6.4,
        deep: 9,
        high: 11.8,
        low: 8.3,
        long: 2,
        short: 3,
        rows: [[9.4, 10.6]],
        color: 0x574c49,
      }),
      ...doorway(right(3.2), 3, 8.4, [1.2, 2]),
    ],
    [5.2, 16.6],
    2,
  ),
  ...[20.8, 25, 29.2].flatMap((z) => roofBox([9.4, z], [3, 3.2], [8.3, 10.5], 2)),
  ...roofBox([10.1, 33.2], [6.2, 4.4], [8.3, 11.1], 2),
  ...roofBox([3.9, 25.3], [2.5, 2.7], [8.3, 9.5], 2),
  ...flight([9.9, 37.4], 90, { wide: 2, run: 2.9, top: 3.4 }),
  // Steps from this roof up to that of the warden.
  ...[0, 1, 2, 3, 4, 5].flatMap((i) =>
    block([0.3, 1.7], [8.8 + i * 0.5, 8.95 + i * 0.5], [35 - i * 0.8, 35.7 - i * 0.8], TIMBER),
  ),
];

/** The corridors that join the houses, broken open in the middle of their western arm. */
const corridors = () => [
  ...corridor([11.8, -14.4], [11.8, -1.6], 3.4),
  ...put(ward({ wide: 8, deep: 6.2, high: 8.2, long: 1, rows: [[4.6, 6]] }), [11.4, 1.2], 2),
  ...corridor([-15.4, 2.4], [7.4, 2.9], 4),
  ...corridor([-28.4, 1.6], [-23.4, 1.8], 4.4),
  ...corridor([-43, -5.2], [-28.2, 1.7], 4.2),
  ...put(
    [
      ...ward({ wide: 6.2, deep: 10, high: 8.6, short: 2, rows: [[4.6, 6]] }),
      ...doorway(rear(-5), -1, 3.2),
      ...doorway(front(5), -1.2, 3.2),
    ],
    [-46, -5],
    25,
  ),
  ...flight([-48.4, -9.2], -65 - 90, { run: 3.3, top: 3.2 }),
  ...flight([-48.7, 0.8], 115, { run: 3.3, top: 3.2 }),
  // The wing for those kept alone, with its corner torn off.
  ...[
    [
      [-16.6, -16.5],
      [-10.8, -16.2],
      [-11, -8],
      [-19, -8],
    ],
    [
      [-15.4, -8],
      [-11, -8],
      [-11.2, 0.6],
      [-15.2, 0.4],
    ],
  ].flatMap((plan) => [
    ...prism(plan, [0, 7.5], STONE),
    ...prism(plan, [0, 2.9], mix(STONE, 0, 0.18), TRIM, 0.15),
    ...prism(plan, [7.4, 8], TRIM, SNOW, 0.3),
  ]),
  ...roofBox([-13.4, -2.3], [3.4, 2.8], [7.9, 9.3], 2),
  ...block([-21.5, -15.4], [0, 2.9], [-7.8, 4.4], 0x3b3f46),
  ...slabs([
    [-18, -5.6, 5, 2.4, 3.2, 7.2, 40],
    [-19.4, -1.6, 5.6, 2.2, 3.1, 5.4, -20],
    [-17.4, 1.4, 5, 2.6, 6.8, 3.2, 170],
    [-21.8, 1.4, 4.4, 2, 6.6, 2.4, 185],
    [-20.6, 4.6, 4, 1.6, 1, 3.4, 60],
    [-24.6, -5, 3.4, 2, 0.8, 2, -30],
    [-27.8, -2.6, 2.6, 2.2, 0.7, 1.4, 20],
    [-22.4, 9.8, 2.6, 2.2, 0.6, 1.3, 70],
    [-19.6, 12.6, 3, 1.4, 0.6, 1.6, 110],
    [-18.4, 7.4, 3.8, 0.8, 0.7, 1.5, 65],
  ]),
];

/** The ways of boards that people laid over the roofs and between the houses. */
const ways = () => [
  ...boardwalk(
    [
      [11.8, -13.6],
      [11.8, 2.6],
      [-14.8, 2.4],
    ],
    8.35,
  ),
  ...boardwalk(
    [
      [-28.2, 1.7],
      [-43.4, -5.4],
    ],
    8.35,
  ),
  ...boardwalk(
    [
      [-14.8, 4.4],
      [-15, 19.6],
    ],
    7.5,
    { foot: 0.4 },
  ),
  ...block([-16.4, -13.5], [7.4, 7.6], [10.6, 13.4], TIMBER),
  ...boardwalk(
    [
      [-8.8, 21],
      [1.4, 21.4],
    ],
    7.5,
    { foot: 0.4 },
  ),
  ...boardwalk(
    [
      [-18.9, 20],
      [-19.1, 37.6],
    ],
    7.5,
    { foot: 0.4 },
  ),
];

/** The main prison. */
export const cellHouse = () => [
  ...put(castle(), [8.8, -25.9], 2),
  ...flight([31.4, -26.1], 2, { run: 2.7, wide: 3.3 }),
  ...flight([-13.6, -27.8], 182, { run: 2.7, wide: 3.3 }),
  ...put(cells(), [34.8, 4.7], 3),
  ...put(cells(), [34.2, 18.7], 4),
  ...put(cells(), [33.5, 32.6], 4),
  ...[
    [18.6, 33.3, 3.6, 6],
    [20.9, 25.1, 3.6, 6.1],
    [21.4, 11.2, 3.6, 6.1],
    [17.8, 3.3, 5, 4.6],
  ].flatMap(([x, z, wide, deep]) => put(ward({ wide, deep, high: 7.3 }), [x, z], 2)),
  ...hall(),
  ...wardens(),
  ...corridors(),
  ...ways(),
  // A shed that has fallen against the corridor.
  ...block([14, 17], [0, 2], [-13.6, -8], TIMBER, { lid: SNOW }),
  ...beam([14.2, 2, -10.8], [16.8, 4.4, -10.8], 5.4, mix(TIMBER, 0, 0.2), 0.25),
  ...prisonWall(
    [
      [42.2, -37.6],
      [37, -30],
      [30.8, -29.8],
    ],
    0.1,
    7.4,
  ),
  ...prisonWall(
    [
      [-22, -40],
      [-17.4, -32],
      [-12.4, -31.4],
    ],
    0.1,
    7.4,
  ),
  ...prisonWall(
    [
      [-50.4, 1],
      [-51.4, 2.4],
    ],
    0.6,
    7.4,
  ),
  ...watchTower([-51.6, 16.3], 45, { base: 3.3, roof: 7.1, tall: 16.6 }),
];

/** The infirmary: a wing on a wide foot of concrete and a taller house across its end, glazed all around upstairs. */
const infirmary = () => [
  ...put(
    ward({ wide: 16.4, deep: 9.4, high: 6.9, long: 5, short: 2, rows: [[3.7, 5.2]] }),
    [10.9, -0.9],
    -14,
  ),
  ...put(block(around(17.4), [0, 2.6], around(3.4), 0x4d5560, { lid: SNOW }), [10.3, -7.5], -14),
  ...put(
    [
      ...ward({ wide: 9.4, deep: 17.8, high: 7, short: 4, rows: [[3.4, 5]] }),
      ...ward({
        wide: 9.4,
        deep: 17.8,
        high: 11.2,
        low: 6.9,
        long: 3,
        short: 6,
        rows: [[7.7, 9.5]],
        pane: 2.2,
        glass: GLASS,
      }),
    ],
    [22.9, -3.2],
    -14,
  ),
  ...put(ward({ wide: 6, deep: 2.6, high: 10.4 }), [22, -11.4], -14),
  ...roofBox([19.2, -5.9], [2.4, 2.6], [11.1, 12.6], -14),
  ...put(ward({ wide: 6.1, deep: 3.6, high: 10.1, low: 6.8 }), [7.1, 2.9], -14),
  ...roofBox([5.6, -3.2], [4.8, 2.6], [6.8, 8.8], -14),
  ...roofBox([11.4, 2.1], [1.2, 2.2], [6.8, 8], -14),
  ...roofBox([14.7, 1.4], [2.4, 2.4], [6.8, 8.4], -14),
  ...roundVents([[8.9, -3.8]], 6.8),
  ...put(block(around(3.6), [2.6, 6.1], around(2), STONE, { lid: SNOW }), [14.7, -7.4], -14),
];

/** Two barracks and the infirmary, joined by ways of boards from roof to roof. */
export const barracksYard = () => [
  ...put(
    barracks({
      x: [-5.4, 5.4],
      z: [-8.6, 8.6],
      high: 7.2,
      boxes: [
        [-4, -5.4, 3, 6, 3],
        [-0.9, -7, 2.7, 2.6, 1.5],
        [-1.1, -3.9, 2.6, 1.8, 1.1],
        [-2.3, 5.7, 5, 1.4, 0.9],
        [3.2, -1.8, 1, 1, 0.7],
      ],
    }),
    [-22.7, -11.3],
    -1,
  ),
  ...put(
    barracks({
      x: [-8.6, 8.6],
      z: [-5.4, 5.4],
      high: 7.2,
      boxes: [
        [-5.2, 3.5, 6.1, 3.5, 3.1],
        [-1.6, 3.7, 2.4, 2.4, 1.4],
        [5.2, 3.8, 3.4, 2.7, 1.4],
      ],
    }),
    [-19.4, 13.2],
    -1,
  ),
  ...roundVents(
    [
      [-26.6, -10],
      [-26.6, -8.4],
      [-17.2, 10.3],
      [-15.5, 10.3],
      [-17.2, 12],
      [-15.5, 12],
    ],
    7.1,
  ),
  ...flight([-21.9, -1.3], 90, { run: 3, top: 2.9 }),
  ...flight([-16.4, -14.8], 0, { run: 2, wide: 3.8, top: 2.9 }),
  ...flight([-9.5, 12.7], 0, { run: 3, top: 2.9 }),
  ...flight([-23.6, 7], -90, { wide: 2, run: 3, top: 2.9 }),
  ...infirmary(),
  ...boardwalk(
    [
      [-25.9, -4.4],
      [-25.9, 11.6],
    ],
    7.4,
    { foot: 0.2 },
  ),
  ...boardwalk(
    [
      [-13.2, 9.2],
      [-2.2, 8.8],
      [-1.6, 2.2],
      [6.2, -0.4],
    ],
    7.4,
    { foot: 0.2 },
  ),
  ...block([-3.5, -0.6], [7.3, 7.5], [7.3, 10.2], TIMBER),
  ...watchTower([-1, 15.9], 85, { base: 3.3, roof: 7.1, tall: 16.6 }),
];

/** The workshop with its open lean-to, the transformers on its roof and the red mast beside it. */
export const workshop = () => [
  ...put(
    [
      ...ward({
        wide: 22.8,
        deep: 10.4,
        high: 8.6,
        short: 2,
        rows: [[5.6, 7]],
        pane: 2.6,
        glass: GLASS,
      }),
      ...windows(front(5.2), [-10.6, 10.6], 4, [5.6, 7], 3, GLASS),
      ...windows(rear(-5.2), [-4, 1.2], 2, [4.2, 6.6], 1.3, GLASS),
      // The wide way in under a small roof.
      ...doorway(rear(-5.2), -8.6, 2.7, [3.6, 3.4]),
      ...block([-10.8, -6.2], [6.6, 6.85], [-6.9, -5.2], TRIM, { lid: SNOW }),
    ],
    [-11.2, -0.4],
    44,
  ),
  ...roofBox([-7.2, 7.4], [4.4, 4.4], [8.5, 10.3], 44),
  ...roofBox([-13.4, 2.3], [1.7, 1.7], [8.5, 9.7], 44),
  ...put(
    [-1.5, 0, 1.5].flatMap((x) => [
      ...block([x - 0.5, x + 0.5], [8.5, 9.6], [-1.4, 1.4], 0x5d6b45),
      ...[-0.9, 0, 0.9].flatMap((z) => tube([x, 9.6, z], [x, 10, z], 0.12, 0.12, 5, PANE)),
    ]),
    [-5, 4.4],
    44,
  ),
  // The way down to the steam tunnels: a small house in front of the workshop.
  ...put(
    [...ward({ wide: 4.8, deep: 4.1, high: 6 }), ...doorway(left(-2.4), 0, 2.8, [1.3, 2.4])],
    [-2.5, -2.3],
    44,
  ),
  ...put(ward({ wide: 13.4, deep: 5.4, high: 7.5 }), [6, 1.4], 133),
  ...prisonWall(
    [
      [23.4, -12.8],
      [4.2, 7.4],
    ],
    0.2,
    7.3,
  ),
  ...prisonWall(
    [
      [0.8, 6.4],
      [7.7, 13.1],
    ],
    0.6,
    7.4,
  ),
  ...prisonWall(
    [
      [-0.6, 5.8],
      [-7.6, 12.6],
    ],
    0.6,
    7.4,
  ),
  ...lampMast([0.4, 0.6], [1.6, 28]),
];

// --- The outer wall, stretch by stretch, with the towers that stand on it ---

/** A stretch of the outer wall: the corners of its walls and its watch tower. */
const stretch = (walls, tower, degrees) => [
  ...walls.flatMap((wall) => prisonWall(wall, 0.3, 7.4)),
  ...watchTower(tower, degrees, { base: 3.3, roof: 7.1, tall: 15.9 }),
];
export const wallAtGate = () => [
  ...stretch(
    [
      [
        [-26.4, 0.6],
        [-22, -2.1],
        [1.8, -1],
        [24.2, -1.1],
      ],
    ],
    [3.7, 0.3],
    2,
  ),
  ...put(ward({ wide: 3.4, deep: 3.4, high: 10 }), [25.8, -1.2]),
];
export const wallAtCliff = () =>
  stretch(
    [
      [
        [-17.6, -1.2],
        [0.8, -1.2],
      ],
      [
        [1.1, 2.5],
        [15, 2.8],
      ],
    ],
    [3, 0.5],
    0,
  );
export const wallAtCells = () => [
  ...stretch(
    [
      [
        [-23.3, -6.4],
        [-21.6, -2.1],
      ],
      [
        [-19, 1.4],
        [-15, 4.2],
        [26.4, -5.1],
      ],
    ],
    [-20.3, -0.4],
    42,
  ),
  ...put(ward({ wide: 13.4, deep: 5.4, high: 7.6 }), [13, 0.7], -13),
];
export const longWall = () =>
  stretch(
    [
      [
        [-42.6, -7.5],
        [-9, 7.8],
        [-3.4, 0.6],
        [42.4, -7.7],
      ],
    ],
    [-7.6, 1.5],
    29,
  );

// --- The maintenance bay ---

const BUS = 0x3f5666;
/** The bus without its roof: a floor with an aisle, two rows of seats, the seat of the driver and the frame of the windows. */
const openCoach = () => {
  const dark = mix(BUS, 0, 0.35);
  const [back, nose, half] = [-6.1, 4.1, 1.27];
  const seat = (x, z) => [
    ...block([x - 0.25, x + 0.25], [1.05, 1.5], z, 0x2f3438),
    ...block([x - 0.32, x - 0.2], [1.4, 2.1], z, 0x3a4045),
  ];
  return [
    ...coach({ snow: true }).filter(
      ({ p }) => p.every(([x]) => x > nose - 0.05) || p.every(([, y]) => y < 1.3),
    ),
    ...block([back, nose], [0.9, 1.05], [-half, half], 0x565d61),
    ...[-half, half - 0.08].flatMap((z) => [
      ...block([back, nose], [0.45, 2.1], [z, z + 0.08], BUS),
      ...block([back, nose], [2.95, 3.1], [z, z + 0.08], BUS),
      ...steps(back, nose, 1.02).flatMap(([x]) =>
        block([x, x + 0.1], [2.1, 2.95], [z, z + 0.08], dark),
      ),
    ]),
    ...[back, nose - 0.08].flatMap((x) => [
      ...block([x, x + 0.08], [2.95, 3.1], [-half, half], BUS),
      ...[-half, half - 0.1].flatMap((z) => block([x, x + 0.08], [2.1, 2.95], [z, z + 0.1], BUS)),
    ]),
    ...block([nose - 0.08, nose], [0.9, 2.1], [-half, half], BUS),
    ...[
      [-half, -0.45],
      [0.45, half],
    ].flatMap((z) => block([back, back + 0.08], [0.45, 2.1], z, BUS)),
    // The cage behind the driver.
    ...[
      [-half + 0.08, -0.4],
      [0.4, half - 0.08],
    ].flatMap((z) => block([2.05, 2.12], [1.05, 2.9], z, dark)),
    ...steps(back + 0.6, 1.7, 1.02).flatMap(([x]) => [
      ...seat(x + 0.4, [-1.15, -0.35]),
      ...seat(x + 0.4, [0.35, 1.15]),
    ]),
    ...seat(2.9, [-1, -0.3]),
    ...beam([3.7, 1.9, -0.65], [3.5, 2, -0.65], 0.5, 0x22272a, 0.5),
  ];
};

/** The bay is open at the front, where a bus and a pickup stand on the bare ground; a raised floor with the workshop is on its left. */
function bay(isOpen) {
  const top = isOpen ? 6.1 : 9.2;
  const foot = isOpen ? 2.1 : 0;
  const wall = (x, z, y = [foot, top]) => [
    ...block(x, y, z, STONE),
    ...block([x[0] - 0.08, x[1] + 0.08], [foot, 3.55], [z[0] - 0.08, z[1] + 0.08], 0x59626d),
  ];
  const post = (x, z) => [
    ...block([x - 0.14, x + 0.14], [1.6, isOpen ? top : 7.6], [z - 0.14, z + 0.14], TIMBER),
    ...block([x - 0.3, x + 0.3], [1.6, 2.7], [z - 0.3, z + 0.3], TRIM),
  ];
  return [
    ...wall([-11.2, 8.2], [-6.4, -6]),
    ...wall([-11.2, -10.8], [-6.4, 3.4]),
    ...wall([7.8, 8.2], [-6.4, 3.4]),
    ...wall([-11.2, -5.8], [3, 3.4]),
    // The raised floor, and the columns.
    ...block([-10.8, -6.1], [foot, 3.55], [-6, 3], 0x767d80),
    ...[
      [-10.6, -5.7],
      [-5.9, -5.7],
      [0.5, -5.7],
      [7.5, -5.7],
      [-5.9, 2.5],
      [7.5, 2.9],
    ].flatMap(([x, z]) => block([x - 0.2, x + 0.2], [2, top], [z - 0.2, z + 0.2], TIMBER)),
    ...(isOpen ? tyreRack({ x: [-10.75, -9.85], y: [3.55, 6.1], z: [-2.5, -1.1] }) : []),
    ...post(-6.1, 6.4),
    ...post(7.7, 6.4),
    ...(isOpen
      ? block([-10.8, 7.8], [2.1, 2.42], [-6, 8.9], 0xc1cace)
      : [
          ...block([-5.8, 7.8], [6.5, top], [3, 3.4], STONE),
          ...block([-11.5, 8.5], [9, 9.5], [-6.7, 3.7], TRIM, { lid: SNOW }),
          ...roofBox([-9.4, 0], [2, 3.4], [9.4, 10.8]),
          ...windows(front(3.4), [-10.4, -6.6], 1, [6.4, 7.4], 2.8, GLASS),
          ...windows(rear(-6.4), [-10, 7], 3, [6.6, 7.5], 2.8, GLASS),
          ...beam([1, 8.2, 3.3], [1, 7.4, 6.7], 14.4, TIMBER, 0.25),
          ...beam([1, 8.45, 3.3], [1, 7.65, 6.7], 14.4, SNOW, 0.25),
          ...prisonWall(
            [
              [-11.6, -7.3],
              [10.8, -7.3],
              [12.4, -6.2],
            ],
            1.2,
            7.4,
          ),
        ]),
    ...moved(put(isOpen ? openCoach() : coach(), [3.7, 2.7], 86), [0, 2.5, 0]),
  ];
}
export const maintenanceBay = () => bay(false);
/** The pickups of the prison: dark, with snow on them. */
const guardsTruck = (options) => pickup({ paint: 0x35445c, ...options });
export const prisonTruck = () => moved(put(guardsTruck(), [0, 0], 180), [0, -0.6, 0]);
/** The bay as the player looks into it, in the axes of its plan: from its back, with the floor at 0. */
export const openMaintenanceBay = () =>
  [...bay(true), ...moved(put(guardsTruck({ isOpen: true }), [-1.3, 1.4], 66), [0, 2.46, 0])].map(
    ({ color, p }) => ({ color, p: p.map(([x, y, z]) => [8.6 - x, y - 3.48, 6.7 - z]) }),
  );
