import {
  along,
  beam,
  between,
  block,
  chance,
  COLORS,
  door,
  facing,
  lattice,
  leaning,
  mid,
  mix,
  moved,
  onWall,
  pane,
  plate,
  rail,
  ring,
  size,
  stairs,
  steps,
  swung,
  tip,
  tube,
  wall,
} from './kit.mjs';
import { drift, rock } from './rocks.mjs';
import { front, lakeCabin, left, rear, right, shell } from './houses.mjs';
import {
  boardHut,
  brick,
  crossed,
  deckOf,
  hayShed,
  panes,
  post,
  ruin,
  saddle,
} from './buildings.mjs';
import { dock } from './things.mjs';

// The houses of the villages and the cabins of Coastal Highway and Ash Canyon, drawn by hand. A house stands around its own middle and is set on its place afterwards.

const SNOW = COLORS.snowBlue;
/** Four walls with gables under a ridge along z, and the roof over them. */
const crossShell = (x, z, heights, color, gable) => crossed(shell(z, x, heights, color, gable));
const crossSaddle = (x, z, heights, options) => crossed(saddle(z, x, heights, options));
const fanWindow = ({ axis, at, way }, u, y, r, color = 0x4a5a63) => {
  const outline = [
    [u - r, y],
    [u + r, y],
    ...Array.from({ length: 5 }, (_, i) => {
      const a = (i / 4) * Math.PI;
      return [u + Math.cos(a) * r, y + Math.sin(a) * r];
    }),
  ];
  return wall(
    axis,
    way > 0 ? [at - 0.02, at + 0.07] : [at - 0.07, at + 0.02],
    outline.slice(0, 1).concat(outline.slice(1)),
    color,
  );
};
const ledge = (face, u, y, wide) =>
  onWall(face, [u - wide / 2, u + wide / 2], [y, y + 0.14], 0.2, SNOW);

