import {
  along,
  beam,
  between,
  block,
  chance,
  COLORS,
  door,
  lattice,
  leaning,
  mid,
  mix,
  moved,
  onWall,
  pane,
  rail,
  ring,
  side,
  stairs,
  steps,
  swung,
  tip,
  tube,
} from './kit.mjs';

const PINK = 0xd87c7a;
const PINK_PALE = 0xc09a94;
const TEAL = 0x3f7f90;
const front = (at) => ({ axis: 'z', at, way: 1 });
/** A roof with four slopes over a square. */
const pyramid = (x, z, [low, high], color) =>
  tip(
    [
      [x[0], low, z[0]],
      [x[1], low, z[0]],
      [x[1], low, z[1]],
      [x[0], low, z[1]],
    ],
    [mid(x), high, mid(z)],
    (i) => mix(color, 0, i % 2 ? 0.12 : 0),
    color,
  );
const fence = (corners, high, color, more) =>
  corners.slice(1).flatMap((c, i) => rail(corners[i], c, high, color, more));

/** A lookout for forest fires: a cabin on four tall legs, with stairs that turn on landings at -x. */
export function lookoutTower(room) {
  const legs = [-3.6, 4.7];
  const deep = [-4.8, 3.2];
  const top = 13.9;
  const S = { snow: COLORS.snowBlue, every: 0.95, thick: 0.09 };
  const laneA = -4.85;
  const laneB = -2.2;
  const far = [-4.7, -2.4];
  const near = [0.6, 3];
  const landing = (y, z) => [
    ...block([-6.05, -0.95], [y - 0.18, y], z, PINK, { lid: 0xc98a86 }),
    ...rail([-6, y, z[0]], [-6, y, z[1]], 1, PINK, S),
    ...rail([-6, y, z === near ? z[1] : z[0]], [-1, y, z === near ? z[1] : z[0]], 1, PINK, S),
  ];
  const flight = (y0, y1, up, x) => {
    const [a, b] = up ? [near[0], far[1]] : [far[1], near[0]];
    return [
      ...stairs([x, y0, a], [x, y1, b], 1.9, PINK, { rise: 0.42 }),
      ...[-1, 1].flatMap((s) =>
        rail([x + s * 0.95, y0, a], [x + s * 0.95, y1, b], 0.95, PINK, {
          every: 1.1,
          thick: 0.07,
          bars: [1],
        }),
      ),
    ];
  };
  const cabin = { x: [-2.4, 3.6], z: [-3.8, 2.2], y: [top, 16.8] };
  return [
    ...legs.flatMap((x) => deep.flatMap((z) => beam([x, 0, z], [x, top, z], 0.38, PINK))),
    ...[
      [-5.95, 2.95],
      [-5.95, -4.6],
    ].flatMap(([x, z]) => beam([x, 0, z], [x, 12, z], 0.24, PINK)),
    ...[4.6, 9].flatMap((y) => [
      ...beam([legs[1], y, deep[0]], [legs[1], y, deep[1]], 0.26, PINK),
      ...beam([legs[0], y, deep[1]], [legs[1], y, deep[1]], 0.26, PINK),
      ...beam([legs[0], y, deep[0]], [legs[1], y, deep[0]], 0.26, PINK),
    ]),
    ...landing(2.25, far),
    ...landing(4.5, near),
    ...landing(6.75, far),
    ...landing(9, near),
    ...landing(11.2, far),
    ...flight(0.1, 2.25, true, laneB),
    ...flight(2.25, 4.5, false, laneA),
    ...flight(4.5, 6.75, true, laneB),
    ...flight(6.75, 9, false, laneA),
    ...flight(9, 11.2, true, laneB),
    ...flight(11.2, top, false, laneA),
    ...block([-3.9, 5], [top - 0.25, top], [-5.25, 3.5], PINK, { lid: 0xc98a86 }),
    ...block([-6, -3.9], [top - 0.25, top], [0.6, 3.5], PINK),
    ...fence(
      [
        [-3.9, top, 0.6],
        [-3.9, top, -5.2],
        [4.95, top, -5.2],
        [4.95, top, 3.45],
        [-6, top, 3.45],
        [-6, top, 0.7],
      ],
      1.05,
      PINK,
      S,
    ),
    ...block(cabin.x, [top, 16.6], cabin.z, PINK),
    ...[
      front(cabin.z[1]),
      { axis: 'z', at: cabin.z[0], way: -1 },
      { axis: 'x', at: cabin.x[0], way: -1 },
      { axis: 'x', at: cabin.x[1], way: 1 },
    ].flatMap((face, n) =>
      steps(
        ...(face.axis === 'z' ? cabin.x : cabin.z).map((v, i) => v + (i ? -0.25 : 0.25)),
        1.4,
      ).flatMap((span, i) =>
        n === 2 && i === 0
          ? door(face, mid(span), top, { frame: 0x7fa5ab, leaf: 0x5b8a92, high: 2 })
          : pane(face, mid(span), 15.7, [1.05, 1.05], { frame: 0x7fa5ab, cross: false }),
      ),
    ),
    ...pyramid([-3, 4.2], [-4.4, 2.8], [16.6, 19.5], TEAL),
    ...[
      [
        [-3, 16.75, 2.75],
        [2, 16.75, 2.75],
      ],
      [
        [4.15, 16.75, -2],
        [4.15, 16.75, 2.7],
      ],
      [
        [-2.95, 16.75, -4.3],
        [-2.95, 16.75, 0],
      ],
      [
        [-1, 16.75, -4.35],
        [4.1, 16.75, -4.35],
      ],
    ].flatMap(([a, b]) => beam(a, b, 0.45, COLORS.snowBlue, 0.25)),
    ...beam([4.6, top, -4.9], [4.6, room.y[1], -4.9], 0.07, COLORS.dark),
    ...beam([3.6, 17.2, -4], [3.6, 20.6, -4], 0.07, 0x8a9a9c),
    ...[0, 1].flatMap((i) =>
      beam(
        [3.6 - 0.6 * (1 - i), 20, -4 - 0.6 * i],
        [3.6 + 0.6 * (1 - i), 20, -4 + 0.6 * i],
        0.05,
        0x8a9a9c,
      ),
    ),
  ];
}
/** What still stands of such a tower: legs, landings on both sides and the stairs between them along x. */
export function brokenTower(room) {
  const S = { snow: COLORS.snowBlue, every: 0.8, thick: 0.09 };
  const z = [-3.2, 1.8];
  const L = [-5, -2.6];
  const R = [0.4, 2.7];
  const landing = (y, x, edge) => [
    ...block(x, [y - 0.2, y], z, PINK, { lid: 0xa9a29f }),
    ...rail([edge, y, z[0]], [edge, y, z[1]], 1, PINK, S),
    ...rail([x[0], y, z[0]], [x[1], y, z[0]], 1, PINK, S),
    ...rail([x[0], y, z[1]], [x[1], y, z[1]], 1, PINK, { every: 0.8, thick: 0.09 }),
  ];
  const flight = (a, b, lane) => [
    ...stairs([a[0], a[1], lane], [b[0], b[1], lane], 1.9, PINK, { rise: 0.4 }),
    ...[-0.95, 0.95].flatMap((d) =>
      rail([a[0], a[1], lane + d], [b[0], b[1], lane + d], 0.95, PINK, {
        every: 1,
        thick: 0.07,
        bars: [1],
      }),
    ),
  ];
  return [
    ...[
      [-5.2, -0.65, 13.7, 0.36],
      [3.05, -0.65, 13.4, 0.36],
      [-4.9, -3.05, 12.8, 0.24],
      [2.6, -3.05, 9.6, 0.24],
      [-4.9, 1.85, 9.4, 0.24],
      [2.65, 1.85, 8.7, 0.24],
      [-5.2, 3, 8.4, 0.3],
    ].flatMap(([x, at, high, thick]) =>
      beam([x, 0, at], [x + 0.05, high, at], thick, mix(PINK, PINK_PALE, 0.3)),
    ),
    ...landing(2.5, R, 2.7),
    ...landing(4.7, L, -5),
    ...landing(6.8, R, 2.7),
    ...landing(9, L, -5),
    ...flight([-3.2, 0.1], [0.4, 2.5], 0.85),
    ...flight([0.4, 2.5], [-2.6, 4.7], -2.2),
    ...flight([-2.6, 4.7], [0.4, 6.8], 0.85),
    ...flight([0.4, 6.8], [-2.6, 9], -2.2),
    ...[4.6, 9.2].flatMap((y) => [
      ...beam([-5.2, y, -0.6], [-5.2, y - 0.7, room.z[1] - 0.1], 0.24, PINK_PALE),
      ...beam([3.05, y, -0.6], [room.x[1] - 0.1, y - 0.6, 3.6], 0.24, PINK_PALE),
    ]),
    ...beam([-5.2, 7, 0], [room.x[0] + 0.1, 6.2, 2.6], 0.22, PINK_PALE),
  ];
}
/** The cabin of a lookout after its fall: a square of boards with gaps, windows and a roof with holes, lying on a corner. `roofed` leaves the roof on. */
export function fallenLookout(room, { seed = 3, roofed = true, lean = 0.5 } = {}) {
  const next = chance(seed);
  const h = 3.1;
  const x = [-h, h];
  const model = [];
  for (const [axis, at] of [
    ['z', h],
    ['z', -h],
    ['x', h],
    ['x', -h],
  ]) {
    for (let row = 0; row < 6; row++) {
      const y = [row * 0.48, row * 0.48 + 0.42];
      let u = -h;
      while (u < h - 0.4) {
        const v = Math.min(h, u + 1 + next() * 2.4);
        if (next() > 0.24 && !(row > 2 && row < 5 && u < 1.2 && v > -1.2)) {
          const tone = mix(PINK, PINK_PALE, next() < 0.5 ? 0 : 0.7);
          model.push(
            ...(axis === 'z'
              ? block([u, v - 0.06], y, [at - 0.05, at + 0.05], tone)
              : block([at - 0.05, at + 0.05], y, [u, v - 0.06], tone)),
          );
        }
        u = v;
      }
    }
    model.push(
      ...pane(
        { axis, at: at + Math.sign(at) * 0.02, way: Math.sign(at) },
        -0.6,
        1.95,
        [1.1, 1.05],
        { frame: 0x7fa5ab, glass: 0x5d6f73, cross: false },
      ),
    );
  }
  model.push(
    ...x.flatMap((px) => x.flatMap((pz) => beam([px, -0.1, pz], [px, 3.05, pz], 0.22, PINK))),
  );
  if (roofed) {
    const peak = [0, 5.4, 0];
    const c = [
      [-3.6, 2.9, -3.6],
      [3.6, 2.9, -3.6],
      [3.6, 2.9, 3.6],
      [-3.6, 2.9, 3.6],
    ];
    model.push(
      ...c.flatMap((p, i) => {
        const q = c[(i + 1) % 4];
        return [
          ...beam(p, peak, 0.2, TEAL),
          ...beam(p, q, 0.24, TEAL),
          ...Array.from({ length: 6 }, (_, k) => k).flatMap((k) => {
            if (next() < (i % 2 ? 0.45 : 0.15)) return [];
            const [a, b] = [k / 6 + 0.01, (k + 1) / 6 - 0.01];
            const low = [along(p, q, a), along(p, q, b)];
            const cut = (t) => 1 - Math.abs(2 * t - 1);
            return between(
              [...low, along(along(p, q, b), peak, 0)]
                .slice(0, 2)
                .concat([
                  [...along(along(p, q, b), [peak[0], peak[1], peak[2]], cut(b) * 0.95)],
                  [...along(along(p, q, a), [peak[0], peak[1], peak[2]], cut(a) * 0.95)],
                ]),
              [
                ...low,
                along(along(p, q, b), peak, cut(b) * 0.95),
                along(along(p, q, a), peak, cut(a) * 0.95),
              ].map(([u, y, w]) => [u, y + 0.08, w]),
              { sides: mix(TEAL, 0x62a3b3, next()) },
            );
          }),
        ];
      }),
    );
    model.push(
      ...beam([-3.5, 3.1, 3.55], [1, 3.1, 3.55], 0.4, COLORS.snowBlue, 0.2),
      ...beam([3.55, 3.1, -3], [3.55, 3.1, 2.4], 0.4, COLORS.snowBlue, 0.2),
      ...beam([-3.4, 3, -2], [-4.4, 5.6, -2], 0.05, 0x8a9a9c),
    );
  } else
    model.push(
      ...block([-3.3, 3.3], [-0.2, 0], [-3.3, 3.3], TEAL),
      ...block([-3.4, -0.5], [0, 0.12], [2.7, 3.4], COLORS.snowBlue),
    );
  const tilted = leaning(leaning(model, 'z', lean), 'x', lean * 0.6);
  let low = Infinity;
  for (const { p } of tilted) for (const c of p) low = Math.min(low, c[1]);
  return moved(tilted, [mid(room.x), room.y[0] - low, mid(room.z)]);
}
/** A mast of three or four legs that gets narrower, with bars across. */
function mast(at, [y0, y1], [wide0, wide1], legs, count, thick, color) {
  const loop = (y, far) => ring(legs, y, far, 0.5, at);
  const [low, high] = [loop(y0, wide0), loop(y1, wide1)];
  return low.flatMap((p, i) => {
    const tone = typeof color === 'function' ? undefined : color;
    const j = (i + 1) % legs;
    return Array.from({ length: count }, (_, n) => {
      const c = tone ?? color(n / count);
      const [a, b] = [n / count, (n + 1) / count];
      return [
        ...beam(along(p, high[i], a), along(p, high[i], b), thick * 1.7, c),
        ...lattice(
          [along(p, high[i], a), along(p, high[i], b)],
          [along(low[j], high[j], a), along(low[j], high[j], b)],
          1,
          thick,
          c,
          { both: n % 2 === 0 },
        ),
      ];
    }).flat();
  });
}
export function radioMast() {
  const top = 46;
  const bands = [6.5, 13, 19, 26, 38, 43, top];
  const tone = (y) => (bands.findIndex((v) => y < v) % 2 ? 0xb4b5aa : 0x9c4440);
  const far = (y) => 4.4 - (y / top) * 2.4;
  const leg = (i, y) => ring(3, y, far(y), i + 0.25)[0];
  const floors = [0, 3.4, 6.5, 9.7, 13, 16, 19, 22.4, 26, 29, 32, 35, 38, 40.5, 43, top];
  return [
    ...floors.slice(1).flatMap((high, n) => {
      const low = floors[n];
      const color = tone(low + 0.1);
      return [0, 1, 2].flatMap((i) => [
        ...beam(leg(i, low), leg(i, high), 0.42 - n * 0.013, color),
        ...beam(leg(i, high), leg(i + 1, high), 0.16, color),
        ...beam(
          leg(n % 2 ? i : i + 1, low),
          leg(n % 2 ? i + 1 : i, high),
          0.13,
          mix(color, 0, 0.1),
        ),
      ]);
    }),
    // The frames for the antennas, one at each leg.
    ...[0, 1, 2].flatMap((i) => {
      const p = leg(i, top);
      const out = ring(3, top + 0.8, 4.6, i + 0.25)[0];
      const [dx, dz] = [-out[2] / 4.6, out[0] / 4.6];
      const side3 = (s, y) => [out[0] + dx * s * 2.3, y, out[2] + dz * s * 2.3];
      return [
        ...[-1, 1].flatMap((s) => beam([p[0], top, p[2]], side3(s, top + 0.8), 0.14, 0x9c4440)),
        ...[0.4, 1.4].flatMap((y) => beam(side3(-1, top + y), side3(1, top + y), 0.14, 0x9c4440)),
        ...[-1, 0, 1].flatMap((s) =>
          beam(side3(s, top - 0.4), side3(s, top + (s ? 4.2 : 2)), 0.12, 0xb4b5aa),
        ),
      ];
    }),
    // The cables, and the box that they end in.
    ...[-0.15, 0.15].flatMap((x) => {
      const [a, b] = [0, top].map((y) => along(leg(0, y), leg(1, y), 0.5 + x * 0.2));
      return beam(a, b, 0.14, 0x26292b);
    }),
  ];
}
const stairsUp = (a, b, wide, color) =>
  [-1, 1]
    .flatMap((s) =>
      beam([a[0], a[1], a[2] + (s * wide) / 2], [b[0], b[1], b[2] + (s * wide) / 2], 0.07, color),
    )
    .concat(
      Array.from(
        { length: Math.round((b[1] - a[1]) / 1.6) },
        (_, i, all = Math.round((b[1] - a[1]) / 1.6)) => {
          const p = along(a, b, (i + 0.5) / all);
          return beam([p[0], p[1], p[2] - wide / 2], [p[0], p[1], p[2] + wide / 2], 0.06, color);
        },
      ).flat(),
    );
