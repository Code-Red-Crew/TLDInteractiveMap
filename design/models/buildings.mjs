import {
  along,
  beam,
  between,
  block,
  chance,
  COLORS,
  door,
  facing,
  fitted,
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
import { drift } from './rocks.mjs';
import { front, left, rear, right, shell, trailer } from './houses.mjs';

// The buildings of the other maps, each drawn by hand like those of Mystery Lake in houses.mjs. Metres; most have a fixed size and are laid over their place afterwards.

const SNOW = COLORS.snowBlue;
/** The same with x and z exchanged: for a ridge along z. */
export const crossed = (model) =>
  model.map(({ color, p }) => ({ color, p: [p[0], p[2], p[1]].map(([x, y, z]) => [z, y, x]) }));
export const post = (x, z, y, thick, color) =>
  block([x - thick / 2, x + thick / 2], y, [z - thick / 2, z + thick / 2], color);
export const panes = (face, list, options) =>
  list.flatMap(([u, y, wide, high]) => pane(face, u, y, [wide, high], options));

/** Both sides of a roof along x: `zm` is where the ridge is. Snow is a list of [side, from, to, down] in shares of the roof, or true for all of it. */
export function saddle(
  x,
  z,
  [eaves, ridge],
  { color, zm = mid(z), over = 0.5, snow = true, deep = 0.2, thick = 0.14, tint = SNOW },
) {
  return z.flatMap((at, i) => {
    const way = Math.sign(at - zm);
    const slope = (ridge - eaves) / Math.abs(at - zm);
    const edge = [at + way * over, eaves - slope * over];
    const down = (part, up) => [zm + (edge[0] - zm) * part, ridge + (edge[1] - ridge) * part + up];
    const patches = snow === true ? [[i, 0, 1, 0, 0.97]] : (snow || []).filter(([s]) => s === i);
    return [
      ...plate(x, [zm, ridge], edge, thick, color),
      ...patches.flatMap(([, from, to, top, low]) =>
        plate(
          [x[0] + 0.06 + from * (size(x) - 0.12), x[0] + 0.06 + to * (size(x) - 0.12)],
          down(top, thick),
          down(low, thick),
          deep,
          tint,
        ),
      ),
    ];
  });
}
/** Walls of round timber that cross at the corners, one course on the other. */
function logWalls(x, z, [y0, y1], color, every = 0.62) {
  const out = 0.32;
  return [
    ...block([x[0] + 0.12, x[1] - 0.12], [y0, y1], [z[0] + 0.12, z[1] - 0.12], mix(color, 0, 0.28)),
    ...steps(y0, y1, every).flatMap(([a, b], i) => {
      const tone = mix(color, i % 2 ? 0xffffff : 0, 0.06);
      const high = [a + 0.03, b - 0.03];
      const shift = (b - a) / 2;
      return [
        ...z.flatMap((at) => block([x[0] - out, x[1] + out], high, [at - 0.13, at + 0.13], tone)),
        ...x.flatMap((at) =>
          block(
            [at - 0.13, at + 0.13],
            [Math.min(y1, high[0] + shift), Math.min(y1 + 0.02, high[1] + shift)],
            [z[0] - out, z[1] + out],
            tone,
          ),
        ),
      ];
    }),
  ];
}

/** The hunting lodge: timber walls, a long roof, a gable on both long sides, and a stone chimney. */
export function huntingLodge() {
  const log = 0x8b7f79;
  const red = 0x6d4b4c;
  const board = 0x7d726d;
  const [x, z] = [
    [-9.8, 10.5],
    [-5.6, 5.6],
  ];
  const [eaves, ridge] = [7.7, 12.6];
  const dormer = [-4.2, 4.4];
  const frame = { frame: 0x9a8f88 };
  const F = front(z[1] + 0.12);
  const B = rear(z[0] - 0.12);
  return [
    ...logWalls(x, z, [0, 7], log),
    ...x.flatMap((at, i) => {
      const face = i ? right(at + 0.14) : left(at - 0.14);
      return [
        ...wall(
          'x',
          [at - 0.12, at + 0.12],
          [
            [z[0], 6.9],
            [z[1], 6.9],
            [z[1], eaves - 0.1],
            [0, ridge - 0.1],
            [z[0], eaves - 0.1],
          ],
          board,
        ),
        ...panes(face, [[0, 8.7, 1.6, 1.7]], frame),
        ...panes(
          face,
          [
            [3.5, 3.9, 1.4, 1.6],
            [-3.5, 3.9, 1.4, 1.6],
            [0, 1.3, 1.6, 0.8],
          ],
          frame,
        ),
        // Struts and beams that carry the roof where it reaches far out.
        ...[-5.2, 5.2].flatMap((u) =>
          beam([at, 4.9, u], [at + (i ? 3 : -3), eaves - 0.1, u], 0.24, log),
        ),
        ...[-5.4, 0, 5.4].flatMap((u) =>
          beam(
            [at, u ? eaves - 0.15 : ridge - 0.3, u],
            [at + (i ? 3.4 : -3.4), u ? eaves - 0.15 : ridge - 0.3, u],
            0.3,
            log,
          ),
        ),
      ];
    }),
    ...saddle([-14, 14.6], z, [eaves, ridge], {
      color: red,
      zm: 0,
      over: 0.7,
      deep: 0.42,
      tint: COLORS.snow,
    }),
    // The gables on the long sides, with the ridge at right angles to the main one.
    ...[-6.7, 6.7].flatMap((at) => [
      ...wall(
        'z',
        [at - 0.12, at + 0.12],
        [
          [dormer[0], 5.7],
          [dormer[1], 5.7],
          [dormer[1], eaves + 0.4],
          [0.1, ridge - 0.5],
          [dormer[0], eaves + 0.4],
        ],
        board,
      ),
      ...dormer.flatMap((u) =>
        block([u - 0.1, u + 0.1], [5.7, eaves + 0.4], at < 0 ? [at, z[0]] : [z[1], at], board),
      ),
      ...block(dormer, [5.6, 5.8], at < 0 ? [at, z[0]] : [z[1], at], board),
      ...panes(at < 0 ? rear(at - 0.12) : front(at + 0.12), [[0.2, 8.8, 1.9, 1.7]], frame),
      ...onWall(at < 0 ? rear(at - 0.1) : front(at + 0.1), dormer, [7.4, 7.6], 0.1, 0x9a8f88),
    ]),
    ...crossed(
      saddle([-7.5, 7.5], dormer, [eaves + 0.5, ridge - 0.1], {
        color: red,
        zm: 0.1,
        over: 0.9,
        deep: 0.42,
        tint: COLORS.snow,
      }),
    ),
    ...block([-3.9, -2.1], [6, 16.1], [0.9, 2], 0x5f6060, { lid: 0x23292c }),
    ...panes(
      F,
      [
        [-6, 3.1, 1.9, 1.6],
        [7.1, 3.1, 1.9, 1.6],
      ],
      frame,
    ),
    ...panes(
      B,
      [
        [7, 3.1, 1.9, 1.6],
        [-3.5, 3.1, 1.9, 1.6],
        [-7.2, 3.1, 1.9, 1.6],
      ],
      frame,
    ),
    ...door(F, 2.7, 1.3, { frame: 0x9a8f88, leaf: 0x6a5f5a, wide: 1.2, high: 2.3 }),
    ...door(B, 2.4, 1.3, { frame: 0x9a8f88, leaf: 0x6a5f5a, wide: 1.2, high: 2.3 }),
    ...onWall(F, [1.3, 4.1], [4.2, 4.35], 1, red),
    ...onWall(B, [1, 3.8], [4.2, 4.35], 1, red),
    ...block([1.6, 4], [0, 1.25], [z[1], 7.2], 0x776d68),
    ...stairs([-0.6, 0.1, 6.5], [1.6, 1.2, 6.5], 1.3, 0x776d68),
    ...rail([1.6, 1.25, 7.1], [4, 1.25, 7.1], 1, log),
    ...block([1.2, 3.6], [0, 1.25], [-7.4, z[0]], 0x6a6461),
  ];
}

/** The maintenance shed: two long halls side by side and a lower wing at -x. */
export function maintenanceShed({
  skin = 0x857b78,
  trim = 0x94785d,
  sheets: roofs = [0x8d7767, 0x806a5c, 0x998272],
  high = 1,
} = {}) {
  const next = chance(7);
  const [x, wing] = [
    [-5.3, 18.4],
    [-15.7, -5.3],
  ];
  const [eaves, ridge] = [6.3, 6.3 + 4.4 * high];
  const halls = [
    { z: [-16.6, 0], at: x, ridge },
    { z: [0, 17.2], at: x, ridge },
    { z: [-12.9, -4.2], at: wing, ridge: 6.3 + 3 * high },
  ];
  const slopeOf = (hall) => (hall.ridge - eaves) / (size(hall.z) / 2);
  /** Something flat on a roof: along x from u0 to u1, and from d0 to d1 metres away from the ridge. */
  const onRoof = (hall, way, [u0, u1], [d0, d1], up, thick, color) => {
    const zm = mid(hall.z);
    const at = (d) => [zm + way * d, hall.ridge - slopeOf(hall) * d + up];
    return plate([u0, u1], at(d0), at(d1), thick, color);
  };
  return [
    ...halls.flatMap((hall) => [
      ...shell(hall.at, hall.z, [0, eaves, hall.ridge], skin),
      ...hall.at.flatMap((u) => [
        ...[...hall.z, mid(hall.z)].flatMap((w) =>
          block(
            [u - 0.1, u + 0.1],
            [0, w === mid(hall.z) ? hall.ridge - 0.3 : eaves],
            [w - 0.14, w + 0.14],
            trim,
          ),
        ),
        ...block([u - 0.09, u + 0.09], [eaves - 0.15, eaves + 0.15], hall.z, trim),
      ]),
      ...hall.z.flatMap((w) =>
        steps(...hall.at, 5).flatMap(([a]) => post(a, w, [0, eaves], 0.24, trim)),
      ),
      ...[-1, 1].flatMap((way) =>
        steps(hall.at[0] - 0.5, hall.at[1] + 0.5, 3.1).flatMap(([a, b]) =>
          onRoof(
            hall,
            way,
            [a, b],
            [0, size(hall.z) / 2 + (hall.at === wing ? 0.5 : 0.35) + next() * 0.3],
            next() * 0.05,
            0.14,
            roofs[Math.floor(next() * 3)],
          ),
        ),
      ),
    ]),
    // Glass in the roofs of the two halls, some of it broken.
    ...halls
      .slice(0, 2)
      .flatMap((hall) =>
        [-1, 1].flatMap((way) =>
          [2.4, 7.6].flatMap((u) =>
            [0, 1, 2, 3, 4, 5].flatMap((n) =>
              onRoof(
                hall,
                way,
                [u + (n % 2) * 1.25, u + (n % 2) * 1.25 + 1.15],
                [2.2 + Math.floor(n / 2) * 1.35, 3.45 + Math.floor(n / 2) * 1.35],
                0.2,
                0.05,
                next() < 0.45 ? COLORS.black : 0x63849a,
              ),
            ),
          ),
        ),
      ),
    ...[
      [halls[0], 1, [-4.9, 7], [0.1, 4.6]],
      [halls[0], -1, [-4, 4.5], [0.1, 4]],
      [halls[0], 1, [-2.5, 3.5], [5.8, 8.4]],
      [halls[0], 1, [10, 17.6], [6, 8.3]],
      [halls[1], -1, [-4.8, 2], [0.1, 3.2]],
      [halls[1], 1, [-4, 3], [0.1, 4]],
      [halls[1], -1, [6, 17], [0.1, 4.8]],
      [halls[1], 1, [5, 17.6], [0.1, 3.6]],
      [halls[0], -1, [11.5, 17.5], [6.4, 8.4]],
      [halls[2], 1, [-14, -8], [2.6, 4.6]],
    ].flatMap(([hall, way, u, d]) => onRoof(hall, way, u, d, 0.2, 0.3, SNOW)),
    // Two gates and doors.
    ...[10.6, 3].flatMap((u) => [
      ...onWall(rear(-16.6), [u - 2.3, u + 2.3], [0, 4.7], 0.08, trim),
      ...onWall(rear(-16.6), [u - 2.05, u + 2.05], [0, 4.5], 0.13, 0x7a716e),
      ...onWall(rear(-16.6), [u - 1.85, u + 1.85], [2.9, 3.4], 0.17, 0x3d464b),
    ]),
    ...door(rear(-16.6), -2.5, 0, { frame: trim, leaf: 0x4c4745, wide: 1.4, high: 3 }),
    ...door(rear(-12.9), -13.2, 0, { frame: trim, leaf: 0x4c4745, wide: 1.4, high: 3 }),
    ...pane(rear(-12.9), -11.4, 2.3, [1.1, 1.6], { frame: trim }),
    ...pane(left(-15.7), -6, 2.3, [1.2, 1.7], { frame: trim }),
    ...pane(front(-4.2), -8.8, 2.3, [1.2, 1.7], { frame: trim }),
    ...door(front(17.2), 3.8, 0, { frame: trim, leaf: 0x4c4745, wide: 1.4, high: 3.2 }),
  ];
}

/** An open shed: walls at both ends, a roof that falls towards -z, and rails along the back. */
export function hayShed(room = { x: [-6.9, 5.7] }) {
  const wood = 0x5f4a42;
  const x = [room.x[0] + 0.5, room.x[1] - 0.5];
  const [z0, z1] = [-5, 2.7];
  const roofAt = (z) => 3.9 + ((z - z0) / (z1 - z0)) * 1.4;
  const next = chance(5);
  return [
    ...x.flatMap((at) => [
      ...steps(z0, z1, 0.62).flatMap(([a, b]) => {
        const tone = mix(wood, next() < 0.5 ? 0 : 0x8a7a66, next() * 0.3);
        return next() < 0.06
          ? []
          : wall(
              'x',
              [at - 0.07, at + 0.07],
              [
                [a + 0.02, 0.3],
                [b - 0.02, 0.3],
                [b - 0.02, roofAt(b)],
                [a + 0.02, roofAt(a)],
              ],
              tone,
            );
      }),
      ...[z0, mid([z0, z1]) + 0.9, z1].flatMap((z) => post(at, z, [0, roofAt(z)], 0.28, 0x6c443d)),
    ]),
    ...post(mid(x), z0, [0, 3.9], 0.24, 0x6c443d),
    ...post(mid(x), z1, [0, 5.2], 0.24, 0x6c443d),
    ...[2.85, 3.8].flatMap((y) => beam([x[0], y, z0], [x[1], y, z0], 0.17, 0x6c443d)),
    ...beam([x[0], 5, z1], [x[1], 5, z1], 0.22, 0x6c443d),
    ...x.flatMap((at, i) => beam([at, 4.2, z1], [at + (i ? -0.9 : 0.9), 5, z1], 0.13, 0x6c443d)),
    ...plate(room.x, [3, 5.4], [-5.35, 3.95], 0.16, 0x6d463f),
    ...plate([room.x[0] + 0.1, room.x[1] - 0.1], [3, 5.56], [-5.3, 4.12], 0.38, SNOW),
  ];
}

/** A guard's hut with its door at +x, a window on both sides and a roof that falls towards +z. */
export function guardHut({
  paint = 0x56636a,
  trim = 0x46545a,
  base = 0x59686f,
  shutter = 0x3b484c,
  high = [4.1, 3.65],
} = {}) {
  const x = [-1.75, 1.75];
  const z = [-1.6, 1.6];
  const shut = { frame: trim, shutters: shutter };
  return [
    ...block([x[0] - 0.08, x[1] + 0.08], [0, 0.35], [z[0] - 0.08, z[1] + 0.08], base),
    ...x.flatMap((at) =>
      wall(
        'x',
        [at - 0.08, at + 0.08],
        [
          [z[0], 0.3],
          [z[1], 0.3],
          [z[1], high[1]],
          [z[0], high[0]],
        ],
        mix(paint, 0xffffff, 0.04),
      ),
    ),
    ...block(x, [0.3, high[0]], [z[0], z[0] + 0.14], paint),
    ...block(x, [0.3, high[1]], [z[1] - 0.14, z[1]], paint),
    ...x.flatMap((px) => z.map((pz, i) => post(px, pz, [0.3, high[i]], 0.24, trim)).flat()),
    ...plate(
      [x[0] - 0.25, x[1] + 0.25],
      [z[0] - 0.25, high[0] + 0.02],
      [z[1] + 0.3, high[1] - 0.1],
      0.18,
      trim,
    ),
    ...plate(
      [x[0] - 0.32, x[1] + 0.32],
      [z[0] - 0.3, high[0] + 0.2],
      [z[1] + 0.38, high[1] + 0.06],
      0.3,
      SNOW,
    ),
    ...pane(front(z[1]), 0.35, 2.15, [0.95, 1.4], shut),
    ...pane(rear(z[0]), 0.35, 2.15, [0.95, 1.4], shut),
    ...door(right(x[1] + 0.06), 0, 0.3, { frame: trim, leaf: 0x3a2f2c, wide: 1.15, high: 2.4 }),
    ...onWall(right(x[1] + 0.06), [-0.9, 0.9], [3.05, 3.13], 0.5, trim),
    ...onWall(right(x[1] + 0.06), [-0.8, 0.8], [3.13, 3.25], 0.42, SNOW),
    ...block([x[1], x[1] + 0.6], [0, 0.3], [-0.8, 0.8], 0x8d9294),
    ...[-0.8, 0.8].flatMap((s) =>
      rail([x[1] + 0.1, 0.4, s], [x[1] + 0.75, 0.1, s], 0.95, trim, { every: 0.6, bars: [1] }),
    ),
  ];
}
/** A plain hut of dark boards under a roof that rises towards +x. */
export function boardHut() {
  const wood = 0x5a4840;
  const x = [-2.95, 3.1];
  const z = [-2.1, 2.05];
  const next = chance(3);
  const roofAt = (u) => 3.35 + ((u - x[0]) / size(x)) * 0.75;
  return [
    ...z.slice(1).flatMap((at) =>
      steps(...x, 0.68).flatMap(([a, b]) =>
        wall(
          'z',
          [at - 0.07, at + 0.07],
          [
            [a + 0.015, 0.12],
            [b - 0.015, 0.12],
            [b - 0.015, roofAt(b)],
            [a + 0.015, roofAt(a)],
          ],
          mix(wood, next() < 0.5 ? 0 : 0x8a7a6c, next() * 0.22),
        ),
      ),
    ),
    ...x.flatMap((at) =>
      steps(...z, 0.68).flatMap(([a, b]) =>
        block(
          [at - 0.07, at + 0.07],
          [0.12, roofAt(at)],
          [a + 0.015, b - 0.015],
          mix(wood, next() < 0.5 ? 0 : 0x8a7a6c, next() * 0.22),
        ),
      ),
    ),
    ...x.flatMap((px) => z.flatMap((pz) => post(px * 0.95, pz * 0.95, [0, 0.3], 0.2, 0x46372f))),
    ...z.flatMap((at) => beam([x[0] - 0.35, 3.05, at], [x[1] + 0.2, 3.05, at], 0.24, 0x4d3c34)),
    // It is open at -z, under a beam.
    ...x.flatMap((px) => post(px * 0.97, z[0], [0.1, roofAt(px)], 0.2, 0x46372f)),
    ...beam([x[0], roofAt(x[0]) - 0.1, z[0]], [x[1], roofAt(x[1]) - 0.1, z[0]], 0.18, 0x46372f),
    ...crossed(plate([-2.35, 2.35], [3.45, 4.25], [-3.55, 3.4], 0.14, 0x4d3c34)),
    ...crossed(plate([-2.5, 2.5], [3.6, 4.4], [-1.3, 3.8], 0.5, COLORS.snow)),
    ...crossed(plate([-0.5, 2.4], [-1.3, 3.8], [-2.9, 3.58], 0.3, COLORS.snow)),
  ];
}

/** A locomotive with its cab at -x. */
export function locomotive() {
  const maroon = 0x5b3534;
  const dark = 0x3a2726;
  const blue = 0x6b838d;
  const Z = 1.95;
  const railing = (a, b) => rail(a, b, 1.05, dark, { every: 1.2, thick: 0.06, bars: [1] });
  return [
    ...block([-8.6, 8.4], [1.75, 2.15], [-Z, Z], maroon),
    ...block([-8.6, -8.4], [0.6, 1.9], [-Z, Z], dark),
    ...block([8.2, 8.4], [0.6, 1.9], [-Z, Z], dark),
    ...[-9.1, 8.4].flatMap((u) => block([u, u + 0.7], [1, 1.35], [-0.25, 0.25], dark)),
    ...block([-1.4, 1.5], [0.4, 1.75], [-1.5, 1.5], 0x2f2625),
    ...[-4.3, 4].flatMap((u) => [
      ...[-1.35, 1.35].flatMap((z) => [
        ...block([u - 2.6, u + 2.6], [0.75, 1.15], [z - 0.15, z + 0.15], dark),
        ...[-1.65, 1.65].flatMap((d) =>
          tube([u + d, 0.62, z - 0.12], [u + d, 0.62, z + 0.12], 0.62, 0.62, 8, 0x33292a, {
            face: 0x5f4645,
          }),
        ),
      ]),
      ...block([u - 0.5, u + 0.5], [0.9, 1.75], [-1.2, 1.2], dark),
    ]),
    // The cab with windows on every side, under a roof with snow.
    ...block([-7, -4.2], [2.15, 5.15], [-1.75, 1.75], blue),
    ...block([-7.3, -3.9], [5.15, 5.4], [-2.05, 2.05], mix(blue, 0, 0.25)),
    ...block([-7.2, -4], [5.4, 5.8], [-1.95, 1.95], SNOW, {
      top: { x: [-6.8, -4.4], z: [-1.4, 1.4] },
    }),
    ...[front(1.75), rear(-1.75)].flatMap((face) => [
      ...pane(face, -5.6, 4.35, [2, 1.1], { frame: dark }),
      ...onWall(face, [-6.4, -4.8], [2.4, 3.5], 0.06, mix(blue, 0, 0.35)),
    ]),
    ...[-1.1, 0, 1.1].flatMap((u) =>
      pane(left(-7), u, 4.4, [0.85, 1], { frame: dark, cross: false }),
    ),
    // The hood over the engine: grille, exhausts and a red end.
    ...block([-4.2, 5.9], [2.15, 4.85], [-1.3, 1.3], blue, { lid: SNOW }),
    ...block([5.9, 6.9], [2.15, 4.85], [-1.3, 1.3], 0x7a4e4e, { top: { x: [5.9, 6.7] } }),
    ...[1.3, -1.3].flatMap((at) =>
      [
        [-2.9, -2.5],
        [-1.2, -0.8],
        [4.5, 6.4],
      ].flatMap((u, i) =>
        onWall(at > 0 ? front(at) : rear(at), u, i < 2 ? [2.4, 3.7] : [2.8, 3.9], 0.06, dark),
      ),
    ),
    ...block([4.2, 6.4], [4.85, 5.2], [-1, 1], dark),
    ...[-0.1, 2.3].flatMap((u) => tube([u, 4.8, 0], [u, 5.35, 0], 0.26, 0.2, 6, dark)),
    ...[-Z + 0.05, Z - 0.05].flatMap((z) => [
      ...railing([-3.8, 2.15, z], [7.9, 2.15, z]),
      ...stairs([-8, 0.4, z], [-7.4, 1.8, z], 0.5, dark, { sides: false }),
      ...stairs([7.9, 0.4, z], [7.3, 1.8, z], 0.5, dark, { sides: false }),
    ]),
    ...railing([-8.5, 2.15, -Z + 0.1], [-8.5, 2.15, Z - 0.1]),
    ...railing([8.3, 2.15, -Z + 0.1], [8.3, 2.15, Z - 0.1]),
  ];
}

/** A stone cabin that lost some of its roof, with a walled porch at -x and a chimney at +x. */
export function stoneCabin() {
  const stone = 0x6d6965;
  const wood = 0x584d43;
  const x = [-2.4, 5.6];
  const z = [-4.2, 1.95];
  const zm = -1.15;
  const [eaves, ridge] = [3.05, 5.15];
  const next = chance(11);
  const rubble = (face, [a, b]) =>
    Array.from({ length: 9 }, () => {
      const u = a + next() * (b - a - 0.9);
      const y = 0.2 + next() * 2.2;
      return onWall(
        face,
        [u, u + 0.45 + next() * 0.4],
        [y, y + 0.3],
        0.05,
        mix(stone, next() < 0.5 ? 0 : 0xffffff, 0.12),
      );
    }).flat();
  return [
    ...shell(x, z, [0, eaves, ridge - 0.1], stone),
    ...rubble(front(z[1]), x),
    ...rubble(rear(z[0]), x),
    ...rubble(right(x[1]), z),
    ...block([-4.5, x[0]], [0, 1.1], [z[1] - 0.35, z[1]], stone, { lid: 0x7d7975 }),
    ...block([-4.5, x[0]], [0, 1.1], [z[0], z[0] + 0.35], stone, { lid: 0x7d7975 }),
    ...block([-4.5, -4.15], [0, 1.1], [z[0], zm - 0.75], stone, { lid: 0x7d7975 }),
    ...block([-4.5, -4.15], [0, 1.1], [zm + 0.75, z[1]], stone, { lid: 0x7d7975 }),
    ...z.flatMap((at) => post(-4.3, at + (at < 0 ? 0.18 : -0.18), [1.1, eaves], 0.24, wood)),
    ...beam([-4.3, eaves, z[0]], [-4.3, eaves, z[1]], 0.2, wood),
    ...door(left(x[0]), zm + 0.25, 0, { frame: wood, leaf: 0x3d3530, wide: 1.2, high: 2.3 }),
    ...pane(front(z[1]), 0, 1.6, [1.3, 0.9], { frame: wood }),
    ...saddle([-4.7, 6.2], z, [eaves, ridge], {
      color: wood,
      zm,
      over: 0.7,
      deep: 0.28,
      snow: [
        [0, 0.03, 0.97, 0, 0.93],
        [1, 0.03, 0.5, 0, 0.62],
        [1, 0.5, 0.7, 0, 0.2],
        [1, 0.7, 0.97, 0, 0.5],
      ],
    }),
    // The hole in the roof, with broken rafters over it.
    ...plate([1.1, 2.6], [zm + 1.3, 4.55], [zm + 2.7, 3.72], 0.16, COLORS.black),
    ...beam([1.2, 3.3, 1.6], [1.8, 4.9, 0.2], 0.2, 0x453a32),
    ...beam([2.5, 3.2, 1.5], [1.9, 4.8, 0.4], 0.2, 0x453a32),
    ...block([4.5, 5.5], [2.5, 7.3], [-3.2, -2], stone, { lid: COLORS.dark }),
    ...block([4.4, 5.6], [7.2, 7.5], [-3.3, -1.9], mix(stone, 0, 0.1), { lid: SNOW }),
  ];
}

/** Four walls that a fire left standing, with uneven tops, over snow and fallen boards. */
export function ruin({ x, z, high = 2.3, floor = 1.9 }, color, seed) {
  const next = chance(seed);
  const run = ([from, to], make) => {
    const list = steps(from, to, 0.72);
    return list.flatMap(([a, b], i) => {
      const corner = i === 0 || i === list.length - 1;
      return make(
        [a, b],
        high + (corner ? 0.55 : next() * 0.55),
        mix(color, next() < 0.5 ? 0 : 0x8a8272, next() * 0.14),
      );
    });
  };
  const c = [mid(x), mid(z)];
  return [
    ...z.flatMap((at) => run(x, (u, y, tone) => block(u, [0, y], [at - 0.07, at + 0.07], tone))),
    ...x.flatMap((at) => run(z, (u, y, tone) => block([at - 0.07, at + 0.07], [0, y], u, tone))),
    ...block([x[0] + 0.06, x[1] - 0.06], [0, floor - 0.55], [z[0] + 0.06, z[1] - 0.06], SNOW),
    ...drift({ x: [x[0] + 0.1, x[1] - 0.1], y: [0.1, floor], z: [z[0] + 0.1, z[1] - 0.1] }, seed),
    ...Array.from({ length: 5 }, () => {
      const a = [
        x[0] + 0.5 + next() * (size(x) - 1),
        floor - 0.35,
        z[0] + 0.5 + next() * (size(z) - 1),
      ];
      const turn = next() * Math.PI * 2;
      return beam(
        a,
        [a[0] + Math.cos(turn) * 1.5, floor + 0.35 + next() * 0.5, a[2] + Math.sin(turn) * 1.5],
        0.24,
        mix(0x4d463e, 0x7a6e5e, next()),
        0.07,
      );
    }).flat(),
    ...beam(
      [c[0] - size(x) * 0.25, floor - 0.2, c[1] - size(z) * 0.1],
      [c[0] + size(x) * 0.2, floor + 0.45, c[1] + size(z) * 0.18],
      Math.min(1.7, size(x) * 0.3),
      0x5a5247,
      0.08,
    ),
  ];
}
export const brick = (x, z, [wide, deep], y) => [
  ...block([x - wide / 2, x + wide / 2], [0, y - 0.15], [z - deep / 2, z + deep / 2], 0x3f3b3a),
  ...block(
    [x - wide / 2 - 0.06, x + wide / 2 + 0.06],
    [y - 0.15, y],
    [z - deep / 2 - 0.06, z + deep / 2 + 0.06],
    0x4a4645,
    { lid: SNOW },
  ),
];
export const deckOf = (x, z, y, color, open = []) => {
  const c = [
    [x[0], z[0]],
    [x[1], z[0]],
    [x[1], z[1]],
    [x[0], z[1]],
  ];
  return [
    ...block(x, [y - 0.2, y], z, color, { lid: SNOW }),
    ...c.flatMap(([a, b]) => post(a, b, [0, y], 0.2, color)),
    ...c.flatMap((p, i) =>
      open.includes(i)
        ? []
        : rail([p[0], y, p[1]], [c[(i + 1) % 4][0], y, c[(i + 1) % 4][1]], 1.1, color, {
            every: 0.8,
            thick: 0.09,
            bars: [1, 0.12],
            snow: SNOW,
          }),
    ),
  ];
};
/** Burnt houses of a village, by the letter that the game gives them. */
const BURNT = {
  A: () => {
    const color = 0x4f4f3f;
    const x = [-4.9, 3.9];
    const z = [-2.1, 4.9];
    const F = { frame: 0x6b5f50 };
    return [
      ...ruin({ x, z, high: 3, floor: 2.4 }, color, 21),
      ...x.flatMap((px) => z.flatMap((pz) => post(px, pz, [0, 4], 0.26, 0x6b5f50))),
      ...block([x[0] - 0.1, x[1] + 0.1], [0.95, 1.08], [z[0] - 0.1, z[1] + 0.1], 0x6b5f50),
      ...panes(
        front(z[1] + 0.05),
        [
          [1.6, 2.7, 1.5, 1.1],
          [-2.3, 2.6, 1.5, 1],
        ],
        F,
      ),
      ...panes(rear(z[0] - 0.05), [[-2.3, 2.6, 1.5, 1]], F),
      ...panes(right(x[1] + 0.05), [[3.9, 2.6, 1.3, 1]], F),
      ...door(right(x[1] + 0.05), 1.3, 0.9, {
        frame: 0x6b5f50,
        leaf: 0x33463c,
        wide: 1.1,
        high: 2.1,
      }),
      ...stairs([6.1, 0.1, 1.3], [4.1, 0.9, 1.3], 1.6, 0x6b5f50),
      ...[0.5, 2.1].flatMap((s) =>
        rail([6.1, 0.1, s], [4.1, 0.9, s], 1.1, 0x6b5f50, { snow: SNOW, bars: [1] }),
      ),
    ];
  },
  B: () => {
    const color = 0x5a5b4d;
    return [
      ...ruin({ x: [-6.5, 0.2], z: [-4.2, 4.5], high: 2.7, floor: 2.3 }, color, 22),
      ...ruin({ x: [0.2, 3.6], z: [-3.2, 3.6], high: 2.6, floor: 2.2 }, color, 23),
      ...brick(-0.7, 1.4, [0.8, 1.5], 6.3),
      ...panes(front(4.55), [[-5, 2.3, 1.1, 1]], { frame: 0x46463a }),
      ...door(rear(-4.25), -3.2, 0.95, { frame: 0x46463a, leaf: 0x343a35, wide: 1.1 }),
      ...door(right(3.65), 1.2, 1, { frame: 0x46463a, leaf: 0x54666c, wide: 1.4 }),
      ...deckOf([3.7, 7.4], [-2.8, 3.1], 1.05, 0x66655a, [2]),
      ...rail([3.7, 1.05, 3.1], [4.6, 1.05, 3.1], 1.1, 0x66655a),
      ...rail([6.3, 1.05, 3.1], [7.4, 1.05, 3.1], 1.1, 0x66655a),
      ...stairs([5.45, 0.1, 5.4], [5.45, 0.95, 3.2], 1.5, 0x66655a),
      ...stairs([-3.2, 0.1, -6.4], [-3.2, 0.95, -4.3], 1.5, 0x66655a),
      ...[-4, -2.4].flatMap((u) =>
        rail([u, 0.1, -6.4], [u, 0.95, -4.3], 1.1, 0x66655a, { snow: SNOW }),
      ),
    ];
  },
  C: () => {
    const color = 0x33505c;
    const F = { frame: 0x26363d };
    return [
      ...ruin({ x: [-2.2, 3.4], z: [-3.3, 3.9], high: 2.4 }, color, 24),
      ...ruin({ x: [2.5, 6.5], z: [2.9, 6.4], high: 2.4 }, color, 25),
      ...brick(-0.8, 0.45, [1.5, 0.9], 5.9),
      ...door(front(3.95), -0.95, 0, { frame: 0x26363d, leaf: 0x47524c, wide: 1.05, high: 2.2 }),
      ...panes(front(3.95), [[1.1, 1.65, 0.85, 1.1]], F),
      ...panes(right(6.55), [[5.6, 1.6, 0.85, 1.1]], F),
      ...panes(right(3.45), [[-1.9, 1.6, 0.85, 1.1]], F),
      ...panes(
        left(-2.25),
        [
          [-2, 1.6, 0.85, 1.1],
          [2.1, 1.6, 0.85, 1.1],
        ],
        F,
      ),
      ...panes(rear(-3.35), [[2, 1.6, 0.85, 1.1]], F),
      // The hatch of the cellar.
      ...crossed(plate([-0.95, 0], [-2.25, 1.15], [-3.95, 0.05], 0.14, 0x3a5b75)),
      ...crossed(plate([0.05, 1], [-2.25, 1.15], [-3.95, 0.05], 0.14, 0x35546d)),
      ...block([-3.9, -2.2], [0, 0.12], [-1, 1.05], 0x26363d),
    ];
  },
  D: () => {
    const color = 0x5a605a;
    const F = { frame: 0x3a423e };
    return [
      ...ruin({ x: [-6.5, 0.7], z: [-1.1, 4.6], high: 2.4 }, color, 26),
      ...ruin({ x: [0.7, 3.6], z: [0, 3.6], high: 2.45 }, color, 27),
      ...panes(
        front(4.65),
        [
          [-5, 1.65, 0.85, 1.2],
          [-1.1, 1.65, 0.85, 1.2],
        ],
        F,
      ),
      ...panes(rear(-1.15), [[-5.6, 1.65, 0.85, 1.2]], F),
      ...panes(left(-6.55), [[0.4, 1.65, 0.85, 1.2]], F),
      ...door(right(3.65), 0.95, 0, { frame: 0x3a423e, leaf: 0x3f4a44, wide: 1.1, high: 2.3 }),
      ...panes(right(3.65), [[2.6, 1.65, 0.85, 1.2]], F),
      ...deckOf([-5.4, 0], [-4.65, -1.2], 0.3, 0x6a6d66, [2]),
    ];
  },
  F: () => {
    const color = 0x5a4b4d;
    const char = 0x65594a;
    const x = [-2.5, 2.8];
    return [
      ...ruin({ x, z: [-2.4, 3.4], high: 2.4, floor: 2.2 }, color, 28),
      ...wall(
        'z',
        [-2.5, -2.36],
        [
          [x[0], 2.6],
          [x[1], 2.6],
          [x[1], 3.1],
          [1.1, 4.7],
          [-0.3, 4.75],
          [x[0], 3],
        ],
        color,
      ),
      ...[
        [-0.5, 4.75, 1.2, 4.9],
        [-2.2, 3.95, -0.4, 4.05],
        [-2.1, 3.5, -0.5, 3.35],
      ].flatMap(([a, y, b, w]) => beam([a, y, -2.3], [b, w, -2.3], 0.2, char, 0.2)),
      ...[-0.9, 1.4, 2].flatMap((u, i) =>
        block([u - 0.1, u + 0.1], [2.6, 4.7 - i * 0.4], [-2.35, -2.2], char),
      ),
      ...panes(
        rear(-2.5),
        [
          [0.25, 4, 1.1, 0.75],
          [-1, 1.65, 1.3, 0.95],
        ],
        { frame: 0x4a3f43, cross: false },
      ),
      ...door(front(3.45), 1.75, 0.1, { frame: 0x6d6568, leaf: 0x2d5c4a, wide: 1, high: 2.25 }),
      ...panes(
        right(2.85),
        [
          [2.05, 1.6, 0.8, 1.1],
          [-0.8, 1.6, 0.8, 1.1],
        ],
        { frame: 0x4a3f43 },
      ),
      ...panes(left(-2.55), [[2, 1.6, 0.8, 1.1]], { frame: 0x4a3f43 }),
    ];
  },
};
export const burntHouse = (kind) => () => BURNT[kind]();
/** The burnt house of the whaling station has a boardwalk beside it. */
export const burntHouseWithBoards = () => [
  ...BURNT.A(),
  ...steps(-6.2, 3.4, 0.52).flatMap(([a, b], i) =>
    block([-8.2, -5.3], [0.35, 0.47], [a + 0.03, b - 0.05], i % 3 ? 0x9a6f5a : 0x8a614e),
  ),
  ...[-7.9, -5.6].flatMap((u) => block([u - 0.12, u + 0.12], [0.1, 0.35], [-6.1, 3.3], 0x6f4d3f)),
];

/** The way into a mine: a small house of boards over it, open at -x, with a door at +x. */
export function mineHouse({ closed = false, snow = true } = {}) {
  const wood = 0x5d554b;
  const x = [-1.65, 3.55];
  const z = [-2.95, 0.75];
  const zm = -1.1;
  const [eaves, ridge] = [2.65, 3.95];
  const E = right(x[1]);
  return [
    ...z.flatMap((at) =>
      steps(...x, 0.58).flatMap(([a, b], i) =>
        block(
          [a + 0.015, b - 0.015],
          [0.1, eaves],
          [at - 0.07, at + 0.07],
          mix(wood, i % 2 ? 0 : 0xffffff, 0.06),
        ),
      ),
    ),
    ...(closed ? x : [x[1]]).flatMap((at) =>
      wall(
        'x',
        [at - 0.07, at + 0.07],
        [
          [z[0], 0.1],
          [z[1], 0.1],
          [z[1], eaves],
          [zm, ridge - 0.05],
          [z[0], eaves],
        ],
        wood,
      ),
    ),
    ...door(E, zm, 0.1, { frame: 0x746a5c, leaf: COLORS.black, wide: 1.35, high: 2.3 }),
    ...onWall(E, [zm - 1.1, zm + 1.1], [2.5, 2.72], 0.16, 0x746a5c),
    ...tube([x[1], 3.6, zm], [x[1] + 0.22, 3.6, zm], 0.15, 0.15, 6, 0x4b443b),
    ...z.flatMap((at) => beam([x[0], eaves, at], [x[1] + 0.25, eaves, at], 0.2, 0x4b443b)),
    ...post(x[0], zm - 0.75, [0, eaves], 0.18, 0x4b443b),
    ...post(x[0], zm + 0.75, [0, eaves], 0.18, 0x4b443b),
    ...beam([x[0], eaves, z[0]], [x[0], eaves, z[1]], 0.2, 0x4b443b),
    ...saddle([-1.75, 3.7], z, [eaves, ridge], {
      color: 0x6a5f53,
      zm,
      over: 0.5,
      deep: 0.13,
      snow: snow && [
        [0, 0, 0.42, 0, 0.97],
        [0, 0.52, 0.72, 0, 0.9],
        [0, 0.8, 1, 0, 0.97],
        [1, 0, 0.5, 0, 0.97],
        [1, 0.53, 0.72, 0, 0.85],
        [1, 0.84, 1, 0, 0.97],
      ],
    }),
  ];
}

/** The lighthouse: eight sides, two red bands, a gallery and the lantern under a red roof. */
export function lighthouse() {
  const white = 0xa89f94;
  const red = 0x92402a;
  const steel = 0x76868d;
  const c = [0.35, -0.35];
  const wide = (y) => 3.5 - (y / 13) * 0.45;
  const drum = (y0, y1, color) =>
    tube([c[0], y0, c[1]], [c[0], y1, c[1]], wide(y0), wide(y1), 8, color, { ends: false });
  /** Something flat on one of the eight sides. */
  const on = (n, y, [w, h], color, out = 0.08) => {
    const far = wide(y) * Math.cos(Math.PI / 8);
    return moved(
      swung(
        block([-w / 2, w / 2], [y - h / 2, y + h / 2], [far - 0.15, far + out], color),
        (n * Math.PI) / 4,
      ),
      [c[0], 0, c[1]],
    );
  };
  const gallery = ring(8, 14.1, 4.75, 0.5, c);
  return [
    ...tube([c[0], 0, c[1]], [c[0], 0.5, c[1]], 3.65, 3.6, 8, 0x8d857c),
    ...drum(0.4, 7, white),
    ...drum(7, 8.4, red),
    ...drum(8.4, 11.8, white),
    ...drum(11.8, 13.1, red),
    ...tube([c[0], 13.1, c[1]], [c[0], 13.8, c[1]], 3.05, 4.4, 8, steel),
    ...tube([c[0], 13.8, c[1]], [c[0], 14.1, c[1]], 4.75, 4.75, 8, 0x8a9599),
    ...gallery.flatMap((p, i) =>
      rail(p, gallery[(i + 1) % 8], 1.45, steel, { every: 1.3, thick: 0.09, bars: [1, 0.5] }),
    ),
    ...tube([c[0], 14.1, c[1]], [c[0], 15.6, c[1]], 2.6, 2.75, 8, 0x6f8089),
    ...tube([c[0], 15.6, c[1]], [c[0], 18.7, c[1]], 2.75, 3.65, 8, 0x567282),
    ...ring(8, 15.6, 2.8, 0.5, c).flatMap((p, i) =>
      beam(p, ring(8, 18.7, 3.7, 0.5, c)[i], 0.16, steel),
    ),
    ...tip(ring(8, 18.7, 4.05, 0.5, c), [c[0], 22.2, c[1]], 0x7f5254, 0x6a4446),
    ...tube([c[0], 21.4, c[1]], [c[0], 23.5, c[1]], 0.38, 0.38, 8, steel),
    ...on(1, 1.35, [1.35, 2.7], 0x9b4a33, 0.16),
    ...on(1, 1.2, [0.9, 2.3], 0x3f2f2a, 0.2),
    ...[
      [0, 1.8, [1.2, 1.3]],
      [1, 5.5, [0.75, 1.7]],
      [1, 9.4, [0.75, 1.7]],
      [4, 6.7, [0.9, 1.8]],
      [4, 10.7, [0.9, 1.8]],
      [6, 5.5, [0.8, 1.7]],
      [6, 9.4, [0.8, 1.7]],
    ].flatMap(([n, y, [w, h]]) => [
      ...on(n, y, [w + 0.25, h + 0.25], 0x8d857c, 0.05),
      ...on(n, y, [w, h], COLORS.glass, 0.1),
    ]),
  ];
}

/** The whaling ship, aground with its bow at +x low and its stern up. */
export function whalingShip() {
  const iron = 0x4c3f3d;
  const dark = 0x373131;
  const deck = 0x564d4c;
  /** Along the ship: how wide the deck is, how wide the hull is low down, and how high the deck lies. */
  const ribs = [
    [-21.6, 1.9, 0.5, 0.3],
    [-19, 3.2, 1.3, 0.1],
    [-10, 3.9, 2.4, 0],
    [2, 3.8, 2.5, 0],
    [12, 3, 1.6, 0],
    [17.6, 1.9, 0.6, 0.2],
    [21.2, 0.25, 0.1, 0.5],
  ].map(([x, wide, low, high]) => ({
    x,
    wide,
    high,
    ring: [
      [x, high, -wide],
      [x, high, wide],
      [x - (x > 15 ? (x - 15) * 0.15 : 0), -3.2, low + (wide - low) * 0.55],
      [x - (x > 15 ? (x - 15) * 0.4 : 0), -6.2 + Math.max(0, -x - 15) * 0.5, low * 0.25],
      [x - (x > 15 ? (x - 15) * 0.4 : 0), -6.2 + Math.max(0, -x - 15) * 0.5, -low * 0.25],
      [x - (x > 15 ? (x - 15) * 0.15 : 0), -3.2, -low - (wide - low) * 0.55],
    ],
  }));
  const hull = ribs.slice(1).flatMap((r, i) =>
    between(ribs[i].ring, r.ring, {
      sides: iron,
      lid: i === ribs.length - 2 ? iron : null,
      bottom: i ? null : dark,
    }),
  );
  const planks = ribs.slice(1).flatMap((r, i) => {
    const q = ribs[i];
    const [a, b, c, d] = [
      [q.x, q.high + 0.03, -q.wide],
      [q.x, q.high + 0.03, q.wide],
      [r.x, r.high + 0.03, r.wide],
      [r.x, r.high + 0.03, -r.wide],
    ];
    return [
      { color: deck, p: [a, b, c] },
      { color: deck, p: [a, c, d] },
    ];
  });
  const ship = [
    ...hull,
    ...planks,
    ...ribs.slice(1).flatMap((r, i) => {
      const q = ribs[i];
      return [-1, 1].flatMap((s) => [
        ...beam(
          [q.x, q.high + 0.35, s * q.wide],
          [r.x, r.high + 0.35, s * r.wide],
          0.18,
          dark,
          0.8,
        ),
        ...(i < 2 || i > 3
          ? rail([q.x, q.high + 0.6, s * q.wide], [r.x, r.high + 0.6, s * r.wide], 1, dark, {
              every: 1.8,
              thick: 0.07,
              bars: [1],
            })
          : []),
      ]);
    }),
    // The deckhouse and the bridge on it, the funnel behind them.
    ...block([-15.4, -3], [0, 3.1], [-2.8, 2.8], iron, { lid: deck }),
    ...block([-11.4, -4.3], [3.1, 6], [-2.1, 2.1], mix(iron, 0xffffff, 0.06)),
    ...block([-11.8, -3.8], [6, 6.25], [-2.4, 2.4], dark, { lid: 0x5a5250 }),
    ...[-1.3, 0, 1.3].flatMap((u) =>
      pane(right(-4.3), u, 4.8, [0.95, 0.95], { frame: dark, cross: false }),
    ),
    ...[front(2.1), rear(-2.1)].flatMap((face) =>
      panes(
        face,
        [
          [-6, 4.8, 1.4, 0.95],
          [-9, 4.8, 1.4, 0.95],
        ],
        { frame: dark, cross: false },
      ),
    ),
    ...tube([-13.2, 2.5, 0], [-13.6, 9.4, 0], 0.85, 0.75, 8, dark, { face: COLORS.black }),
    ...tube([-12.2, 2.5, 1.5], [-12.3, 6.8, 1.5], 0.16, 0.13, 5, dark),
    ...tube([-14.6, 2.2, -1.4], [-14.8, 5.4, -1.4], 0.2, 0.2, 5, dark),
    ...block([2, 7], [0, 0.18], [-1.7, 1.7], dark, { lid: deck }),
    // The mast on three legs, with its boom and stays, and the gun at the bow.
    ...[
      [8.8, -2.2],
      [8.8, 2.2],
      [12.6, 0],
    ].flatMap(([x, z]) => beam([x, 0, z], [10, 13, 0], 0.32, 0x554c4a)),
    ...lattice(
      [
        [8.8, 0, -2.2],
        [9.9, 12, -0.15],
      ],
      [
        [8.8, 0, 2.2],
        [9.9, 12, 0.15],
      ],
      9,
      0.09,
      dark,
      { both: false },
    ),
    ...beam([10, 12.4, 0], [10, 14.4, 0], 0.2, dark),
    ...beam([9.2, 5, 0], [3.6, 10.6, 0.4], 0.2, dark),
    ...beam([3, 11.2, 0.4], [4.6, 9.9, 0.4], 0.2, dark),
    ...beam([10, 13, 0], [3.6, 10.6, 0.4], 0.06, dark),
    ...block([16.6, 18.2], [0.1, 1], [-0.6, 0.6], dark),
    ...tube([17.4, 1, 0], [20, 1.8, 0], 0.2, 0.15, 6, dark),
  ];
  // She lies on one side, a little across her box, with the bow down.
  const onSide = swung(leaning(ship, 'x', -0.26), 0.1);
  return leaning(moved(onSide, [-2, 9.7, 1.6]), 'z', -0.24);
}

/** The church: a tall nave and a lower chancel at +x under roofs of long boards, with pointed windows. */
export function church() {
  const stone = 0x67625d;
  const tones = [0x625d57, 0x6e6861, 0x59544f];
  const [nave, chancel] = [
    { x: [-12, 3.3], z: [-5.9, 8.3], eaves: 6.6, ridge: 16.7, roof: [-12.4, 3.3], edge: 7.9 },
    { x: [3.3, 10.6], z: [-3.7, 6.1], eaves: 6.6, ridge: 13.6, roof: [3.3, 11.8], edge: 5.8 },
  ];
  const zm = 1.2;
  /** Boards that overlap down the slope. */
  const boards = ({ roof, ridge, eaves, z, edge }, n) =>
    [-1, 1].flatMap((way) => {
      const slope = (ridge - eaves) / (z[1] - zm);
      return Array.from({ length: n }, (_, i) => {
        const [a, b] = [(i / n) * edge, ((i + 1.12) / n) * edge];
        return plate(
          roof,
          [zm + way * a, ridge - slope * a],
          [zm + way * b, ridge - slope * b + 0.1],
          0.13,
          tones[(i + (way > 0 ? 1 : 0)) % 3],
        );
      }).flat();
    });
  /** A window with a pointed top in a rough frame. */
  const lancet = ({ axis, at, way }, u, tall = 3.1) => {
    const arch = (w, y0, y1) => [
      [u - w, y0],
      [u + w, y0],
      [u + w, y1 - w * 1.3],
      [u, y1],
      [u - w, y1 - w * 1.3],
    ];
    const deep = (out) => (way > 0 ? [at - 0.02, at + out] : [at - out, at + 0.02]);
    return [
      ...wall(axis, deep(0.08), arch(0.95, 1.9, 2.2 + tall), 0x7a746c),
      ...wall(axis, deep(0.13), arch(0.55, 2.2, 1.85 + tall), COLORS.glass),
      ...onWall({ axis, at, way }, [u - 0.05, u + 0.05], [2.2, 1.8 + tall], 0.17, 0x4b4641),
      ...onWall({ axis, at, way }, [u - 0.5, u + 0.5], [3.4, 3.5], 0.17, 0x4b4641),
    ];
  };
  const rose = (at, way, y) => [
    ...tube([at - 0.05, y, zm], [at + way * 0.1, y, zm], 1.75, 1.75, 8, 0x7a746c),
    ...tube([at, y, zm], [at + way * 0.18, y, zm], 1.3, 1.3, 8, 0x4f6874),
    ...block(
      [at, at + way * 0.24].sort((a, b) => a - b),
      [y - 1.3, y + 1.3],
      [zm - 0.07, zm + 0.07],
      0x4b4641,
    ),
    ...block(
      [at, at + way * 0.24].sort((a, b) => a - b),
      [y - 0.07, y + 0.07],
      [zm - 1.3, zm + 1.3],
      0x4b4641,
    ),
  ];
  return [
    ...block([-12.4, 11.8], [0, 0.35], [-6.5, 8.9], 0x57524d),
    ...[nave, chancel].flatMap(({ x, z, eaves, ridge }) =>
      shell(x, [z[0], z[1]], [0.3, eaves, ridge - 0.15], stone),
    ),
    ...boards(nave, 11),
    ...boards(chancel, 8),
    ...[nave, chancel].flatMap(({ roof, ridge }) =>
      block(roof, [ridge, ridge + 0.3], [zm - 0.2, zm + 0.2], 0x59544f),
    ),
    ...[-8, -4.5, -0.9].flatMap((u) => [
      ...lancet(front(nave.z[1]), u),
      ...lancet(rear(nave.z[0]), u),
    ]),
    ...lancet(front(chancel.z[1]), 5.2),
    ...lancet(rear(chancel.z[0]), 5.2),
    ...[-2, 4.4].flatMap((u) => lancet(right(chancel.x[1]), u)),
    ...door(right(chancel.x[1]), zm, 0.3, {
      frame: 0x7a746c,
      leaf: 0x4a3f38,
      wide: 1.9,
      high: 2.9,
    }),
    ...wall(
      'x',
      [chancel.x[1] - 0.02, chancel.x[1] + 0.12],
      [
        [zm - 1, 3.4],
        [zm + 1, 3.4],
        [zm, 5.8],
      ],
      COLORS.glass,
    ),
    ...rose(chancel.x[1], 1, 8.8),
    ...rose(nave.x[0], -1, 8.8),
    ...onWall(left(nave.x[0]), [zm - 0.09, zm + 0.09], [13, 14.8], 0.12, 0x7a746c),
    ...onWall(left(nave.x[0]), [zm - 0.55, zm + 0.55], [14, 14.2], 0.12, 0x7a746c),
  ];
}

/** The whaling warehouse: a tall hall at -x and a lower one, clad in blue-grey sheets under roofs of rusty ones. */
export function whalingWarehouse() {
  const skin = 0x728588;
  const rust = [0x87695a, 0x9a7d6a, 0x74564c, 0xa08a78];
  const steel = 0x5a3b39;
  const next = chance(15);
  const zm = 2;
  const halls = [
    { x: [-25.3, 0], z: [-13.9, 17.2], low: 2, eaves: 14, ridge: 23.6, over: 2 },
    { x: [0, 24.4], z: [-13.9, 17.2], low: 2, eaves: 9.8, ridge: 18.2, over: 2.4 },
  ];
  const clad = (face, [a, b], [y0, y1], count) =>
    Array.from({ length: count }, () => {
      const u = a + next() * (b - a - 3);
      const y = y0 + next() * (y1 - y0 - 2);
      return onWall(
        face,
        [u, u + 1.5 + next() * 2.2],
        [y, y + 1.2 + next() * 1.5],
        0.12,
        rust[Math.floor(next() * 4)],
      );
    }).flat();
  return [
    ...halls.flatMap(({ x, z, low, eaves, ridge, over }) => [
      ...block(x, [low - 1.9, low + 0.2], z, 0x5d6b6e),
      ...shell(x, z, [low, eaves, ridge - 0.2], skin),
      ...[-1, 1].flatMap((way) => {
        const far = (way > 0 ? z[1] - zm : zm - z[0]) + over;
        const slope = (ridge - eaves) / ((z[1] - z[0]) / 2);
        const rows = 5;
        return Array.from({ length: rows }, (_, r) =>
          steps(x[0] - 0.4, x[1] + (x[1] > 1 ? 0.4 : 0.2), 2.8).flatMap(([a, b]) => {
            const [d0, d1] = [(r / rows) * far, ((r + 1.05) / rows) * far];
            const up = next() * 0.1;
            return plate(
              [a, b + 0.05],
              [zm + way * d0, ridge - slope * d0 + up],
              [zm + way * d1, ridge - slope * d1 + up],
              0.14,
              rust[Math.floor(next() * 4)],
            );
          }),
        ).flat();
      }),
      ...z.flatMap((at) =>
        [low + 2.7, low + 5.4].flatMap((y) =>
          onWall(at > 0 ? front(at) : rear(at), x, [y, y + 0.18], 0.1, 0x5f7175),
        ),
      ),
      ...clad(front(z[1]), x, [low, eaves - 2], 3),
      ...clad(rear(z[0]), x, [low, eaves - 2], 3),
    ]),
    // Rows of boarded windows high up, and the gate at -x.
    ...[-20.5, -13.5, -6.5].flatMap((u) =>
      [front(17.2), rear(-13.9)].flatMap((face) => [
        ...pane(face, u, 11.6, [4.4, 2.3], { frame: 0x5f7175, glass: 0x54707f }),
        ...onWall(face, [u - 1.6, u + 2.1], [11.9, 12.3], 0.16, 0x7d8a8c),
      ]),
    ),
    ...[-6.5, 2, 9.5].flatMap((u) => pane(left(-25.3), u, 11.6, [3.8, 2.3], { frame: 0x5f7175 })),
    ...[-4.5, 1, 6.5].flatMap((u) => pane(right(24.4), u, 7.8, [3, 1.3], { frame: 0x5f7175 })),
    ...onWall(left(-25.3), [-1.9, 5.5], [2, 7.2], 0.12, 0x4c5a5f),
    ...onWall(left(-25.3), [-1.7, 1.7], [2, 7], 0.18, 0x5d6674),
    ...onWall(left(-25.3), [1.9, 5.3], [2, 7], 0.18, 0x5d6674),
    ...clad(right(24.4), [-12, 15], [2, 9], 4),
    ...clad(left(-25.3), [6, 16], [2, 9], 2),
    // The lean-to at the back that fell apart, and the chutes and girders beside it.
    ...[3.2, 9, 15, 21].flatMap((u) => [
      ...post(u, -21.6, [0, 8], 0.3, skin),
      ...beam([u, 8, -21.6], [u, 9.6, -14], 0.22, skin),
    ]),
    ...beam([3.2, 8, -21.6], [21, 8, -21.6], 0.24, skin),
    ...[3.6, 7, 12.5, 16.4].flatMap((u) =>
      plate(
        [u, u + 2.9 + next()],
        [-14, 9.7],
        [-20.5 + next() * 3, 8.3],
        0.13,
        rust[Math.floor(next() * 4)],
      ),
    ),
    ...steps(3.2, 21, 1.1).flatMap(([a, b]) =>
      next() < 0.25
        ? []
        : block(
            [a, b - 0.12],
            [2 + next() * 2.5, 7.8],
            [-21.7, -21.55],
            next() < 0.3 ? rust[1] : skin,
          ),
    ),
    ...[
      [
        [-21.5, 0.9, -19],
        [-19, 13, -13.5],
      ],
      [
        [-3.8, 1, -21],
        [-13, 3.2, -15.8],
      ],
      [
        [-11.5, 0.8, -17.5],
        [-13.5, 13, -13.6],
      ],
    ].flatMap(([a, b]) => tube(a, b, 1.05, 1.05, 8, 0x7d6152, { face: 0x4b3a34 })),
    ...mastOf([-14.8, -16.6], 14, steel),
    ...lattice(
      [
        [-14.8, 13, -21],
        [-14.8, 13, -13],
      ],
      [
        [-14.8, 14.2, -21],
        [-14.8, 14.2, -13],
      ],
      6,
      0.13,
      steel,
    ),
    ...lattice(
      [
        [-26.4, 13, 17],
        [-26.4, 13, 24],
      ],
      [
        [-26.4, 14.2, 17],
        [-26.4, 14.2, 24],
      ],
      5,
      0.13,
      steel,
    ),
    ...[13, 14.2].flatMap((y) => [
      ...beam([-14.8, y, -21], [-14.8, y, -13], 0.16, steel),
      ...beam([-26.4, y, 13], [-26.4, y, 24], 0.16, steel),
    ]),
  ];
}
/** A girder that stands: four legs with bars between them. */
function mastOf([x, z], high, color, half = 0.75) {
  const legs = [
    [x - half, z - half],
    [x + half, z - half],
    [x + half, z + half],
    [x - half, z + half],
  ];
  return legs.flatMap(([a, b], i) => {
    const [c, d] = legs[(i + 1) % 4];
    return [
      ...beam([a, 0, b], [a, high, b], 0.18, color),
      ...lattice(
        [
          [a, 0, b],
          [a, high, b],
        ],
        [
          [c, 0, d],
          [c, high, d],
        ],
        7,
        0.1,
        color,
        { both: false },
      ),
    ];
  });
}

/** A tank for oil with a railing around its open top. `room` is that of the tank alone. */
export function oilTank(room) {
  const iron = 0x4f3f3e;
  const c = [mid(room.x), mid(room.z)];
  const far = Math.max(size(room.x), size(room.z)) / 2 - 0.05;
  const drum = (y0, y1, r, color, more) =>
    tube([c[0], y0, c[1]], [c[0], y1, c[1]], r, r, 10, color, more);
  const top = ring(10, 10.9, far - 0.15, 0.5, c);
  return [
    ...drum(0, 0.95, far, 0x574c4b),
    ...drum(0.95, 10.75, far - 0.12, iron, { ends: false }),
    ...[3.9, 7.2].flatMap((y) => drum(y, y + 0.16, far - 0.05, mix(iron, 0, 0.2), { ends: false })),
    ...drum(10.6, 10.9, far, mix(iron, 0xffffff, 0.08)),
    ...drum(10.9, 11.25, far - 1.1, SNOW),
    ...top.flatMap((p, i) =>
      rail(p, top[(i + 1) % 10], 0.85, iron, { every: 1.9, thick: 0.08, bars: [1] }),
    ),
    ...[0.35, 0.65].flatMap((s) =>
      beam(
        [c[0] + far * Math.cos(0.3), 0.2, c[1] + s],
        [c[0] + far * Math.cos(0.3), 10.8, c[1] + s],
        0.08,
        iron,
      ),
    ),
  ];
}

/** A hay wagon with a rack at +x, its drawbar at -x and snow on its floor. */
export function hayWagon() {
  const wood = 0x7a5f4e;
  const rack = 0x6d5d4a;
  const [x, z] = [
    [-3.9, 4.2],
    [-2.7, 1.1],
  ];
  const zm = mid(z);
  return [
    ...steps(...z, 0.48).flatMap(([a, b], i) =>
      block(x, [1.62, 1.78], [a + 0.02, b - 0.02], mix(wood, i % 2 ? 0 : 0xffffff, 0.07)),
    ),
    ...z.flatMap((at) => block(x, [1.4, 1.85], [at - 0.06, at + 0.06], 0x6b5040)),
    ...x.flatMap((at) => block([at - 0.06, at + 0.06], [1.4, 1.85], z, 0x6b5040)),
    ...[-1.3, 1.3].flatMap((s) => beam([x[0], 1.3, zm + s], [x[1], 1.3, zm + s], 0.18, 0x5a5750)),
    ...[-2.4, 2.6].flatMap((u) => [
      ...block([u - 0.12, u + 0.12], [0.6, 1.25], [zm - 1.45, zm + 1.45], 0x6f7064),
      ...[-1.6, 1.6].flatMap((s) =>
        tube([u, 0.62, zm + s - 0.16], [u, 0.62, zm + s + 0.16], 0.62, 0.62, 8, 0x2f2a29, {
          face: 0x6a5a50,
        }),
      ),
    ]),
    ...beam([-6.3, 0.45, 0.4], [-3, 1, zm], 0.16, 0x77786c),
    ...[z[0] + 0.05, z[0] + 1.3, z[1] - 1.3, z[1] - 0.05].flatMap((s) =>
      beam([4.2, 1.6, s], [4.8, 3.55, s], 0.13, rack),
    ),
    ...[2.1, 2.55, 3, 3.45].flatMap((y) => {
      const at = 4.2 + ((y - 1.6) / 1.95) * 0.6;
      return block([at - 0.04, at + 0.04], [y - 0.09, y + 0.09], z, rack);
    }),
    ...block([4.6, 4.85], [3.5, 3.65], [-0.4, 1.1], SNOW),
    ...block([-1.6, 2.4], [1.78, 1.95], [-1.4, 1.1], SNOW, {
      top: { x: [-0.8, 2], z: [-0.9, 0.8] },
    }),
    ...block([1.6, 4.1], [1.78, 1.98], [-2.6, 0.3], SNOW, {
      top: { x: [2, 3.9], z: [-2.2, -0.2] },
    }),
  ];
}

/** The bare walls of a trailer: another thing holds its roof. */
export function trailerWalls(
  room,
  { paint = 0x8f8b88, band = 0x4f6a60, trim = 0x4e5068, lid = 0x4c4c6c } = {},
) {
  const { x, z } = room;
  return [
    ...block(x, [0.35, 3.85], z, paint),
    ...block([x[0] + 0.1, x[1] - 0.1], [0, 0.45], [z[0] + 0.1, z[1] - 0.1], 0x343a40),
    ...block([x[0] - 0.03, x[1] + 0.03], [0.35, 0.8], [z[0] - 0.03, z[1] + 0.03], trim),
    ...block([x[0] - 0.02, x[1] + 0.02], [1.85, 2.15], [z[0] - 0.02, z[1] + 0.02], band),
    ...block([x[0] - 0.04, x[1] + 0.04], [3.85, 4], [z[0] - 0.04, z[1] + 0.04], trim, { lid }),
  ];
}
/** Two trailers at a right angle; the first has lost its snow. */
export function trailerCorner() {
  const own = { x: [-5.75, 5.75], z: [-1.6, 1.6] };
  return [
    ...moved(swung(trailerWalls(own), Math.PI / 4), [-4.3, 0, -1]),
    ...moved(
      swung(
        trailer(
          { x: [-6.2, 6.1], y: [0, 4.9], z: [-2.35, 2.3] },
          {
            paint: 0x9c9ea0,
            band: 0x657a74,
            doorAt: -4,
            windows: [-1.2, 0.5],
            bottles: 1,
            step: 0x6b4b3a,
          },
        ),
        -Math.PI / 4,
      ),
      [3.6, 0, 1.55],
    ),
  ];
}
void along;
void facing;