/** The tall house with a roof all around its ground floor and a deck with a railing. */
export function tallHouse({ paint = 0x5e2f33, trim = 0x3d4763 } = {}) {
  const x = [-3.45, 3.45];
  const z = [-3.35, 3.35];
  const glass = { frame: 0x6d3a3d, glass: 0x5f7a89, cross: false };
  const F = front(z[1]);
  return [
    ...shell(x, z, [0, 4.8, 7.7], paint, mix(paint, 0, 0.08)),
    ...block([-4.75, 4.75], [0, 0.22], [-4.45, 4.65], trim, { lid: mix(paint, 0xffffff, 0.06) }),
    ...block([-8.2, -4.7], [0, 0.22], [-2.45, 2.65], trim, { lid: SNOW }),
    // The narrow roof between the floors.
    ...z.flatMap((at) => {
      const s = Math.sign(at);
      return [
        ...plate([-4.5, 4.5], [at, 3.35], [at + s * 1.15, 2.95], 0.1, mix(paint, 0, 0.15)),
        ...plate([-4.45, 4.45], [at, 3.45], [at + s * 1.2, 3.05], 0.22, SNOW),
      ];
    }),
    ...crossed(
      x.flatMap((at) => {
        const s = Math.sign(at);
        return [
          ...plate([-3.4, 3.4], [at, 3.35], [at + s * 1.05, 2.95], 0.1, mix(paint, 0, 0.15)),
          ...plate([-3.3, 3.3], [at, 3.45], [at + s * 1.1, 3.05], 0.22, SNOW),
        ];
      }),
    ),
    ...saddle([-3.95, 3.95], z, [4.75, 7.7], { color: mix(paint, 0, 0.2), over: 0.95, deep: 0.26 }),
    // The dormer over the door.
    ...block([-0.35, 2.15], [5, 6], [1.6, 3.2], paint),
    ...wall(
      'z',
      [3.1, 3.2],
      [
        [-0.35, 5.9],
        [2.15, 5.9],
        [0.9, 7],
      ],
      paint,
    ),
    ...crossSaddle([-0.35, 2.15], [0.9, 3.55], [5.95, 7.1], {
      color: mix(paint, 0, 0.2),
      over: 0.45,
      deep: 0.18,
    }),
    ...pane(front(3.2), 0.9, 5.35, [1.15, 0.85], glass),
    ...fanWindow(front(3.2), 0.9, 6.15, 0.42),
    ...door(F, 0.9, 0.2, { frame: 0x6d3a3d, leaf: 0x2f5a48, wide: 1.05, high: 2.25 }),
    ...panes(F, [[-1.5, 1.75, 1.4, 1.05]], glass),
    ...panes(rear(z[0]), [[1.7, 1.75, 1.4, 1.05]], glass),
    ...[left(x[0]), right(x[1])].flatMap((face, i) => [
      ...panes(
        face,
        [
          [i ? 1.2 : -1.25, 1.75, 1.35, 1.05],
          [i ? -1.2 : 1.25, 1.75, 1.35, 1.05],
          [i ? 1 : -1.1, 4.75, 1.35, 1.05],
          ...(i ? [] : [[1.1, 4.75, 1.35, 1.05]]),
        ],
        glass,
      ),
      ...fanWindow(face, 0, 6.2, 0.5),
    ]),
    ...[
      [
        [-4.7, 4.6],
        [0.1, 4.6],
      ],
      [
        [1.8, 4.6],
        [4.7, 4.6],
      ],
      [
        [4.7, 4.6],
        [4.7, -4.4],
      ],
      [
        [4.7, -4.4],
        [-4.7, -4.4],
      ],
      [
        [-4.7, -4.4],
        [-4.7, -2.4],
      ],
      [
        [-4.7, -2.4],
        [-8.1, -2.4],
      ],
      [
        [-8.1, -2.4],
        [-8.1, 2.6],
      ],
      [
        [-8.1, 2.6],
        [-4.7, 2.6],
      ],
      [
        [-4.7, 2.6],
        [-4.7, 4.6],
      ],
    ].flatMap(([[a, b], [c, d]]) =>
      rail([a, 0.2, b], [c, 0.2, d], 1, trim, {
        every: 0.75,
        thick: 0.08,
        bars: [1, 0.1],
        snow: SNOW,
      }),
    ),
  ];
}
/** What a fire left of it. */
export function tallRuin({ paint = 0x513034, trim = 0x3a3f52 } = {}) {
  return [
    ...ruin({ x: [-3.45, 3.45], z: [-3.35, 3.35], high: 3.9, floor: 1.9 }, paint, 31),
    ...block([-4.75, 4.75], [0, 0.2], [-4.45, 4.65], trim, { lid: SNOW }),
    ...block([-8.2, -4.7], [0, 0.2], [-2.45, 2.65], trim, { lid: SNOW }),
    ...wall(
      'x',
      [3.38, 3.48],
      [
        [-2.2, 3.8],
        [2, 3.8],
        [0.4, 6.5],
        [-0.4, 6.3],
      ],
      paint,
    ),
    ...door(front(3.42), 0.9, 0.2, { frame: trim, leaf: 0x2f5a48, wide: 1.05, high: 2.2 }),
    ...panes(front(3.42), [[-1.5, 1.75, 1.4, 1.05]], { frame: trim, cross: false }),
    ...[
      [
        [-4.7, 4.6],
        [0.1, 4.6],
      ],
      [
        [4.7, 4.6],
        [4.7, -4.4],
      ],
      [
        [4.7, -4.4],
        [-1, -4.4],
      ],
      [
        [-8.1, -2.4],
        [-8.1, 2.6],
      ],
      [
        [-8.1, 2.6],
        [-4.7, 2.6],
      ],
    ].flatMap(([[a, b], [c, d]]) =>
      rail([a, 0.2, b], [c, 0.2, d], 1, trim, { every: 0.85, thick: 0.08, bars: [1, 0.1] }),
    ),
  ];
}
/** A long house with a lower wing at +x and a deck behind it. */
export function wingHouse({ paint = 0x5a544c, trim = 0x4f6a5c } = {}) {
  const F = { frame: 0x3a423e };
  return [
    ...shell([-6.5, 0.7], [-1.1, 4.6], [0, 3.75, 6.5], paint, mix(paint, 0, 0.06)),
    ...shell([0.7, 3.6], [0, 3.6], [0, 2.75, 3.9], paint, mix(paint, 0, 0.06)),
    ...saddle([-7, 1.2], [-1.1, 4.6], [3.75, 6.5], { color: 0x463f3a, over: 0.6, deep: 0.28 }),
    ...saddle([0.9, 4.1], [0, 3.6], [2.75, 3.9], { color: 0x463f3a, over: 0.45, deep: 0.24 }),
    ...panes(
      front(4.6),
      [
        [-5, 1.65, 0.85, 1.25],
        [-1.1, 1.65, 0.85, 1.25],
      ],
      F,
    ),
    ...panes(rear(-1.1), [[-5.6, 1.65, 0.85, 1.25]], F),
    ...panes(
      left(-6.5),
      [
        [0.4, 1.65, 0.85, 1.25],
        [3, 1.65, 0.85, 1.25],
        [1.75, 4.6, 0.95, 1.05],
      ],
      F,
    ),
    ...panes(right(0.7), [[1.75, 4.9, 0.95, 1]], F),
    ...door(right(3.6), 0.95, 0, { frame: 0x3a423e, leaf: 0x3a4a42, wide: 1.1, high: 2.3 }),
    ...door(rear(-1.1), -2.6, 0.3, { frame: 0x3a423e, leaf: 0x3a4a42, wide: 1.1, high: 2.2 }),
    ...panes(right(3.6), [[2.6, 1.65, 0.8, 1.2]], F),
    ...panes(front(3.6), [[2.2, 1.65, 0.8, 1.2]], F),
    ...ledge(right(3.6), 0.95, 2.4, 1.3),
    ...deckOf([-5.4, 0], [-4.65, -1.2], 0.3, trim, [2]),
  ];
}
/** A house with its ridge along z, a lower wing at +x, +z, and the hatch of its cellar at -x. */
export function cornerHouse({ paint = 0x33505c } = {}) {
  const F = { frame: 0x26363d };
  const roof = { color: mix(paint, 0, 0.35), over: 0.55, deep: 0.28 };
  return [
    ...crossShell([-2.2, 3.4], [-3.3, 3.9], [0, 3.7, 6.45], paint, mix(paint, 0, 0.05)),
    ...shell([2.5, 6.5], [2.9, 6.4], [0, 2.7, 3.95], paint, mix(paint, 0, 0.05)),
    ...crossSaddle([-2.2, 3.4], [-3.8, 4.4], [3.7, 6.45], roof),
    ...saddle([2.7, 7], [2.9, 6.4], [2.7, 3.95], { ...roof, deep: 0.24 }),
    ...door(front(3.9), -0.95, 0, { frame: 0x26363d, leaf: 0x47524c, wide: 1.05, high: 2.25 }),
    ...ledge(front(3.9), -0.95, 2.35, 1.3),
    ...panes(
      front(3.9),
      [
        [1.1, 1.65, 0.85, 1.15],
        [0.6, 4.9, 1.2, 0.95],
      ],
      F,
    ),
    ...panes(right(6.5), [[5.6, 1.6, 0.85, 1.15]], F),
    ...door(right(6.5), 3.9, 0, { frame: 0x26363d, leaf: 0x47524c, wide: 1.05, high: 2.25 }),
    ...panes(right(3.4), [[-1.9, 1.6, 0.85, 1.15]], F),
    ...panes(
      left(-2.2),
      [
        [-2, 1.6, 0.85, 1.15],
        [2.1, 1.6, 0.85, 1.15],
      ],
      F,
    ),
    ...panes(
      rear(-3.3),
      [
        [2, 1.6, 0.85, 1.15],
        [0.6, 4.9, 1.2, 0.95],
      ],
      F,
    ),
    ...crossed(plate([-0.95, 1], [-2.2, 1.15], [-3.95, 0.05], 0.14, 0x3c5048)),
    ...block([-3.9, -2.2], [0, 0.12], [-1, 1.05], 0x26363d),
  ];
}
const gasTank = (x, z, y = 0.95) => [
  ...tube([x, y, z - 1.15], [x, y, z + 1.15], 0.5, 0.5, 8, 0x8f8f8d, { face: 0x9d9d9a }),
  ...[-0.75, 0.75].flatMap((d) =>
    block([x - 0.25, x + 0.25], [0, y - 0.4], [z + d - 0.07, z + d + 0.07], 0x55575a),
  ),
  ...block([x - 0.14, x + 0.14], [y + 0.45, y + 0.68], [z - 0.14, z + 0.14], 0x5f7a89),
];
/** A low house with its ridge along z, a door up some steps at -z, and gas tanks beside it. */
export function lowHouse({ paint = 0x50523f, tanks = true } = {}) {
  const F = { frame: mix(paint, 0xffffff, 0.12) };
  return [
    ...crossShell([-3.15, 3.15], [-4.4, 4.4], [0, 3.65, 5.35], paint, mix(paint, 0, 0.08)),
    ...block([-3.22, 3.22], [0, 1.05], [-4.47, 4.47], mix(paint, 0, 0.14)),
    ...crossSaddle([-3.15, 3.15], [-4.95, 4.95], [3.65, 5.35], {
      color: mix(paint, 0, 0.3),
      over: 0.55,
      deep: 0.26,
    }),
    ...[left(-3.15), right(3.15)].flatMap((face) => [
      ...panes(face, [[-1.9, 2.7, 1.55, 1]], F),
      ...panes(face, [[1.9, 2.7, 1.55, 1]], F),
    ]),
    ...panes(
      front(4.4),
      [
        [-1.6, 2.7, 1.55, 1],
        [1.6, 2.7, 1.55, 1],
      ],
      F,
    ),
    ...panes(rear(-4.4), [[2, 2.7, 1.2, 1]], F),
    ...[-1.6, 1.6].flatMap((u) => ledge(front(4.4), u, 3.2, 1.6)),
    ...door(rear(-4.4), 0, 1.15, {
      frame: mix(paint, 0xffffff, 0.12),
      leaf: 0x46543f,
      wide: 1.1,
      high: 2.15,
    }),
    ...ledge(rear(-4.4), 0, 3.4, 1.7),
    ...stairs([0, 0.1, -6.3], [0, 1.1, -4.5], 1.4, 0x5a5a4c),
    ...[-0.75, 0.75].flatMap((u) =>
      rail([u, 0.1, -6.3], [u, 1.1, -4.5], 1.1, 0x5a5a4c, { every: 0.9, snow: SNOW }),
    ),
    ...(tanks ? [...gasTank(3.85, 0.4), ...gasTank(-3.85, -0.8)] : []),
  ];
}
/** A small house with boards nailed over it, and a roof for a car at its side. */
export function boardedHouse({ paint = 0x33455a } = {}) {
  const wood = 0x54463a;
  const F = { frame: 0x77685e };
  const x = [-3.7, 2.1];
  const z = [-2.4, 3.5];
  const nail = (face, [u, y], [v, w]) => {
    const at = (a, b) =>
      face.axis === 'x' ? [face.at + face.way * 0.12, b, a] : [a, b, face.at + face.way * 0.12];
    return beam(
      at(u, y),
      at(v, w),
      face.axis === 'x' ? 0.07 : 0.22,
      0x7a5a3c,
      face.axis === 'x' ? 0.22 : 0.22,
    );
  };
  return [
    ...crossShell(x, z, [0, 2.95, 4.2], paint, mix(paint, 0, 0.06)),
    ...block([x[0] - 0.05, x[1] + 0.05], [0, 1.15], [z[0] - 0.05, z[1] + 0.05], wood),
    ...crossSaddle(x, [-2.85, 3.95], [2.95, 4.2], {
      color: 0x3a3330,
      over: 0.55,
      deep: 0.26,
      zm: -0.8,
    }),
    ...block([-6.2, -3.7], [2.6, 2.8], [-2.5, 0], 0x3a3330),
    ...block([-6.25, -3.7], [2.8, 3.08], [-2.6, 0.05], SNOW),
    ...[-2.4, -0.1].flatMap((w) => post(-6.05, w, [0, 2.6], 0.18, wood)),
    ...panes(
      front(z[1] + 0.05),
      [
        [-2.95, 1.6, 0.75, 1.4],
        [-0.1, 1.6, 0.75, 1.4],
        [0.95, 1.6, 0.75, 1.4],
      ],
      F,
    ),
    ...door(front(z[1] + 0.05), -1.75, 0.05, {
      frame: 0x77685e,
      leaf: 0x41604f,
      wide: 1,
      high: 2.2,
    }),
    ...panes(right(x[1] + 0.05), [[-0.7, 1.6, 0.8, 1.6]], F),
    ...panes(
      rear(z[0] - 0.05),
      [
        [0.9, 1.6, 0.75, 1.4],
        [-0.1, 1.6, 0.75, 1.4],
      ],
      F,
    ),
    ...door(left(x[0] - 0.05), -1.4, 0.05, {
      frame: 0x77685e,
      leaf: 0x41604f,
      wide: 1.1,
      high: 2.4,
    }),
    ...panes(left(x[0] - 0.05), [[1.4, 1.6, 0.8, 1.6]], F),
    ...[
      [
        [-2.7, 2.6],
        [-1.2, 2.95],
      ],
      [
        [-2.4, 1.75],
        [-1, 1.4],
      ],
      [
        [-2.3, 0.45],
        [-1.1, 0.95],
      ],
    ].flatMap(([a, b]) => nail(front(z[1] + 0.05), a, b)),
    ...[
      [
        [-2.1, 2],
        [-0.7, 1.9],
      ],
      [
        [-2.1, 1.5],
        [-0.8, 1.7],
      ],
      [
        [-2, 0.5],
        [-0.8, 1],
      ],
    ].flatMap(([a, b]) => nail(left(x[0] - 0.05), a, b)),
    ...[
      [
        [0, 2.75],
        [2, 2.5],
      ],
      [
        [-0.6, 2.25],
        [1.2, 2.2],
      ],
    ].flatMap(([a, b]) => nail(rear(z[0] - 0.05), a, b)),
    ...[
      [-0.9, 3.75, -0.6],
      [2.1, 3.7, 0.4],
    ].flatMap(([u, w, lean]) =>
      beam([u, 0.05, w], [u + lean * 0.4, 2.85, w - 0.2], 0.25, 0x5f4d40, 0.07),
    ),
  ];
}
export const boardedHouseOnPier = () => [
  ...moved(boardedHouse({ paint: 0x685b57 }), [1.1, 4.1, -1.55]),
  ...moved(
    facing(1, { x: [-8.2, 4.5], y: [0, 5.1], z: [2.5, 7] }, (r) => dock(r, { seed: 3 })),
    [0, 0, 0],
  ),
];
const pierAlongX = (x, z, seed = 1) => facing(1, { x, y: [0, 5.1], z }, (r) => dock(r, { seed }));
const YELLOW = 0x91702a;
const SHUT = 0x5c5148;
/** Three cabins of the fishing village on their piers. */
export const pierCabinA = () => [
  ...moved(
    lakeCabin(
      { x: [-5.7, 2.4], y: [0, 5.55], z: [-0.9, 5.3] },
      { porch: true, end: true, shutters: SHUT },
    ),
    [0, 4.2, 0],
  ),
  ...pierAlongX([-8.3, 4.6], [-5.4, -1], 2),
];
export const pierCabinB = () => [
  ...moved(
    facing(2, { x: [-5.9, 1.9], y: [0, 5.55], z: [-4.2, 2.3] }, (r) =>
      lakeCabin(r, { porch: true, end: true, shutters: SHUT }),
    ),
    [0, 3.9, 0],
  ),
  ...dock({ x: [1.9, 6.1], y: [0, 5.1], z: [-2.6, 4.7] }, { seed: 4 }),
  ...pierAlongX([-4.9, 1.9], [2.5, 7], 5),
];
export const pierCabinC = () => [
  ...moved(
    facing(3, { x: [-5.4, 1], y: [0, 5.55], z: [-4.4, 2.3] }, (r) =>
      lakeCabin(r, { porch: true, walls: YELLOW, shutters: SHUT }),
    ),
    [0, 4.65, 0],
  ),
  ...swung(dock({ x: [2.1, 6.4], y: [0, 5.1], z: [-9, 4.4] }, { seed: 6 }), 0.1, [4.2, -2.3]),
  ...pierAlongX([-5.1, 1.4], [2, 6.8], 7),
];