export const ladder = (room, color) => {
  const alongZ = room.z[1] - room.z[0] > room.x[1] - room.x[0];
  const wide = (alongZ ? room.z[1] - room.z[0] : room.x[1] - room.x[0]) - 0.14;
  const at = [mid(room.x), mid(room.z)];
  const p = (s, y) =>
    alongZ ? [at[0], y, at[1] + (s * wide) / 2] : [at[0] + (s * wide) / 2, y, at[1]];
  return [
    ...[-1, 1].flatMap((s) => beam(p(s, room.y[0]), p(s, room.y[1]), 0.12, color)),
    ...steps(room.y[0], room.y[1], 0.7).flatMap(([y, z]) =>
      beam(p(-1, (y + z) / 2), p(1, (y + z) / 2), 0.09, color),
    ),
  ];
};
export const trussPost = (room, color) => {
  const x = mid(room.x);
  const z = [room.z[0] + 0.1, room.z[1] - 0.1];
  return [
    ...z.flatMap((at) => beam([x, room.y[0], at], [x, room.y[1], at], 0.16, color)),
    ...lattice(
      [
        [x, room.y[0], z[0]],
        [x, room.y[1], z[0]],
      ],
      [
        [x, room.y[0], z[1]],
        [x, room.y[1], z[1]],
      ],
      Math.max(2, Math.round((room.y[1] - room.y[0]) / 1.8)),
      0.1,
      color,
    ),
  ];
};
export function pylon(room, color = 0x3f5452) {
  const at = [mid(room.x), mid(room.z)];
  const [low, high] = room.y;
  const body = high - 5;
  const arm = (y, reach) => [
    ...beam([at[0], y, at[1] - reach], [at[0], y, at[1] + reach], 0.3, color),
    ...[-1, 1].flatMap((s) => [
      ...beam([at[0], y + 1.6, at[1]], [at[0], y, at[1] + s * reach], 0.16, color),
      ...beam(
        [at[0], y, at[1] + s * reach * 0.94],
        [at[0], y - 1.2, at[1] + s * reach * 0.94],
        0.14,
        0x7d8b88,
      ),
    ]),
  ];
  return [
    ...mast(at, [low, body], [6, 1.7], 4, 7, 0.2, color),
    ...mast(at, [body, high], [1.7, 0.7], 4, 2, 0.18, color),
    ...arm(body - 1, (room.z[1] - room.z[0]) / 2 - 0.2),
    ...arm(high - 1.8, (room.z[1] - room.z[0]) * 0.36),
  ];
}
/** A hunter's blind: a box with half walls on braced legs, and a ramp to +x. */
export function huntersBlind(room, { rampAt = 0.5 } = {}) {
  const x = [room.x[0] + 0.25, room.x[0] + 3.35];
  const z = [room.z[0] + 0.25, room.z[1] - 0.2];
  const grey = 0x7b8c91;
  const pale = 0x93a2a5;
  const roof = room.y[1];
  const lane = room.z[0] + (room.z[1] - room.z[0]) * rampAt;
  const brace = (a, b) => [
    ...beam([a[0], 0.35, a[1]], [b[0], 1.85, b[1]], 0.09, pale),
    ...beam([b[0], 0.35, b[1]], [a[0], 1.85, a[1]], 0.09, pale),
  ];
  const c = [
    [x[0], z[0]],
    [x[1], z[0]],
    [x[1], z[1]],
    [x[0], z[1]],
  ];
  return [
    ...c.flatMap((p, i) => [
      ...beam([p[0], 0, p[1]], [p[0], 4.5, p[1]], 0.18, grey),
      ...brace(p, c[(i + 1) % 4]),
    ]),
    ...block([x[0] - 0.2, x[1] + 0.2], [1.85, 2.05], [z[0] - 0.2, z[1] + 0.2], pale),
    ...z.flatMap((at) => [
      ...block(x, [2.05, 3.2], [at - 0.05, at + 0.05], grey),
      ...block(x, [4.1, 4.5], [at - 0.05, at + 0.05], grey),
      ...block([mid(x) - 0.08, mid(x) + 0.08], [3.2, 4.1], [at - 0.06, at + 0.06], grey),
    ]),
    ...block([x[0] - 0.05, x[0] + 0.05], [2.05, 3.2], z, grey),
    ...x.flatMap((at) => block([at - 0.05, at + 0.05], [4.1, 4.5], z, grey)),
    ...[
      [z[0], lane - 0.6],
      [lane + 0.6, z[1]],
    ]
      .filter(([a, b]) => b - a > 0.2)
      .flatMap((span) => block([x[1] - 0.05, x[1] + 0.05], [2.05, 3.2], span, grey)),
    ...block(
      [x[0] - 0.12, x[1] + 0.15],
      [4.45, roof],
      [z[0] - 0.15, z[1] + 0.15],
      COLORS.snowBlue,
      { top: { x: [x[0] + 0.1, x[1] - 0.15], z: [z[0] + 0.1, z[1] - 0.15] } },
    ),
    ...block([x[0] + 0.1, x[1] - 0.1], [2.05, 2.15], [z[0] + 0.1, z[0] + 1], COLORS.snowBlue),
    ...stairs([room.x[1] - 0.1, 0.1, lane], [x[1] + 0.15, 1.95, lane], 1.05, 0x8d8a88, {
      rise: 0.3,
    }),
    ...beam([room.x[1] - 0.15, 0.15, lane], [x[1] + 0.15, 2.02, lane], 0.85, COLORS.snow, 0.06),
    ...block([x[0] + 0.3, x[0] + 0.62], [2.15, 2.9], [z[1] - 0.5, z[1] - 0.2], 0x3a5596),
  ];
}
/** Steps up a slope along x, with a railing on both sides. */
export const longStairs = (room) => {
  const z = mid(room.z);
  const a = [room.x[0] + 0.15, room.y[0] + 0.15, z];
  const b = [room.x[1] - 0.15, room.y[1] - 1.35, z];
  const wood = 0x76695f;
  const w = 0.85;
  return [
    ...stairs(a, b, w * 2, wood, { rise: 0.27, tread: 0x857870 }),
    // Posts carry them where the slope falls away, and a landing joins them to the ground at the top.
    ...[0.12, 0.38, 0.64, 0.9].flatMap((part) => {
      const at = along(a, b, part);
      const foot = at[1] - 4.5;
      return [
        ...[-w, w].flatMap((d) => beam([at[0], foot, z + d], [at[0], at[1], z + d], 0.16, wood)),
        ...beam([at[0], at[1] - 0.12, z - w], [at[0], at[1] - 0.12, z + w], 0.14, wood),
        ...beam([at[0], at[1] - 2, z - w], [at[0], at[1] - 0.3, z + w], 0.1, wood),
      ];
    }),
    ...[-w, w].flatMap((d) =>
      rail(
        [a[0] + 1, a[1] + ((b[1] - a[1]) * 1) / (b[0] - a[0]), z + d],
        [b[0], b[1], z + d],
        1.15,
        wood,
        { every: 1.15, thick: 0.09, snow: COLORS.snowBlue },
      ),
    ),
  ];
};