/** The petrol station: a barrel vault with a workshop, and the shop with its roof over the pumps. */
export function petrolStation() {
  const blue = 0x565f73;
  const mauve = 0x686372;
  const arch = [
    [0.45, 2],
    [0.35, 4.2],
    [-0.6, 6.2],
    [-2.2, 7.6],
    [-4.1, 7.95],
    [-6.1, 7.4],
    [-7.8, 5.8],
    [-8.6, 3.9],
    [-8.7, 2],
  ];
  const over = arch.map(([z, y]) => [-4.1 + (z + 4.1) * 1.03, y + (y > 2 ? 0.12 : 0)]);
  const snow = arch.slice(1, -1).map(([z, y]) => [-4.1 + (z + 4.1) * 1.02, y + 0.42]);
  const roof = (list, [a, b], color) =>
    list.slice(1).flatMap(([z, y], i) => {
      const [pz, py] = list[i];
      return between(
        [
          [a, py, pz],
          [b, py, pz],
          [b, y, z],
          [a, y, z],
        ],
        [
          [a, py + 0.14, pz],
          [b, py + 0.14, pz],
          [b, y + 0.14, z],
          [a, y + 0.14, z],
        ],
        { sides: color },
      );
    });
  return [
    ...block([-10.2, 9.4], [1.4, 2], [-8.9, 6], 0x565a5c),
    ...[-9.9, 5.7].flatMap((x) => wall('x', [x, x + 0.15], arch, blue)),
    ...roof(over, [-10.1, 6], 0x4a5060),
    ...roof(snow, [-10.1, 6], SNOW),
    // The workshop's gate, a door and windows.
    ...onWall(right(5.85), [-4, -0.7], [2, 5.6], 0.1, 0x74484a),
    ...steps(2, 5.6, 0.6).flatMap(([y]) =>
      onWall(right(5.85), [-4, -0.7], [y, y + 0.05], 0.14, 0x5d3a3c),
    ),
    ...panes(
      right(5.85),
      [
        [-6.3, 4, 1.3, 1.3],
        [0, 4, 0.7, 1.3],
      ],
      { frame: 0x8f8a7c },
    ),
    ...panes(left(-9.9), [[-6.4, 4, 1.3, 1.3]], { frame: 0x8f8a7c }),
    ...door(left(-9.9), -1, 2, { frame: 0x7a5a50, leaf: 0x4a5264, wide: 1.1, high: 2.5 }),
    ...block([-2.9, 6.3], [2, 6.4], [0.3, 5.8], mauve),
    ...block([-3.1, 9.4], [6.4, 6.95], [0.2, 6], 0x7a7580),
    ...block([-3, 9.3], [6.95, 7.3], [0.3, 5.9], SNOW, { top: { x: [-2.6, 8.9], z: [0.7, 5.5] } }),
    ...[
      [8.9, 0.7],
      [8.9, 5.4],
    ].flatMap(([x, z]) => post(x, z, [2, 6.4], 0.16, 0x4d5054)),
    ...block([-1.5, 2.2], [2, 5.6], [5.8, 8.2], mauve, { lid: SNOW }),
    ...panes(
      front(5.8),
      [
        [3.4, 5.6, 1.6, 0.45],
        [5.2, 5.6, 1.3, 0.45],
      ],
      { frame: 0x8f8a7c, cross: false },
    ),
    ...door(right(6.3), 3.4, 2, { frame: 0x8f8a7c, leaf: 0x4a5264, wide: 1.1, high: 2.4 }),
    ...panes(
      right(6.3),
      [
        [1.6, 4, 1, 1.4],
        [5, 4, 0.9, 1],
      ],
      { frame: 0x8f8a7c },
    ),
    ...block([8, 8.25], [6.8, 8.6], [4.6, 8.2], 0x6d4446),
    ...moved(gasTank(0, 0), [-3.8, 2, 3.4]),
    // A piece of a stair and boards that lie beside it.
    ...moved(
      leaning(
        lattice(
          [
            [-0.8, 0, -3],
            [-0.8, 0, 3],
          ],
          [
            [0.8, 0, -3],
            [0.8, 0, 3],
          ],
          8,
          0.12,
          0x6a5148,
          { both: false },
        ),
        'x',
        0.42,
      ),
      [-11.6, 1.7, 5.8],
    ),
    ...[-0.9, 0.9].flatMap((s) => beam([-11.6 + s, 0.5, 3], [-11.6 + s, 3, 8.5], 0.16, 0x6a5148)),
    ...[0, 1, 2, 3].flatMap((i) =>
      beam([-4.3 + i * 0.5, 1.9, 7.8], [-3.1 - i * 0.5, 2, 11], 0.24, 0x676878, 0.06),
    ),
  ];
}

/** A cabin of dark timber on a base of stone: its porch runs along +z and around the end at +x, under one roof. */
export function porchCabin({
  x = [-4, 3.6],
  z = [-3.4, 1.3],
  zm = -1,
  lift = 0,
  eaves = 2.8,
  ridge = 5.2,
  paint = 0x504d4a,
  stone = 0x5b5855,
  out = 3.6,
  end = 5.2,
  tall = 7.2,
  railing = true,
} = {}) {
  const trim = mix(paint, 0xffffff, 0.12);
  const floor = 0.15 + lift;
  const [e, r] = [eaves + lift, ridge + lift];
  const slope = (r - e) / (z[1] - zm);
  const roofX = [x[0] - 0.4, end + 0.25];
  const F = front(z[1]);
  const posts = [x[0] + 0.1, x[0] + 2.4, x[0] + 4.6, x[1], end - 0.15];
  const bars = (a, b) =>
    railing ? rail(a, b, 0.95, trim, { every: 0.5, thick: 0.07, bars: [1, 0.12], snow: SNOW }) : [];
  return [
    ...block([x[0] - 0.2, end], [lift ? lift - 0.25 : 0, floor], [z[0] - 0.15, out - 0.35], trim, {
      lid: mix(trim, 0, 0.1),
    }),
    ...(lift
      ? [
          ...posts.flatMap((u) =>
            [z[0], z[1], out - 0.5].flatMap((w) =>
              post(u, w, [0, floor], 0.24, mix(paint, 0, 0.1)),
            ),
          ),
          ...block([x[0], x[1]], [0.5, floor], z, stone),
        ]
      : []),
    ...shell(x, z, [floor, e, r - 0.1], paint, mix(paint, 0, 0.05)),
    ...block([x[0] - 0.05, x[1] + 0.05], [floor, floor + 0.95], [z[0] - 0.05, z[1] + 0.05], stone),
    ...[...x, mid(x)].flatMap((u) => z.flatMap((w) => post(u, w, [floor, e], 0.2, trim))),
    ...saddle(roofX, z, [e, r], {
      color: mix(paint, 0, 0.25),
      zm,
      over: 0.5,
      deep: 0.3,
      snow: true,
    }),
    ...plate(
      roofX,
      [z[1] + 0.4, e - slope * 0.4 + 0.14],
      [out, e - 0.05 - 0.2],
      0.12,
      mix(paint, 0, 0.25),
    ),
    ...plate(
      [roofX[0] + 0.05, roofX[1] - 0.05],
      [z[1] + 0.3, e - slope * 0.3 + 0.3],
      [out + 0.05, e - 0.12],
      0.3,
      SNOW,
    ),
    ...posts.flatMap((u) => post(u, out - 0.5, [floor, e - 0.1], 0.2, trim)),
    ...[z[0] + 0.1, zm].flatMap((w) => post(end - 0.15, w, [floor, e + 0.1], 0.2, trim)),
    ...bars([x[0] + 0.1, floor, out - 0.5], [x[0] + 4, floor, out - 0.5]),
    ...bars([x[0] + 5.4, floor, out - 0.5], [end - 0.15, floor, out - 0.5]),
    ...bars([end - 0.15, floor, out - 0.5], [end - 0.15, floor, z[0]]),
    ...door(F, x[0] + 4.6, floor, { frame: trim, leaf: 0x3a3733, wide: 1, high: 2.1 }),
    ...panes(
      F,
      [
        [x[0] + 2.6, floor + 1.6, 1, 1.15],
        [x[1] - 1.3, floor + 1.6, 1.05, 1.15],
      ],
      { frame: trim },
    ),
    ...panes(rear(z[0]), [[x[0] + 2, floor + 1.7, 1.05, 1.1]], { frame: trim }),
    ...panes(right(x[1]), [[z[0] + 1.4, floor + 1.7, 1.05, 1.1]], { frame: trim }),
    ...[F, rear(z[0])].flatMap((face) => {
      const at = face.at + face.way * 0.1;
      return beam(
        [x[1] - 1.8, floor + 1.4, at],
        [x[1] - 0.7, floor + 1.75, at],
        0.06,
        0x75593f,
        0.2,
      );
    }),
    ...block([x[0] - 0.5, x[0] + 0.15], [0, tall + lift - 0.15], [zm - 0.6, zm + 0.6], stone, {
      lid: COLORS.black,
    }),
    ...block(
      [x[0] - 0.58, x[0] + 0.23],
      [tall + lift - 0.15, tall + lift],
      [zm - 0.68, zm + 0.68],
      mix(stone, 0, 0.2),
      { lid: SNOW },
    ),
  ];
}
/** The same kind of cabin with a wing: the ridge of the main part runs along z, that of the wing towards -x; the porch is at +x. */
export function cornerCabin({ paint = 0x504d4a, stone = 0x5b5855, drifts = false } = {}) {
  const trim = mix(paint, 0xffffff, 0.12);
  const [e, r] = [2.85, 5.15];
  const main = { x: [-2.2, 2.2], z: [-5.9, 3.7] };
  const wing = { x: [-5.9, -2.2], z: [-2.6, 1.6] };
  const roof = { color: mix(paint, 0, 0.25), over: 0.5, deep: 0.3 };
  const glass = { frame: trim };
  return [
    ...block([-6.1, 4.6], [0, 0.15], [wing.z[0] - 0.2, wing.z[1] + 0.2], trim),
    ...block([-2.4, 4.6], [0, 0.15], [-6.1, 3.9], trim),
    ...crossShell(main.x, main.z, [0.15, e, r - 0.1], paint, mix(paint, 0, 0.05)),
    ...shell(wing.x, wing.z, [0.15, e, r - 0.4], paint, mix(paint, 0, 0.05)),
    ...block(
      [main.x[0] - 0.05, main.x[1] + 0.05],
      [0.15, 1.05],
      [main.z[0] - 0.05, main.z[1] + 0.05],
      stone,
    ),
    ...block(
      [wing.x[0] - 0.05, wing.x[1]],
      [0.15, 1.05],
      [wing.z[0] - 0.05, wing.z[1] + 0.05],
      stone,
    ),
    ...crossSaddle(main.x, [-6.4, 4.2], [e, r], roof),
    ...saddle([-6.4, -0.6], wing.z, [e, r - 0.3], roof),
    ...crossed(plate([-6.4, 4.2], [2.55, e - 0.25], [4.75, e - 0.4], 0.12, mix(paint, 0, 0.25))),
    ...crossed(plate([-6.35, 4.15], [2.5, e - 0.08], [4.8, e - 0.25], 0.3, SNOW)),
    ...[-5.9, -3.2, -0.6, 1.8, 3.6].flatMap((w) => post(4.3, w, [0.15, e - 0.3], 0.2, trim)),
    ...rail([4.3, 0.15, -5.9], [4.3, 0.15, -1], 0.95, trim, {
      every: 0.5,
      thick: 0.07,
      bars: [1, 0.12],
      snow: SNOW,
    }),
    ...rail([4.3, 0.15, 0.4], [4.3, 0.15, 3.6], 0.95, trim, {
      every: 0.5,
      thick: 0.07,
      bars: [1, 0.12],
      snow: SNOW,
    }),
    ...door(rear(main.z[0]), 1.3, 0.15, { frame: trim, leaf: 0x3a3733, wide: 1, high: 2.1 }),
    ...door(right(main.x[1]), -0.3, 0.15, { frame: trim, leaf: 0x3a3733, wide: 1, high: 2.1 }),
    ...panes(
      right(main.x[1]),
      [
        [-2.8, 1.75, 1.05, 1.15],
        [2.2, 1.75, 1.05, 1.15],
      ],
      glass,
    ),
    ...panes(front(wing.z[1]), [[-4.6, 1.75, 1.05, 1.1]], glass),
    ...panes(rear(wing.z[0]), [[-4.2, 1.75, 1.05, 1.1]], glass),
    ...panes(left(wing.x[0]), [[-0.5, 1.75, 1.05, 1.1]], glass),
    ...panes(rear(main.z[0]), [[-1, 1.75, 1, 1.1]], glass),
    ...block([-0.6, 0.6], [0, 7.05], [3.6, 4.25], stone, { lid: COLORS.black }),
    ...block([-0.68, 0.68], [7.05, 7.2], [3.52, 4.33], mix(stone, 0, 0.2), { lid: SNOW }),
    ...(drifts
      ? [
          [-1, 5],
          [3, 4.8],
          [-5.5, 2.6],
          [5, -1],
          [4.4, -5],
          [-3.5, -4],
        ].flatMap(([a, b], i) =>
          drift(
            { x: [a - 2, a + 2], y: [-0.5, 1.5 + (i % 3) * 0.4], z: [b - 1.6, b + 1.6] },
            i + 2,
          ),
        )
      : []),
  ];
}
/** A windbreak of tall boards along x. */
export const windbreak = (room, seed = 1, color = 0x7b7066) => {
  const next = chance(seed);
  const z = mid(room.z);
  return [
    ...steps(room.x[0], room.x[1], 0.36).flatMap(([a, b]) => {
      const lean = (next() - 0.5) * 0.12;
      const top = room.y[1] - next() * 0.35;
      return next() < 0.05
        ? []
        : beam(
            [mid([a, b]), room.y[0], z],
            [mid([a, b]) + lean, top, z],
            0.27,
            mix(color, next() < 0.5 ? 0 : 0xffffff, next() * 0.14),
            0.06,
          );
    }),
    ...[0.42, 0.55]
      .slice(0, 1)
      .flatMap((f) =>
        beam(
          [room.x[0], room.y[0] + size(room.y) * f, z + 0.09],
          [room.x[1], room.y[0] + size(room.y) * f, z + 0.09],
          0.09,
          color,
          0.24,
        ),
      ),
  ];
};
export const cabinOnHill = () => [
  ...moved(
    facing(2, { x: [-6.4, 4.8], y: [0, 7.2], z: [-6.4, 4.4] }, () =>
      cornerCabin({ paint: 0x574c45, stone: 0x5d534c, drifts: true }),
    ),
    [-1.7, 5.95, 0.3],
  ),
  ...[
    [-4, 4],
    [-4, -4],
    [1.5, 4],
    [1.5, -3],
    [-1, 0],
  ].flatMap(([a, b]) => post(a, b, [5.2, 6.1], 0.24, 0x4d443d)),
  ...moved(swung(windbreak({ x: [-3.3, 3.3], y: [0, 3], z: [-0.1, 0.1] }, 3), 0.56), [6.6, 0, -4]),
];
/** A tall narrow cabin with boards over its windows and a way of planks to it. */
export function shutCabin() {
  const wall0 = 0x4d4641;
  const trim = 0x80786c;
  const x = [-1.25, 4.1];
  const z = [-3.25, 0.5];
  const old = 0x6b5f50;
  return [
    ...shell(x, z, [0, 4.1, 6.4], wall0, 0x453f3b),
    ...x.flatMap((u) => z.flatMap((w) => post(u, w, [0, 4.1], 0.22, trim))),
    ...[1.7, 4.05].flatMap((y) => [
      ...z.flatMap((w) => onWall(w > 0 ? front(w) : rear(w), x, [y - 0.08, y + 0.08], 0.08, trim)),
      ...x.flatMap((u) => onWall(u > 0 ? right(u) : left(u), z, [y - 0.08, y + 0.08], 0.08, trim)),
    ]),
    ...saddle([-1.75, 4.6], z, [4.1, 6.5], { color: 0x3f3833, over: 0.65, deep: 0.28 }),
    ...door(front(z[1]), 1.5, 1.7, { frame: trim, leaf: 0x7a7064, wide: 1, high: 2.1 }),
    ...[
      [front(z[1]), 0],
      [front(z[1]), 3],
      [rear(z[0]), 0],
      [rear(z[0]), 2.8],
    ].flatMap(([face, u]) => [
      ...pane(face, u, 3.3, [0.9, 0.95], { frame: trim }),
      ...onWall(face, [u - 0.65, u + 0.7], [3.05, 3.5], 0.14, old),
    ]),
    ...onWall(right(x[1]), [-2.6, 0], [1.1, 2.3], 0.9, 0x50583f),
    ...stairs([1.5, 0.2, 2.4], [1.5, 1.6, 0.6], 1.6, old),
    ...block([0.7, 2.3], [0.85, 1.05], [1.3, 4.2], old),
    ...[
      [-1.9, 6, 1, 0.5, 5.3, 0.6],
      [2.6, 6.2, -2.6, 4.5, 6.5, -2.5],
      [2.8, 5.7, 0.3, 4.4, 5.9, 0.1],
    ].flatMap(([a, b, c, d, e, f]) => beam([a, b, c], [d, e, f], 0.25, old, 0.07)),
    ...Array.from({ length: 6 }, (_, i) => -5.2 + i * 0.72).flatMap((w) =>
      beam([-6.3, 2.75, w], [-3.3, 0.2, w], 0.07, mix(old, 0, 0.25), 0.55),
    ),
  ];
}
export const shedWithHut = () => [
  ...moved(hayShed(), [5.5, 0.6, 2.95]),
  ...moved(swung(boardHut(), 0.28), [-5.6, 0.4, 2]),
  ...windbreak({ x: [-1, 12.6], y: [0.5, 3.6], z: [-2.3, -2.1] }, 4),
  ...moved(
    swung(windbreak({ x: [-6.3, 6.3], y: [0, 2.9], z: [-0.1, 0.1] }, 5), 0.28),
    [-7.2, 0, -0.4],
  ),
];
/** A water tower with two troughs that lead the water down. */
export function waterTower() {
  const wood = 0x5f5344;
  const old = 0x6e6250;
  const c = [-8, -3.4];
  const legs = [
    [-2, 0],
    [0, -2],
    [2, 0],
    [0, 2],
  ].map(([a, b]) => [c[0] + a, c[1] + b]);
  const trough = (list) =>
    list.slice(1).flatMap((p, i) => {
      const q = list[i];
      const flat = Math.hypot(p[0] - q[0], p[2] - q[2]);
      const side = [((p[2] - q[2]) / flat) * 0.6, 0, (-(p[0] - q[0]) / flat) * 0.6];
      return [
        ...beam(q, p, 1.2, old, 0.1),
        ...[-1, 1].flatMap((s) =>
          beam(
            q.map((v, k) => v + side[k] * s + (k === 1 ? 0.3 : 0)),
            p.map((v, k) => v + side[k] * s + (k === 1 ? 0.3 : 0)),
            0.09,
            mix(old, 0, 0.12),
            0.7,
          ),
        ),
      ];
    });
  return [
    ...legs.flatMap(([a, b], i) => {
      const [d, e] = legs[(i + 1) % 4];
      const low = ([u, w]) => [c[0] + (u - c[0]) * 1.12, 2.6, c[1] + (w - c[1]) * 1.12];
      return [
        ...beam(low([a, b]), [a, 7.6, b], 0.42, wood),
        ...beam(low([a, b]), [d, 7.3, e], 0.26, mix(wood, 0, 0.1)),
        ...beam(low([d, e]), [a, 7.3, b], 0.26, mix(wood, 0, 0.1)),
      ];
    }),
    ...moved(swung(block([-2.1, 2.1], [7.6, 7.95], [-2.1, 2.1], old, { lid: SNOW }), Math.PI / 4), [
      c[0],
      0,
      c[1],
    ]),
    ...tube([c[0], 7.95, c[1]], [c[0], 12, c[1]], 1.75, 1.65, 10, wood),
    ...[8.6, 9.8, 11].flatMap((y) =>
      tube([c[0], y, c[1]], [c[0], y + 0.14, c[1]], 1.8, 1.8, 10, mix(wood, 0, 0.35), {
        ends: false,
      }),
    ),
    ...tip(ring(10, 12, 2.15, 0.5, c), [c[0], 13.1, c[1]], 0x5a4c3f, 0x4a3e34),
    ...tip(ring(10, 12.35, 1.6, 0.5, c), [c[0], 13.35, c[1]], SNOW),
    ...block([c[0] - 0.15, c[0] + 0.15], [13, 13.5], [c[1] - 0.15, c[1] + 0.15], wood),
    ...beam([c[0] - 1.4, 11.9, c[1] - 1.2], [c[0] - 2.8, 6.3, c[1] - 4.4], 0.3, wood),
    ...[0.35, 0.65].flatMap((s) =>
      beam([c[0] + 1.5, 7.9, c[1] + 0.5 + s], [c[0] + 1.6, 12, c[1] + 0.4 + s], 0.08, wood),
    ),
    ...trough([
      [-6.3, 7.2, -1.2],
      [-2.6, 6.2, 1.9],
      [0.8, 5, 5],
    ]),
    ...trough([
      [0.4, 4.7, 5.1],
      [4.5, 3.4, 1.4],
      [8.6, 1.9, -2.3],
      [13, 0.3, -6.2],
    ]),
    // The remains of a stair and boards below it.
    ...lattice(
      [
        [-10, 4.4, 2.8],
        [-5.2, 5.6, 8.3],
      ],
      [
        [-8.9, 4.4, 2],
        [-4.2, 5.6, 7.5],
      ],
      9,
      0.14,
      0x4d3a30,
      { both: false },
    ),
    ...[
      [
        [-10, 4.4, 2.8],
        [-5.2, 5.6, 8.3],
      ],
      [
        [-8.9, 4.4, 2],
        [-4.2, 5.6, 7.5],
      ],
    ].flatMap(([a, b]) => beam(a, b, 0.18, 0x4d3a30)),
    ...[0, 1, 2, 3].flatMap((i) =>
      beam(
        [-7.8 + i * 0.3, 4.9, 4 + i * 0.6],
        [-4 + i * 0.2, 5.1, 6.4 - i * 0.7],
        0.24,
        0x676878,
        0.06,
      ),
    ),
    ...Array.from({ length: 5 }, (_, i) =>
      block([-12.8 + i * 0.55, -12.4 + i * 0.55], [5.6, 5.7], [5.7 + i * 0.3, 7.6 + i * 0.3], old),
    ).flat(),
  ];
}