/** The dam: a leaning wall under a walkway, and the power house at its end on a base with a terrace. It stands at an angle to its room. */
export function dam() {
  const c = 0x475856;
  const dark = 0x3b4b4a;
  const pale = 0x586a66;
  const base = 9.1;
  const w = (out) => base + out;
  const wallX = [-67.6, 22];
  const H = [21.5, 49];
  const face = { axis: 'z', at: w(5.8), way: 1 };
  const terrace = 25.5;
  const slice = (at) => [
    [at, 0, w(-9)],
    [at, 0, w(0)],
    [at, 31.2, w(-5.6)],
    [at, 31.2, w(-12)],
  ];
  const walk = (at) => [
    [at, 31.2, w(-12)],
    [at, 31.2, w(-5.6)],
    [at, 32.3, w(-4.2)],
    [at, 32.3, w(-12.6)],
  ];
  const model = [
    ...between(slice(wallX[0]), slice(wallX[1]), { sides: c }),
    ...between(walk(wallX[0]), walk(wallX[1]), { sides: pale }),
    ...steps(wallX[0] + 2, 18, 7.8).flatMap(([at]) =>
      between(
        [
          [at, 6, w(-1)],
          [at + 1.2, 6, w(-1)],
          [at + 1.2, 6, w(-3)],
          [at, 6, w(-3)],
        ],
        [
          [at, 28, w(-4.6)],
          [at + 1.2, 28, w(-4.6)],
          [at + 1.2, 28, w(-6.5)],
          [at, 28, w(-6.5)],
        ],
        { sides: dark },
      ),
    ),
    ...rail([wallX[0], 32.3, w(-4.5)], [H[0], 32.3, w(-4.5)], 1.15, pale, {
      every: 3.1,
      thick: 0.12,
      snow: COLORS.snowBlue,
    }),
    ...rail([wallX[0], 32.3, w(-12.3)], [H[0], 32.3, w(-12.3)], 1.15, pale, {
      every: 3.1,
      thick: 0.12,
      snow: COLORS.snowBlue,
    }),
    ...[-60, -42, -14, 4].flatMap((at) =>
      block([at, at + 11], [32.3, 32.45], [w(-6.4), w(-4.9)], COLORS.snowBlue),
    ),
    ...block([H[0] - 1.5, H[1] + 0.5], [19, terrace], [w(-5), w(8.8)], pale),
    ...[
      [H[0] - 1.3, 25.4],
      [33.6, H[1] + 0.3],
    ].flatMap(([a, b]) =>
      rail([a, terrace, w(8.6)], [b, terrace, w(8.6)], 1.15, 0x9ba69d, {
        every: 2.4,
        thick: 0.12,
        snow: COLORS.snowBlue,
      }),
    ),
    ...stairs([29.5, 21.8, w(16)], [29.5, terrace, w(8.8)], 7.4, pale, { rise: 0.42 }),
    ...block([25.8, 33.2], [19, 21.8], [w(8), w(16)], c),
    ...block(H, [terrace, 41], [w(-15), w(5.8)], c),
    ...block([H[0] - 0.4, H[1] + 0.4], [40.6, 41.6], [w(-15.4), w(6.3)], pale),
    ...block([H[0] + 1.5, H[1] - 1], [41.6, 44.8], [w(-13.5), w(4.2)], c, { lid: 0x475856 }),
    ...[
      [
        [H[0], 41.75, w(5.8)],
        [H[1] - 4, 41.75, w(5.8)],
      ],
      [
        [H[0] + 2, 45, w(3.7)],
        [H[1] - 8, 45, w(3.7)],
      ],
      [
        [H[1] - 1.4, 45, w(-10)],
        [H[1] - 1.4, 45, w(3)],
      ],
      [
        [H[0] + 0.2, 41.75, w(-8)],
        [H[0] + 0.2, 41.75, w(4)],
      ],
    ].flatMap(([a, b]) => beam(a, b, 1.4, COLORS.snowBlue, 0.5)),
    ...[25.6, 32.2, 38.8].flatMap((u) => [
      ...[-2.35, 2.35].flatMap((d) =>
        onWall(face, [u + d - 0.2, u + d + 0.2], [35.8, 39], 0.5, 0x7f938d),
      ),
      ...[35.85, 38.95].flatMap((y) =>
        onWall(face, [u - 2.55, u + 2.55], [y - 0.2, y + 0.2], 0.55, 0x7f938d),
      ),
    ]),
    ...[25.6, 32.2, 38.8].flatMap((u, i) =>
      pane(face, u, 37.4, [4.4, 2.7], { frame: 0x7f938d, glass: i === 1 ? 0x20282b : 0x6f8589 }),
    ),
    ...door(face, 30, terrace, { frame: 0x7f938d, leaf: 0x55655f, wide: 2.2, high: 3.1 }),
    ...onWall(face, [27.8, 32.2], [29.2, 29.6], 1.3, COLORS.snowBlue),
    ...[28, 32].flatMap((u) => onWall(face, [u - 0.35, u + 0.35], [terrace, 29.2], 1.1, pale)),
    ...beam([32.2, 42.2, w(4)], [32.2, 42.2, w(9.5)], 0.6, 0x8d5f4c),
    ...onWall(face, [27.6, 32.4], [30.4, 32], 0.25, 0xb98c55),
    ...[34.6, 38.2].flatMap((u) => beam([u, 24, w(6.9)], [u, 34.8, w(6.4)], 0.32, 0x5a3b39)),
    ...lattice(
      [
        [34.6, 24, w(6.9)],
        [34.6, 34.8, w(6.4)],
      ],
      [
        [38.2, 24, w(6.9)],
        [38.2, 34.8, w(6.4)],
      ],
      4,
      0.22,
      0x5a3b39,
    ),
    ...[0, 1.8].flatMap((d) =>
      tube(
        [H[0] - 0.4, terrace, w(-1 + d)],
        [H[0] - 0.4, 37.5, w(-1 + d)],
        0.28,
        0.28,
        8,
        0x8a4a45,
      ),
    ),
  ];
  return swung(model, 0.2182, [0, base]);
}
/** The way into a railway tunnel in a tall front, which looks to -z. */
export function tunnel() {
  const stone = 0x69787d;
  const dark = 0x2c3438;
  const X = 24.5;
  const arch = [
    [-4.75, 0],
    [-4.75, 8.6],
    [-3.4, 10.9],
    [-1.4, 11.8],
    [1.4, 11.8],
    [3.4, 10.9],
    [4.75, 8.6],
    [4.75, 0],
  ];
  const at = [-6, -5.3];
  const outer = arch.map(([u, y]) => [u * 1.13, y === 0 ? 0 : y * 1.04]);
  const strip = (z, a, b, color) =>
    a.slice(1).flatMap((p, i) => {
      const [A, B, C, D] = [a[i], p, b[i + 1], b[i]].map(([u, y]) => [u, y, 0]);
      return between(
        [A, B, C, D].map(([u, y]) => [u, y, z[0]]),
        [A, B, C, D].map(([u, y]) => [u, y, z[1]]),
        { sides: color },
      );
    });
  const inside = arch.slice(1).flatMap((p, i) => {
    const q = arch[i];
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const out = [m[0] * 2, 5 + (m[1] - 5) * 2];
    return side(
      mix(dark, 0, 0.15),
      [
        [q[0], q[1], at[0]],
        [p[0], p[1], at[0]],
        [p[0], p[1], 16.5],
        [q[0], q[1], 16.5],
      ],
      [out[0], out[1], 5],
    );
  });
  const sideWall = (way) => [
    ...block([Math.min(way * 5.3, way * X), Math.max(way * 5.3, way * X)], [0, 17.1], at, dark),
    ...block(
      [Math.min(way * 5, way * X), Math.max(way * 5, way * X)],
      [0, 4],
      [at[0] - 0.35, at[1] + 0.6],
      stone,
    ),
    ...beam([way * 8, 4.1, at[0]], [way * 15, 4.1, at[0]], 0.7, COLORS.snowBlue, 0.3),
  ];
  return [
    ...sideWall(-1),
    ...sideWall(1),
    ...block([-5.3, 5.3], [12.2, 17.1], at, dark),
    ...strip([at[0] - 0.55, at[1]], arch, outer, stone),
    ...strip(
      at,
      outer,
      [
        [-5.3, 0],
        [-5.3, 9],
        [-5.3, 12.2],
        [-1.6, 12.3],
        [1.6, 12.3],
        [5.3, 12.2],
        [5.3, 9],
        [5.3, 0],
      ],
      dark,
    ),
    ...inside,
    ...side(
      0x171c1e,
      arch.map(([u, y]) => [u, y, 16.5]),
      [0, 5, 20],
    ),
    ...block([-X, X], [17.1, 19.5], [at[0] - 0.35, 11.2], stone),
    ...[
      [-20, -12],
      [-9, 6],
      [10, 16],
    ].flatMap(([a, b]) => beam([a, 19.65, at[0]], [b, 19.65, at[0]], 0.8, COLORS.snowBlue, 0.35)),
    ...beam([-1.5, 12.55, at[0] - 0.2], [2.4, 12.45, at[0] - 0.2], 0.7, COLORS.snowBlue, 0.3),
  ];
}
/** The deck of a short railway bridge, on beams that lie across. */
export function bridgeDeck(room) {
  const [low, top] = room.y;
  const steel = 0x5f7b82;
  const [z0, z1] = room.z;
  const floor = top - 0.7;
  return [
    ...block(room.x, [low + 1.1, floor], [z0 + 0.4, z1 - 0.4], steel, { lid: 0x88aeb6 }),
    ...[z0 + 0.3, z1 - 0.3].flatMap((z) => [
      ...block(room.x, [floor - 0.3, top - 0.12], [z - 0.3, z + 0.3], steel),
      ...beam(
        [room.x[0] + 9, top - 0.06, z],
        [room.x[1] - 6, top - 0.06, z],
        0.7,
        COLORS.snowBlue,
        0.12,
      ),
    ]),
    ...[-0.72, -0.24, 0.24, 0.72].flatMap((part) => {
      const x = mid(room.x) + ((room.x[1] - room.x[0]) / 2) * part;
      return block([x - 0.8, x + 0.8], [low, low + 1.1], [z0 + 0.8, z1 - 0.8], 0x4f6a72);
    }),
  ];
}
/** A railway bridge: a deck on trusses that stand on piers, or on piers that are there already. */
export function railBridge(room, { piers = true } = {}) {
  const X = [room.x[0], room.x[1]];
  const steel = 0x5f7b82;
  const deck = 0x88aeb6;
  const stone = 0x66857f;
  return [
    ...block(X, [17.6, 19], [-7.3, 7.3], steel, { lid: 0x6a8088 }),
    ...block(X, [19, 19.15], [-2.7, 3.2], deck),
    ...[-7, 7].flatMap((z) => [
      ...block(X, [19, 19.7], [z - 0.3, z + 0.3], steel),
      ...[
        [-40, -8],
        [2, 30],
      ].flatMap(([a, b]) => beam([a, 19.85, z], [b, 19.85, z], 0.8, COLORS.snowBlue, 0.3)),
    ]),
    ...[-6.1, 6.1].flatMap((z) => [
      ...block(X, [7.4, 9.7], [z - 1.1, z + 1.1], steel),
      ...lattice(
        [
          [-47, 9.6, z],
          [46, 9.6, z],
        ],
        [
          [-47, 17.7, z],
          [46, 17.7, z],
        ],
        13,
        0.75,
        steel,
      ),
    ]),
    ...[-42, -21, 0, 21, 42].flatMap((at) => [
      ...(piers
        ? between(
            ring(8, room.y[0], 1, 0.5).map(([x, y, z]) => [at + x * 2.9, y, z * 8.6]),
            ring(8, 7.5, 1, 0.5).map(([x, y, z]) => [at + x * 2.6, y, z * 8.2]),
            { sides: stone },
          )
        : []),
      ...block([at - 0.8, at + 0.8], [7.5, 9], [room.z[0], room.z[1]], steel),
      ...block([at - 0.8, at + 0.8], [9, 9.35], [7.6, room.z[1]], COLORS.snowBlue),
    ]),
  ];
}
/** A portal of steel over the road, with a board, seen across z. */
export function gantry(room) {
  const c = 0x3e6576;
  const z = [room.z[0] + 0.5, room.z[1] - 0.6];
  const x = [room.x[0] + 0.35, room.x[1] - 0.35];
  const top = room.y[1] - 1;
  const low = top - 1.6;
  return [
    ...z.flatMap((at) => [
      ...x.flatMap((px) => [
        ...beam([px, 0.3, at], [px, room.y[1] - 0.05, at], 0.34, c),
        ...block([px - 0.35, px + 0.35], [0, 0.35], [at - 0.5, at + 0.5], c),
      ]),
      ...lattice(
        [
          [x[0], 0.8, at],
          [x[0], top, at],
        ],
        [
          [x[1], 0.8, at],
          [x[1], top, at],
        ],
        5,
        0.16,
        c,
      ),
    ]),
    ...x.flatMap((px) => [
      ...beam([px, top, z[0]], [px, top, z[1]], 0.22, c),
      ...beam([px, low, z[0]], [px, low, z[1]], 0.22, c),
      ...lattice(
        [
          [px, low, z[0]],
          [px, low, z[1]],
        ],
        [
          [px, top, z[0]],
          [px, top, z[1]],
        ],
        7,
        0.12,
        c,
      ),
    ]),
    ...lattice(
      [
        [x[0], top, z[0]],
        [x[0], top, z[1]],
      ],
      [
        [x[1], top, z[0]],
        [x[1], top, z[1]],
      ],
      7,
      0.12,
      c,
      { both: false },
    ),
    ...block([x[1] + 0.2, x[1] + 0.3], [low - 0.4, top + 0.1], [-2.6, 3], 0xb98c55),
    ...[-2.2, 0.2, 2.6].flatMap((at) =>
      beam([x[1], top, at], [x[1] + 0.1, top + 0.9, at], 0.12, 0x7a4e40),
    ),
  ];
}
/** A fence of wire: posts as [x, y, z, top], the pairs of them with wire between, and bars that fell off, as two ends each. */
export function wireFence(posts, wired, lying, color = 0x6a5554) {
  const at = (p, part) => [p[0], p[1] + (p[3] - p[1]) * part, p[2]];
  return [
    ...posts.flatMap((p) => beam(at(p, 0), at(p, 1), 0.13, color)),
    ...wired.flatMap(([a, b]) =>
      [0.05, 0.42, 0.78, 0.86, 0.94].flatMap((part, i) =>
        beam(at(a, part), at(b, part), i > 2 ? 0.03 : 0.07, color),
      ),
    ),
    ...lying.flatMap(([a, b]) => beam(a, b, 0.09, color)),
  ];
}
/** A landing that fell on its edge, with the flight of stairs and the posts that still hang from it. */
export const stairsPart = () => [
  ...block([-2.7, 1.5], [1.6, 4.1], [2.2, 2.4], PINK_PALE),
  ...[1.7, 4.05].flatMap((y) => [
    ...beam([-2.6, y, 1.2], [1.4, y, 1.2], 0.12, PINK),
    ...steps(-2.6, 1.4, 0.8).flatMap(([x]) =>
      beam([x, y, 1.2], [x, y, 2.2], 0.1, y > 3 ? PINK_PALE : PINK),
    ),
  ]),
  ...block([1.3, 1.9], [3.4, 4.2], [1.05, 1.35], COLORS.snowBlue),
  ...Array.from({ length: 7 }, (_, i) => i / 6).flatMap((p) =>
    block(
      [0.3 + p * 0.5, 2.1 + p * 0.5],
      [1.1 - p * 3.4, 1.5 - p * 3.4],
      [1.9 - p * 2.9, 2 - p * 2.9],
      mix(PINK, 0x8c4a48, 0.25),
    ),
  ),
  ...[0.25, 2.1].flatMap((x) => beam([x, 1.6, 2], [x + 0.5, -2.4, -1.2], 0.14, PINK)),
  ...block([0.7, 2.6], [-4.3, -2.3], [-1.5, -1.3], PINK),
  ...[-4.2, -3.3, -2.4].flatMap((y) => beam([2.55, y, -1.4], [2.55, y, -3], 0.1, PINK_PALE)),
  ...beam([2.55, -4.2, -3], [2.55, -2.4, -3], 0.12, PINK),
  ...[-1.7, -0.7].flatMap((x) => beam([x, 1.7, 2.1], [x - 0.6, -2.6, 3], 0.15, PINK)),
  ...[0.2, 0.5, 0.8].flatMap((p) =>
    beam(
      [-1.7 - 0.6 * p, 1.7 - 4.3 * p, 2.1 + 0.9 * p],
      [-0.7 - 0.6 * p, 1.7 - 4.3 * p, 2.1 + 0.9 * p],
      0.09,
      PINK_PALE,
    ),
  ),
  ...beam([-2.6, 1.7, 2.1], [-2.65, -0.4, 2.7], 0.13, PINK),
];
/** The way into a cave: timber around a dark passage. It opens to +z at z = 0, on the ground at y = 0. */
export function caveMouth([wide, high]) {
  const w = wide / 2;
  const timber = 0x77746f;
  const deep = -9;
  const dark = 0x1c1d1f;
  const c = [0, high / 2, -4];
  return [
    ...[-1, 1].flatMap((s) => beam([s * w, -1, -0.5], [s * w * 0.94, high, -0.5], 1.1, timber)),
    ...beam([-w - 0.9, high, -0.5], [w + 0.9, high, -0.5], 1.2, timber),
    ...beam([-w - 0.7, high + 0.75, -0.6], [w + 0.5, high + 0.75, -0.6], 1.3, COLORS.snow, 0.4),
    ...[-1, 1].flatMap((s) =>
      side(
        0x303133,
        [
          [s * w, -1, 0],
          [s * w, high, 0],
          [s * w, high, deep],
          [s * w, -1, deep],
        ],
        [s * 2 * w, high / 2, -4],
      ),
    ),
    ...side(
      0x232426,
      [
        [-w, high, 0],
        [w, high, 0],
        [w, high, deep],
        [-w, high, deep],
      ],
      [0, 2 * high, -4],
    ),
    ...side(
      0x3a3a3b,
      [
        [-w, 0, 0],
        [w, 0, 0],
        [w, 0, deep],
        [-w, 0, deep],
      ],
      [0, -high, -4],
    ),
    ...side(
      dark,
      [
        [-w, -1, deep],
        [w, -1, deep],
        [w, high, deep],
        [-w, high, deep],
      ],
      [c[0], c[1], deep - 5],
    ),
  ];
}