/** Boards that are left of a wooden building of the mine: walls with gaps along x or z, as `kind` says. */
export function mineWall(
  room,
  { axis = 'x', gaps = [], beamAt = [0.5], foot = true, seed = 1, thin = 0.1, ragged = 0.25 } = {},
) {
  const wood = 0x5a4d43;
  const next = chance(seed);
  const span = axis === 'x' ? room.x : room.z;
  const c = axis === 'x' ? mid(room.z) : mid(room.x);
  const [y0, y1] = room.y;
  const h = y1 - y0;
  const put = (u, y, d, color) =>
    axis === 'x'
      ? block(u, y, [c + d[0], c + d[1]], color)
      : block([c + d[0], c + d[1]], y, u, color);
  const isOpen = (u, y) =>
    gaps.some(
      ([a, b, low = 0, high = 1]) =>
        u > span[0] + size(span) * a && u < span[0] + size(span) * b && y >= low && y < high,
    );
  return [
    ...steps(...span, 0.34).flatMap(([a, b]) => {
      const u = mid([a, b]);
      const top = 1 - next() * ragged;
      const color = mix(wood, next() < 0.5 ? 0 : 0x8a7a6c, next() * 0.25);
      if (next() < 0.07) return [];
      const cuts = gaps.filter(
        ([p, q]) => u > span[0] + size(span) * p && u < span[0] + size(span) * q,
      );
      if (!cuts.length)
        return put(
          [a + 0.02, b - 0.03],
          [y0 + 0.12 * h, y0 + top * h],
          [-thin / 2, thin / 2],
          color,
        );
      const [, , low = 0, high = 1] = cuts[0];
      return [
        ...(low > 0.14
          ? put([a + 0.02, b - 0.03], [y0 + 0.12 * h, y0 + low * h], [-thin / 2, thin / 2], color)
          : []),
        ...(high < 0.95
          ? put([a + 0.02, b - 0.03], [y0 + high * h, y0 + top * h], [-thin / 2, thin / 2], color)
          : []),
      ];
    }),
    ...beamAt.flatMap((f) =>
      put(
        span,
        [y0 + f * h - 0.09, y0 + f * h + 0.09],
        [thin / 2, thin / 2 + 0.09],
        mix(wood, 0xffffff, 0.08),
      ),
    ),
    ...(foot
      ? steps(...span, size(span) / 2).flatMap(([a, b]) =>
          isOpen(mid([a, b]), 0.01)
            ? []
            : put([a, b], [y0, y0 + h * 0.13], [-0.15, 0.15], mix(wood, 0, 0.15)),
        )
      : []),
    ...gaps.flatMap(([a, b, low = 0, high = 1]) => {
      const [p, q] = [span[0] + size(span) * a, span[0] + size(span) * b];
      const c0 = mix(wood, 0, 0.12);
      return [
        ...put(
          [p - 0.09, p + 0.09],
          [y0 + low * h, y0 + Math.min(high, 0.97) * h],
          [-0.09, 0.09],
          c0,
        ),
        ...put(
          [q - 0.09, q + 0.09],
          [y0 + low * h, y0 + Math.min(high, 0.97) * h],
          [-0.09, 0.09],
          c0,
        ),
        ...(high < 1 ? put([p, q], [y0 + high * h, y0 + high * h + 0.15], [-0.09, 0.09], c0) : []),
        ...(low > 0 ? put([p, q], [y0 + low * h - 0.1, y0 + low * h], [-0.09, 0.09], c0) : []),
      ];
    }),
  ];
}
/** The front of the mill: two pieces of wall under a bare gable. */
export const millGable = (room) => {
  const wood = 0x5a4d43;
  const z = mid(room.z);
  const [a, b] = [-4.2, 3.4];
  return [
    ...mineWall({ x: [a, -2.4], y: [-2.4, 2], z: [z - 0.1, z + 0.1] }, { seed: 2, ragged: 0 }),
    ...mineWall({ x: [1.6, b], y: [-2.4, 2], z: [z - 0.1, z + 0.1] }, { seed: 3, ragged: 0 }),
    ...beam([a - 0.3, 2, z], [b + 0.3, 2, z], 0.2, wood),
    ...beam([a - 0.5, 2, z], [mid([a, b]), 5, z], 0.14, wood),
    ...beam([b + 0.5, 2, z], [mid([a, b]), 5, z], 0.14, wood),
    ...beam([mid([a, b]), 2, z], [mid([a, b]), 5, z], 0.1, wood),
    ...beam([-1.2, 3.3, z], [2, 3.3, z], 0.1, wood),
    ...[-2.4, 0.7, 1.9].flatMap((x) =>
      beam([x, 2, z], [x, 5 - Math.abs(x + 0.4) * 0.75, z], 0.08, wood),
    ),
  ];
};
/** The frame over a shaft with its wheel. */
export const headframe = () => {
  const wood = 0x4d4038;
  const snow = 0x9db7c0;
  return [
    ...[-1.6, 1.6].flatMap((x) => [
      ...beam([x, -2.4, 1.6], [x, 4.8, 1.6], 0.24, wood),
      ...beam([x, -2.4, -2.6], [x, 3.4, 1.5], 0.24, wood),
      ...beam([x, -1.4, 1.6], [x, -1.4, -1.8], 0.18, wood),
      ...beam([x, 1.6, 1.6], [x, 1.6, 0.2], 0.18, wood),
      ...beam([x, -1.3, 0], [x, 0.8, 1.6], 0.14, wood),
      ...beam([x, 0.8, 0], [x, -1.3, 1.4], 0.14, wood),
    ]),
    ...[1.45, 3.5, 4.6].flatMap((y) => [
      ...beam([-1.75, y, 1.6], [1.75, y, 1.6], 0.24, wood),
      ...block([-1.6, 1.6], [y + 0.12, y + 0.2], [1.48, 1.72], snow),
    ]),
    ...[-1, 1].flatMap((s) => [
      ...beam([s * 1.1, 1.6, 1.6], [s * 0.15, 3.4, 1.6], 0.16, wood),
      ...[0.35, 0.75].flatMap((u) => beam([s * u, 3.6, 1.6], [s * u, 4.6, 1.6], 0.09, wood)),
    ]),
    ...Array.from({ length: 10 }, (_, i) => {
      const p = (k, r) => [
        0,
        4.6 + Math.sin((k / 10) * 2 * Math.PI) * r,
        1.7 + Math.cos((k / 10) * 2 * Math.PI) * r,
      ];
      return [
        ...beam(p(i, 0.95), p(i + 1, 0.95), 0.14, 0x3f2d2c),
        ...beam(p(i, 0.1), p(i, 0.95), 0.05, 0x3f2d2c),
      ];
    }).flat(),
    ...tube([-0.4, 4.6, 1.7], [0.4, 4.6, 1.7], 0.1, 0.1, 6, 0x3f2d2c),
  ];
};
const curvedTrack = (line, wide = 1.2) => {
  const wood = 0x5a4a3f;
  return line.slice(1).flatMap(([x, y, z], i) => {
    const [a, b, c] = line[i];
    return [
      ...[-1, 1].flatMap((s) =>
        beam([a + (s * wide) / 2, b + 0.1, c], [x + (s * wide) / 2, y + 0.1, z], 0.08, 0x4b3d3a),
      ),
      ...[0.25, 0.75].flatMap((f) => {
        const p = along([a, b, c], [x, y, z], f);
        return beam(
          [p[0] - wide * 0.75, p[1], p[2]],
          [p[0] + wide * 0.75, p[1], p[2]],
          0.2,
          wood,
          0.12,
        );
      }),
    ];
  });
};
export const mineTrack = (room) =>
  curvedTrack(
    Array.from({ length: 7 }, (_, i) => {
      const f = i / 6;
      return [
        mid(room.x) + (size(room.x) > 2.2 ? (f * f - 0.4) * 0.9 : 0),
        room.y[0] + 0.06,
        room.z[0] + f * size(room.z),
      ];
    }),
    Math.min(1.2, size(room.x) * 0.55),
  );
/** The way into the gold mine: boulders around a frame of timber, with rails that come out. */
export const goldMineMouth = () => {
  const blue = 0x33404e;
  const wood = 0x5c4a3d;
  return [
    ...[
      [-3.6, 1, 1.3, 1.6, 1.5, 2.2],
      [3.6, 1, 1.4, 1.6, 1.6, 2.2],
      [-2.3, 3, 2.6, 1.3, 1, 1.2],
      [2.3, 3.2, 2.7, 1.4, 1, 1.2],
      [-1.5, 4.8, 3, 1.2, 0.9, 1],
      [1.6, 4.9, 3, 1.2, 0.9, 1],
      [0.1, 5.6, 3, 1.3, 0.9, 1],
    ].flatMap(([x, y, z, a, b, c], i) =>
      rock(
        { x: [x - a, x + a], y: [y - b, y + b], z: [z - c, z + c] },
        { seed: i + 3, stone: mix(blue, i % 2 ? 0 : 0xffffff, 0.06), snow: 0.75 },
      ),
    ),
    ...[-0.95, 0.95].flatMap((x) => post(x, 3.3, [0, 2.4], 0.3, wood)),
    ...beam([-1.3, 2.45, 3.3], [1.3, 2.45, 3.3], 0.32, wood),
    ...[2.95, 3.5, 4, 4.5].flatMap((y, i) =>
      beam(
        [-1.5 + i * 0.15, y, 3.6],
        [1.5 - i * 0.12, y + 0.06, 3.6],
        0.12,
        mix(wood, i % 2 ? 0 : 0xffffff, 0.08),
        0.4,
      ),
    ),
    ...wall(
      'z',
      [3.5, 3.6],
      [
        [-0.85, 0],
        [0.85, 0],
        [0.85, 2.3],
        [-0.85, 2.3],
      ],
      COLORS.black,
    ),
    ...curvedTrack(
      [
        [0, 0.05, 5],
        [0, 0.05, 2],
        [0, 0.05, 0],
        [0, -0.2, -2],
        [0.15, -0.7, -4.5],
        [0.6, -1.4, -7],
        [1.3, -2.1, -9.4],
      ],
      1.1,
    ),
  ];
};
/** The passage behind it: boards on both sides, a roof, props and rails. */
export const goldMinePassage = () => {
  const wood = 0x4a3426;
  const stone = 0x6f685a;
  return [
    ...[-2, 2].flatMap((x) => [
      ...wall(
        'x',
        [x - 0.1, x + 0.1],
        [
          [-6.2, -2.3],
          [6.2, -2.1],
          [6.2, 2],
          [-4, 2],
        ],
        stone,
      ),
      ...[-1.4, -0.85, -0.25, 0.3, 0.75].flatMap((y) =>
        beam([x * 1.05, y, -0.1], [x * 1.05, y, 6.8], 0.08, wood, 0.24),
      ),
    ]),
    ...block([-2, 2], [1.95, 2.15], [-4, 6.2], stone),
    ...[-4.2, 0, 4.6].flatMap((z) => [
      ...[-1.1, 1.1].flatMap((x) =>
        beam([x, -1.6, z], [x * 0.95, 1.5, z + (z < -4 ? 1 : 0)], 0.26, wood),
      ),
      ...beam(
        [-1.35, 1.3, z + (z < -4 ? 0.9 : 0)],
        [1.35, 1.2, z + (z < -4 ? 0.9 : 0)],
        0.28,
        wood,
      ),
    ]),
    ...curvedTrack(
      [
        [0, -1.55, 5.6],
        [0, -1.55, 0],
        [0, -1.8, -3],
        [0, -2.3, -6.6],
      ],
      1.1,
    ),
  ];
};
/** A log cabin of which one corner still stands. */
export const cornerOfLogs = () => {
  const old = 0x5d656b;
  const next = chance(8);
  const row = (a, b, y) =>
    beam(
      [a[0], y, a[1]],
      [b[0], y, b[1]],
      0.26,
      mix(old, next() < 0.5 ? 0 : 0xffffff, next() * 0.12),
      0.3,
    );
  return [
    ...[0.1, 0.42].flatMap((y) => [
      ...row([-2.8, -2.5], [2.8, -2.5], y),
      ...row([-2.7, 3], [1, 3], y),
      ...row([-2.7, -2.5], [-2.7, 3], y),
      ...row([2.8, -2.5], [2.8, 3], y),
    ]),
    ...Array.from({ length: 8 }, (_, i) => 0.75 + i * 0.33).flatMap((y, i) => [
      ...row([0.5 + (i % 3) * 0.25, -2.5], [3.1, -2.5], y),
      ...row([2.8, -2.8], [2.8, 0.1 - i * 0.17], y),
    ]),
    ...beam([0.4, 3.1, -2.6], [1.1, 4.4, -1.2], 0.14, old),
    ...beam([1.1, 4.4, -2.7], [3.2, 2.9, -2.7], 0.14, old),
    ...[1.4, 1.8, 2.2, 2.6].flatMap((x) =>
      beam([x, 3, -2.6], [x, 4.5 - Math.abs(x - 1.1) * 0.7, -2.6], 0.12, old),
    ),
    ...post(-0.15, 3, [0, 2.4], 0.2, old),
    ...Array.from({ length: 9 }, () => {
      const p = [-2.6 + next() * 5, 0.1 + next() * 0.2, -2 + next() * 4.6];
      const a = next() * 6.28;
      return beam(
        p,
        [p[0] + Math.cos(a) * 1.3, p[1] + 0.15, p[2] + Math.sin(a) * 1.3],
        0.2,
        old,
        0.07,
      );
    }).flat(),
  ];
};
void brick;
/** A long low house of two parts at a right angle, with a deck at -x and steps to its door. */
export function deckHouse({ paint = 0x647384, trim = 0x55543f } = {}) {
  const F = { frame: trim };
  const roof = { color: mix(paint, 0, 0.3), over: 0.6, deep: 0.28 };
  const wide = [1.35, 0.95];
  return [
    ...crossShell([2.3, 9], [-5.2, 3.3], [0, 3.7, 5.6], paint, mix(paint, 0, 0.06)),
    ...shell([-1.2, 2.4], [-4.1, 2.4], [0, 3.7, 5.6], paint, mix(paint, 0, 0.06)),
    ...block([2.23, 9.07], [0, 1.1], [-5.27, 3.37], mix(paint, 0, 0.15)),
    ...block([-1.27, 2.4], [0, 1.1], [-4.17, 2.47], mix(paint, 0, 0.15)),
    ...crossSaddle([2.3, 9], [-5.7, 3.85], [3.7, 5.6], roof),
    ...saddle([-1.75, 5.6], [-4.1, 2.4], [3.7, 5.6], roof),
    ...door(front(3.3), 5.85, 1.15, { frame: trim, leaf: 0x3d4a40, wide: 1.1, high: 2.25 }),
    ...panes(
      front(3.3),
      [
        [3.9, 2.8, ...wide],
        [7.8, 2.8, ...wide],
      ],
      F,
    ),
    ...panes(
      rear(-5.2),
      [
        [7.6, 2.8, ...wide],
        [3.6, 2.8, ...wide],
      ],
      F,
    ),
    ...panes(rear(-4.1), [[0.5, 2.8, ...wide]], F),
    ...panes(
      right(9),
      [
        [0.8, 2.8, 1.7, 1],
        [-3, 2.8, 1.7, 1],
      ],
      F,
    ),
    ...door(left(-1.2), 1.1, 1.1, { frame: trim, leaf: 0x3d4a40, wide: 1.1, high: 2.25 }),
    ...panes(
      left(-1.2),
      [
        [-0.9, 2.3, 0.85, 1.9],
        [-2.3, 2.3, 0.85, 1.9],
      ],
      F,
    ),
    ...[3.9, 5.85, 7.8].flatMap((u) => ledge(front(3.3), u, 3.45, 1.5)),
    ...block([-4.9, -1.2], [0, 1.1], [-3, 2.4], mix(paint, 0, 0.12), { lid: SNOW }),
    ...[
      [
        [-4.85, 2.35],
        [-1.3, 2.35],
      ],
      [
        [-4.85, 2.35],
        [-4.85, -2.95],
      ],
      [
        [-2.2, -2.95],
        [-1.3, -2.95],
      ],
    ].flatMap(([[a, b], [c, d]]) =>
      rail([a, 1.1, b], [c, 1.1, d], 1.05, trim, {
        every: 0.7,
        thick: 0.08,
        bars: [1, 0.12],
        snow: SNOW,
      }),
    ),
    ...stairs([-3.3, 0.1, -5.5], [-3.3, 1, -3.1], 1.6, trim),
    ...stairs([5.85, 0.1, 5.1], [5.85, 1.05, 3.4], 1.6, trim),
    ...[-4.1, -2.5].flatMap((u) => rail([u, 0.1, -5.5], [u, 1, -3.1], 1.05, trim, { snow: SNOW })),
    ...[5.05, 6.65].flatMap((u) => rail([u, 0.1, 5.1], [u, 1.05, 3.4], 1.05, trim, { snow: SNOW })),
    ...block([4.2, 4.8], [4.6, 6.9], [-3, -1.9], 0x4c4840, { lid: SNOW }),
    ...crossed(moved(gasTank(0, 0), [-5.9, 0, 6])),
  ];
}
/** A small house with one steep roof along x and its door at +x. */
export function smallHouse({ paint = 0x4d2c2d, leaf = 0x24523f } = {}) {
  const x = [-3.05, 3.05];
  const z = [-2.8, 2.8];
  const F = { frame: 0x737f86 };
  return [
    ...shell(x, z, [0, 2.65, 5.1], paint, mix(paint, 0, 0.06)),
    ...saddle([-3.35, 3.35], z, [2.65, 5.1], { color: mix(paint, 0, 0.3), over: 0.6, deep: 0.32 }),
    ...door(right(x[1]), -1.15, 0.08, { frame: 0x737f86, leaf, wide: 0.95, high: 2.2 }),
    ...panes(right(x[1]), [[0, 3.85, 1.15, 0.95]], F),
    ...panes(
      left(x[0]),
      [
        [0, 3.85, 1.15, 0.95],
        [1.2, 1.6, 1.35, 1.05],
      ],
      F,
    ),
    ...panes(front(z[1]), [[1.5, 1.6, 0.8, 1.2]], F),
    ...panes(
      rear(z[0]),
      [
        [1.4, 1.6, 0.8, 1.2],
        [-1.4, 1.6, 0.8, 1.2],
      ],
      F,
    ),
    ...ledge(right(x[1]), 0, 4.35, 1.2),
    ...ledge(left(x[0]), 0, 4.35, 1.2),
  ];
}
/** Steps up a slope along x with a railing, without posts below them. */
export const slopeSteps = (room, color = 0x615a4c) => {
  const z = mid(room.z);
  const w = size(room.z) / 2 - 0.15;
  const [a, b] = [
    [room.x[0] + 0.3, room.y[0] + 0.1],
    [room.x[1] - 0.3, room.y[1] - 1.2],
  ];
  return [
    ...stairs([a[0], a[1], z], [b[0], b[1], z], w * 2, color),
    ...[-w, w].flatMap((s) =>
      rail([a[0], a[1], z + s], [b[0], b[1], z + s], 1.05, color, { every: 1.3, snow: SNOW }),
    ),
  ];
};
/** A gate of logs with a board that hangs in it. */
export const parkGate = (room, color = 0x4e5b6c) => {
  const alongZ = size(room.z) > size(room.x);
  const span = alongZ ? room.z : room.x;
  const c = alongZ ? mid(room.x) : mid(room.z);
  const at = (u, y) => (alongZ ? [c, y, u] : [u, y, c]);
  const [a, b] = [span[0] + size(span) * 0.16, span[1] - size(span) * 0.16];
  const [y0, y1] = room.y;
  const h = y1 - y0;
  return [
    ...[a, b].flatMap((u) =>
      tube(at(u, y0), at(u, y1 - h * 0.1), h * 0.035, h * 0.03, 7, color, { face: 0x6f625f }),
    ),
    ...tube(
      at(span[0], y1 - h * 0.08),
      at(span[1], y1 - h * 0.08),
      h * 0.035,
      h * 0.035,
      7,
      color,
      { face: 0x6f625f },
    ),
    ...[a + size(span) * 0.18, b - size(span) * 0.18].flatMap((u) =>
      beam(at(u, y1 - h * 0.1), at(u, y1 - h * 0.26), 0.05, COLORS.dark),
    ),
    ...beam(
      at(a + size(span) * 0.08, y1 - h * 0.32),
      at(b - size(span) * 0.08, y1 - h * 0.32),
      0.25,
      mix(color, 0x7a6a55, 0.6),
      h * 0.13,
    ),
    ...beam(
      at(span[0] + size(span) * 0.1, y1 - h * 0.035),
      at(span[1] - size(span) * 0.2, y1 - h * 0.035),
      0.5,
      SNOW,
      0.15,
    ),
  ];
};
