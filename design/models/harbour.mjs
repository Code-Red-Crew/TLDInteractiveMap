import {
  along,
  beam,
  between,
  block,
  chance,
  COLORS,
  door,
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
  steps,
  swung,
  tip,
  tube,
  wall,
} from './kit.mjs';
import { rock } from './rocks.mjs';
import { burntCabin, front, left, rear, right, shell } from './houses.mjs';
import { crossed, hayShed, maintenanceShed, panes, post, ruin, saddle } from './buildings.mjs';
import { semiTrailer } from './roadside.mjs';
import { dock } from './things.mjs';

// The cannery of Bleak Inlet with its piers and halls, and what stands at the water of Coastal Highway, drawn by hand.

const SNOW = COLORS.snowBlue;
const LOG = 0x515c70;
const DECK = 0x7d6a66;

/** Boards side by side on a frame. */
export function plankDeck(room, color = DECK) {
  const alongX = size(room.x) >= size(room.z);
  const long = alongX ? room.x : room.z;
  return steps(...long, 0.6).flatMap(([a, b], i) => {
    const u = [a + 0.02, b - 0.03];
    return block(
      alongX ? u : room.x,
      room.y,
      alongX ? room.z : u,
      mix(color, i % 3 ? 0 : 0xffffff, (i % 4) * 0.025),
    );
  });
}
/** A piece of a walkway: two side beams with boards between them. From the part `loose` of its length on, only a few boards are left, askew. */
export function walkway(room, { loose = 1, color = DECK } = {}) {
  const alongX = size(room.x) >= size(room.z);
  const [long, wide] = alongX ? [room.x, room.z] : [room.z, room.x];
  const put = (u, y, v, c) => (alongX ? block(u, y, v, c) : block(v, y, u, c));
  const [y0, y1] = room.y;
  const deck = [y0 + (y1 - y0) * 0.38, y0 + (y1 - y0) * 0.68];
  const firm = [long[0], long[0] + size(long) * loose];
  const tone = (i) => mix(color, i % 2 ? 0 : 0xffffff, 0.03 + (i % 3) * 0.015);
  const askew = [
    [0.1, -0.03, 0.09],
    [0.3, 0.05, 0.16],
    [0.47, -0.02, 0.1],
    [0.58, 0.05, 0.1],
    [0.76, -0.04, 0.17],
    [0.92, 0.03, 0.11],
  ].filter(([at]) => at > loose);
  return [
    ...[wide[0], wide[1] - 0.18].flatMap((v) =>
      put(long, [y0, y1], [v, v + 0.18], mix(color, 0, 0.12)),
    ),
    ...(loose > 0
      ? steps(...firm, 0.4).flatMap(([a, b], i) =>
          put([a, b], deck, [wide[0] + 0.14, wide[1] - 0.14], tone(i)),
        )
      : []),
    ...askew.flatMap(([at, lean, thick], i) => {
      const u = long[0] + size(long) * at;
      const by = size(long) * lean;
      const end = (v, s) => (alongX ? [u + s * by, mid(deck), v] : [v, mid(deck), u + s * by]);
      return beam(
        end(wide[0] + 0.14, -1),
        end(wide[1] - 0.14, 1),
        size(long) * thick,
        tone(i),
        size(deck),
      );
    }),
  ];
}
/** An arch of timber that carries a walkway, along x. */
export const bridgeArch = (room, color = 0x6a5b59) => {
  const line = [
    [-13.6, -2.6],
    [-10, -1.55],
    [-6.5, -0.7],
    [-3.4, -0.2],
    [3.4, -0.2],
    [6.5, -0.7],
    [10, -1.55],
    [13.6, -2.6],
  ];
  const z = mid(room.z);
  return [
    ...beam([room.x[0], 0.2, z], [room.x[1], 0.2, z], 0.26, color, 0.2),
    ...line
      .slice(1)
      .flatMap(([x, y], i) =>
        beam([line[i][0], line[i][1], z], [x, y, z], 0.34, mix(color, 0, 0.1), 0.38),
      ),
    ...[4.4, 5.6, 6.8, 8, 9.2, 10.4, 11.6].flatMap((x) =>
      [-1, 1].flatMap((s) => {
        const f = Math.max(0, (x - 3.4) / 10.2);
        return beam([s * x, 0.15, z], [s * x, -0.2 - f ** 1.4 * 2.3, z], 0.2, color);
      }),
    ),
  ];
};
/** Posts in a row under a beam. */
export const postRow = (room, { lean = 0 } = {}) => {
  const next = chance(Math.round(lean * 10) + 2);
  const color = 0x686a72;
  const z = mid(room.z);
  return [
    ...block(room.x, [6.7, 7.2], [z - 0.25, z + 0.25], mix(color, 0, 0.15)),
    ...block(
      [room.x[0] + 0.4, room.x[1] - 0.4],
      [5.2, 5.5],
      [z - 0.16, z + 0.16],
      mix(color, 0, 0.1),
    ),
    ...[0.1, 0.3, 0.5, 0.7, 0.9].flatMap((f) => {
      const x = room.x[0] + size(room.x) * f;
      return tube(
        [x + (next() - 0.5) * lean, room.y[0], z + (next() - 0.5) * lean],
        [x, 6.9, z],
        0.27,
        0.24,
        7,
        color,
        { face: 0x8a8680 },
      );
    }),
  ];
};
/** A wide footbridge of metal with a railing of struts. */
export const gangway = (room, color = 0x86706a) => [
  ...block(room.x, [-0.08, 0.05], room.z, color),
  ...steps(...room.x, 0.5).flatMap(([a]) =>
    block([a, a + 0.05], [0.05, 0.08], room.z, mix(color, 0, 0.2)),
  ),
  ...[room.z[0] + 0.05, room.z[1] - 0.05].flatMap((z) => [
    ...beam([room.x[0], 1.28, z], [room.x[1], 1.28, z], 0.08, color),
    ...beam([room.x[0], 0.75, z], [room.x[1], 0.75, z], 0.04, color),
    ...lattice(
      [
        [room.x[0] + 0.1, 0.05, z],
        [room.x[1] - 0.1, 0.05, z],
      ],
      [
        [room.x[0] + 0.1, 1.26, z],
        [room.x[1] - 0.1, 1.26, z],
      ],
      10,
      0.06,
      color,
      { both: false, rungs: false },
    ),
  ]),
];
/** A railing post with its strut. */
export const strutPost = (room, color = 0x7a625d) => {
  const [a, b] = room.z;
  const x = mid(room.x);
  const near = Math.abs(a) < Math.abs(b) ? a + 0.08 : b - 0.08;
  const far = Math.abs(a) < Math.abs(b) ? b : a;
  return [
    ...beam([x, room.y[0], near], [x, room.y[1], near], 0.13, color),
    ...beam([x, room.y[0], far], [x, room.y[1] - 0.25, near], 0.1, color),
  ];
};
/** Posts for a railing with braces between them, along x. */
export const postGroup = (room, { braced = false, color = 0x7a625d } = {}) => {
  const z = mid(room.z);
  const at = [room.x[0] + 0.06, mid(room.x), room.x[1] - 0.06];
  return [
    ...at.flatMap((x) => beam([x, room.y[0], z], [x, room.y[1], z], 0.12, color)),
    ...at
      .slice(1)
      .flatMap((x, i) =>
        braced
          ? beam(
              [at[i], room.y[i ? 1 : 0] + (i ? -0.12 : 0.1), z],
              [x, room.y[i ? 0 : 1] + (i ? 0.1 : -0.12), z],
              0.09,
              color,
            )
          : [...beam([x - 0.1, 0.15, z], [mid([at[i], x]), room.y[1] - 0.1, z], 0.06, color)],
      ),
  ];
};
/** A cross beam that carries a walkway and holds the posts of its railing. */
export const crossSupport = (room, color = 0x6a5b59) => {
  const x = mid(room.x);
  return [
    ...block([x - 0.1, x + 0.1], [room.y[0], 0], room.z, color),
    ...[-1, 1].flatMap((s) => {
      const w = s > 0 ? room.z[1] - 0.5 : room.z[0] + 0.5;
      return [
        ...beam([x, 0, w], [x, room.y[1], w], 0.1, color),
        ...beam([x, 0, w + s * 0.4], [x, room.y[1] * 0.75, w], 0.07, color),
      ];
    }),
  ];
};

/** A stone, a kerb or a trough of the mine. */
export const plantBox = (room, color = 0x7b6750) => {
  const t = 0.12;
  const [x, y, z] = [room.x, room.y, room.z];
  return [
    ...[z[0], z[1] - t].flatMap((w) => block(x, y, [w, w + t], color)),
    ...[x[0], x[1] - t].flatMap((u) =>
      block([u, u + t], y, [z[0] + t, z[1] - t], mix(color, 0, 0.1)),
    ),
    ...block([x[0] + t, x[1] - t], [y[0], y[0] + size(y) * 0.55], [z[0] + t, z[1] - t], 0x5b4a3c, {
      lid: SNOW,
    }),
  ];
};
export const sluice = (room, color = 0x6d6152) => {
  const alongZ = size(room.z) > size(room.x);
  const put = (u, y, v, c) => (alongZ ? block(v, y, u, c) : block(u, y, v, c));
  const [long, wide] = alongZ ? [room.z, room.x] : [room.x, room.z];
  return [
    ...put(long, [room.y[0], room.y[0] + 0.1], wide, color),
    ...[wide[0], wide[1] - 0.09].flatMap((v) =>
      put(long, room.y, [v, v + 0.09], mix(color, 0, 0.1)),
    ),
  ];
};
export const trestle = (room, color = 0x5c5146) => {
  const z = mid(room.z);
  const [a, b] = room.x;
  const top = room.y[1] - 0.08;
  return [
    ...beam([a, top, z], [b, top, z], 0.14, color),
    ...beam([a + 0.05, room.y[0], z], [a + 0.25, top, z], 0.13, color),
    ...beam([b - 0.05, room.y[0], z], [b - 0.25, top, z], 0.13, color),
  ];
};
/** A cart for ore on four wheels. */
export const oreCart = (room, color = 0x44342e) => {
  const [y0, y1] = [room.y[0] + size(room.y) * 0.25, room.y[1]];
  const alongX = size(room.x) >= size(room.z);
  const inner = (r, by) => [r[0] + size(r) * by, r[1] - size(r) * by];
  const low = { x: inner(room.x, 0.16), z: inner(room.z, 0.16) };
  const corner = ({ x, z }, y) => [
    [x[0], y, z[0]],
    [x[1], y, z[0]],
    [x[1], y, z[1]],
    [x[0], y, z[1]],
  ];
  const inside = { x: inner(room.x, 0.05), z: inner(room.z, 0.07) };
  return [
    ...between(corner(low, y0), corner(room, y1), { sides: color, lid: null }),
    ...between(corner(low, y0 + 0.08), corner(inside, y1), {
      sides: mix(color, 0, 0.3),
      lid: null,
      bottom: null,
    }).map(({ color: c, p }) => ({ color: c, p: [...p].reverse() })),
    ...(corner(low, y0 + 0.08).length
      ? block(low.x, [y0, y0 + 0.08], low.z, mix(color, 0, 0.3))
      : []),
    ...[0.27, 0.73].flatMap((f) =>
      [0.12, 0.88].flatMap((g) => {
        const u = (alongX ? room.x : room.z)[0] + size(alongX ? room.x : room.z) * f;
        const v = (alongX ? room.z : room.x)[0] + size(alongX ? room.z : room.x) * g;
        const r = size(room.y) * 0.17;
        const y = room.y[0] + r;
        return alongX
          ? tube([u, y, v - 0.05], [u, y, v + 0.05], r, r, 8, 0x3a3330)
          : tube([v - 0.05, y, u], [v + 0.05, y, u], r, r, 8, 0x3a3330);
      }),
    ),
  ];
};
/** Broken timbers on a heap. */
export const timberHeap = (room, { color = 0x3a3230, count = 6, seed = 1, snow = false } = {}) => {
  const next = chance(seed);
  const [x, y, z] = [room.x, room.y, room.z];
  return [
    ...Array.from({ length: count }, (_, i) => {
      const turn = (i / count) * Math.PI + next() * 0.5;
      const far = 0.3 + next() * 0.18;
      const c = [mid(x) + (next() - 0.5) * size(x) * 0.3, mid(z) + (next() - 0.5) * size(z) * 0.3];
      const d = [Math.cos(turn) * size(x) * far, Math.sin(turn) * size(z) * far];
      const h = [y[0] + size(y) * (0.1 + next() * 0.3), y[0] + size(y) * (0.35 + next() * 0.55)];
      return beam(
        [c[0] - d[0], h[0], c[1] - d[1]],
        [c[0] + d[0], h[1], c[1] + d[1]],
        0.26,
        mix(color, next() < 0.5 ? 0 : 0xffffff, next() * 0.12),
        0.1,
      );
    }).flat(),
    ...(snow
      ? beam(
          [mid(x) - size(x) * 0.28, y[1] - 0.1, mid(z)],
          [mid(x) + size(x) * 0.2, y[1] - 0.04, mid(z)],
          Math.min(0.7, size(z) * 0.4),
          SNOW,
          0.12,
        )
      : []),
  ];
};
/** A tractor with its front at -z, without its wheels. */
export const tractor = ({ wheels = false } = {}) => {
  const c = 0x5a4726;
  const dark = 0x2a2723;
  return [
    ...block([-0.42, 0.42], [1.05, 1.75], [-1.95, -0.3], c, {
      top: { x: [-0.36, 0.36], z: [-1.9, -0.3] },
    }),
    ...onWall(rear(-1.95), [-0.36, 0.36], [0.55, 1.6], 0.1, 0x6f716e),
    ...block([-0.3, 0.3], [0.5, 1.05], [-1.9, 1.2], dark),
    ...block([-1.1, 1.1], [0.1, 0.35], [-1.75, -1.45], dark),
    ...[-1, 1].flatMap((s) => [
      ...block([s * 0.7 - 0.25, s * 0.7 + 0.25], [1.25, 1.4], [0, 1.45], c),
      ...block([s * 0.7 - 0.25, s * 0.7 + 0.25], [0.7, 1.35], [-0.12, 0.02], c),
      ...block([s * 0.55 - 0.1, s * 0.55 + 0.1], [1.35, 1.6], [-1.95, -1.75], 0x8a8468),
    ]),
    ...block([-0.3, 0.3], [1.3, 1.45], [0.5, 1], dark),
    ...beam([0, 1.45, 1], [0, 1.95, 1.3], 0.5, dark, 0.08),
    ...tube([0, 1.95, -0.25], [0, 2.02, -0.32], 0.24, 0.24, 8, dark),
    ...beam([0, 1.6, -0.5], [0, 1.95, -0.28], 0.05, dark),
    ...(wheels
      ? [-1, 1].flatMap((s) => [
          ...tube(
            [s * 0.95 - 0.2, 0.75, 0.75],
            [s * 0.95 + 0.2, 0.75, 0.75],
            0.8,
            0.8,
            10,
            0x2b2b2a,
            { face: c },
          ),
          ...tube(
            [s * 0.8 - 0.12, 0.4, -1.6],
            [s * 0.8 + 0.12, 0.4, -1.6],
            0.42,
            0.42,
            8,
            0x2b2b2a,
            { face: c },
          ),
        ])
      : []),
  ];
};
/** A heap of bricks. */
export const brickHeap = (room, color = 0x7d5242) => {
  const next = chance(6);
  return Array.from({ length: 34 }, (_, i) => {
    const f = i / 34;
    const a = i * 2.4;
    const far = (1 - f) * 0.42;
    const at = [
      mid(room.x) + Math.cos(a) * size(room.x) * far,
      room.y[0] + size(room.y) * (f * 0.8),
      mid(room.z) + Math.sin(a) * size(room.z) * far,
    ];
    return swung(
      block(
        [at[0] - 0.2, at[0] + 0.2],
        [at[1], at[1] + 0.2],
        [at[2] - 0.12, at[2] + 0.12],
        mix(color, next() < 0.5 ? 0 : 0xffffff, next() * 0.15),
      ),
      next() * 3,
      [at[0], at[2]],
    );
  }).flat();
};
/** A cabinet of a control room: tall with gauges, or a desk. */
export const controlCabinet = (room, { color = 0x34504a, desk = false } = {}) => {
  const alongX = size(room.x) >= size(room.z);
  const faces = alongX ? [front(room.z[1])] : [right(room.x[1])];
  const span = alongX ? room.x : room.z;
  const h = size(room.y);
  return [
    ...block(room.x, [room.y[0], room.y[0] + h * 0.07], room.z, 0x23282a),
    ...block(
      room.x,
      [room.y[0] + h * 0.07, room.y[1]],
      room.z,
      color,
      desk
        ? {
            top: alongX
              ? { z: [room.z[0], room.z[1] - size(room.z) * 0.45] }
              : { x: [room.x[0], room.x[1] - size(room.x) * 0.45] },
          }
        : {},
    ),
    ...faces.flatMap((face) =>
      desk
        ? []
        : [0.28, 0.72].flatMap((f) => {
            const u = span[0] + size(span) * f;
            const w = size(span) * 0.17;
            return [
              ...onWall(
                face,
                [u - w, u + w],
                [room.y[0] + h * 0.62, room.y[0] + h * 0.82],
                0.03,
                0x8a9a94,
              ),
              ...onWall(
                face,
                [u - w, u + w],
                [room.y[0] + h * 0.45, room.y[0] + h * 0.55],
                0.03,
                0x23282a,
              ),
              ...onWall(
                face,
                [u - w * 1.2, u + w * 1.2],
                [room.y[0] + h * 0.12, room.y[0] + h * 0.4],
                0.02,
                mix(color, 0, 0.12),
              ),
            ];
          }),
    ),
  ];
};

/** Logs side by side on the ice, bound with a chain. */
export const logRaft = (room, count = 8) => {
  const next = chance(count);
  const each = size(room.x) / count;
  return [
    ...Array.from({ length: count }, (_, i) => {
      const x = room.x[0] + each * (i + 0.5);
      return [
        ...tube(
          [x, mid(room.y), room.z[0] + next() * 1.2],
          [x, mid(room.y), room.z[1] - next() * 1.6],
          each * 0.5,
          each * 0.47,
          7,
          mix(LOG, i % 2 ? 0 : 0xffffff, 0.06),
          { face: 0x6f625f },
        ),
        ...(i % 3 === 1
          ? beam(
              [x, mid(room.y) + each * 0.47, room.z[0] + 3 + next() * 3],
              [x, mid(room.y) + each * 0.47, room.z[1] - 4 - next() * 4],
              each * 0.5,
              SNOW,
              0.12,
            )
          : []),
      ];
    }).flat(),
    ...[room.z[0] + 1.4, room.z[1] - 1.8].flatMap((z) =>
      beam(
        [room.x[0], mid(room.y) + each * 0.25, z],
        [room.x[1], mid(room.y) + each * 0.25, z],
        0.1,
        0x7a5540,
      ),
    ),
  ];
};
/** Six logs that lean together in the sea, held by two bands. */
export const mooringPost = (room) => {
  const at = (i, r, y) => [
    Math.cos((i / 6) * 2 * Math.PI + 0.2) * r,
    y,
    Math.sin((i / 6) * 2 * Math.PI + 0.2) * r,
  ];
  return [
    ...Array.from({ length: 6 }, (_, i) =>
      tube(
        at(i, 2.75, room.y[0]),
        at(i, 0.95, 10 + (i % 3) * 0.5),
        0.68,
        0.58,
        7,
        mix(LOG, i % 2 ? 0 : 0xffffff, 0.06),
        { face: i % 2 ? SNOW : 0x6f625f },
      ),
    ).flat(),
    ...[
      [1.5, 2.55, 1.2],
      [6.9, 1.72, 1],
    ].flatMap(([y, r, h]) =>
      Array.from({ length: 6 }, (_, i) =>
        beam(at(i, r + 0.1, y), at(i + 1, r + 0.1, y), 0.12, 0x4a2e2f, h),
      ).flat(),
    ),
  ];
};
/** A bridge of heavy timber, with trusses under its deck; its railing is another thing. */
export const timberBridge = (room) => {
  const wood = 0x646872;
  const X = room.x;
  const next = chance(2);
  return fitted(
    [
      ...[-5.4, -3.6, -1.8, 0, 1.8, 3.6, 5.4].flatMap((z, i) =>
        steps(...X, 12).flatMap(([a, b]) =>
          block(
            [a + next() * 0.3, b - next() * 0.4],
            [3.6, 4.4],
            [z - 0.85, z + 0.85],
            mix(wood, i % 2 ? 0 : 0xffffff, 0.06),
          ),
        ),
      ),
      ...[-6.6, 6.6].flatMap((z) => [
        ...block([X[0], X[1]], [2.6, 5.2], [z - 0.5, z + 0.5], wood),
        ...block([X[0] + 1, X[1] - 1], [-5.6, -4.8], [z - 0.45, z + 0.45], wood),
        ...[-22, -18, -8, 0, 9.5, 18, 22].flatMap((x) =>
          beam([x, -5.2, z * 1.05], [x, 2.6, z], 0.8, wood),
        ),
        ...[
          [-18, -8],
          [0, -8],
          [0, 9.5],
          [18, 9.5],
        ].flatMap(([a, b]) => beam([a, 2.4, z], [b, -4.9, z], 0.55, mix(wood, 0, 0.1))),
        ...[-1, 1].flatMap((s) => beam([s * 19, -5.2, z], [s * 24.6, -9.2, z], 0.7, wood)),
        ...[
          [-20, -4],
          [2, 18],
        ].flatMap(([a, b]) => beam([a, 5.35, z], [b, 5.35, z], 0.9, SNOW, 0.35)),
      ]),
      ...[-18, -8, 0, 9.5, 18].flatMap((x) => [
        ...beam([x, -5.2, -8.2], [x, -5.2, 8.2], 0.9, wood),
        ...beam([x, 1.6, -7.4], [x, 1.6, 7.4], 0.9, wood),
        ...[-1, 1].flatMap((s) => beam([x, -1.6, s * 6.4], [x, 1.2, s * 3.2], 0.5, wood)),
      ]),
      ...[
        [-14, 2],
        [-3, -3],
        [10, 3],
        [16, -2],
      ].flatMap(([x, z]) =>
        block([x - 2.4, x + 2.4], [4.4, 4.55], [z - 1.1, z + 1.1], SNOW, {
          top: { x: [x - 1.6, x + 1.6], z: [z - 0.6, z + 0.6] },
        }),
      ),
    ],
    room,
  );
};
export const timberRailing = (room) => {
  const wood = 0x6d717a;
  return [room.z[0] + 0.15, room.z[1] - 0.15].flatMap((z) => [
    ...beam([room.x[0], room.y[1] - 0.35, z], [room.x[1], room.y[1] - 0.35, z], 0.35, wood, 0.25),
    ...Array.from(
      { length: 21 },
      (_, i) => room.x[0] + 0.5 + (i * (size(room.x) - 1)) / 20,
    ).flatMap((x, i) =>
      beam(
        [x, i % 5 === 1 ? room.y[0] : room.y[0] + 1.8, z],
        [x, room.y[1] - 0.4, z],
        i % 5 === 1 ? 0.5 : 0.22,
        wood,
      ),
    ),
    ...beam([-12, room.y[1] - 0.12, z], [-3, room.y[1] - 0.12, z], 0.4, SNOW, 0.16),
    ...beam([6, room.y[1] - 0.12, z], [20, room.y[1] - 0.12, z], 0.4, SNOW, 0.16),
  ]);
};
/** A bridge of logs like the smaller one, on a row of posts in its middle. */
export const longLogBridge = () => {
  const log = (a, b, r, i = 0) =>
    tube(a, b, r, r * 0.95, 7, mix(LOG, i % 2 ? 0 : 0xffffff, 0.06), { face: 0x6f625f });
  return [
    ...Array.from({ length: 27 }, (_, i) =>
      log(
        [-15.6 + i * 1.2, -0.3, -7.6 + (i % 3) * 0.2],
        [-15.6 + i * 1.2, -0.3, 7.2 - (i % 2) * 0.3],
        0.56,
        i,
      ),
    ).flat(),
    ...[-7.3, 6.9].flatMap((z, i) => [
      ...log([-16.6, 0.85, z], [-5.8, 0.85, z], 0.6, i),
      ...log([-5.6, 0.85, z], [5.6, 0.85, z], 0.6, i + 1),
      ...log([5.8, 0.85, z], [16, 0.85, z], 0.6, i),
      ...beam([-15, 1.45, z], [-1, 1.45, z], 0.8, SNOW, 0.25),
      ...beam([2, 1.45, z], [13, 1.45, z], 0.8, SNOW, 0.25),
    ]),
    ...[-6, 0, 5.8].flatMap((z, i) => log([-16.4, -1.5, z], [16, -1.5, z], 0.62, i)),
    ...[-9.6, -4.8, 0, 4.8, 9.6].flatMap((x, i) => log([x, -2.4, -7.6], [x, -2.4, 7.2], 0.5, i)),
    ...[-5.4, 0, 5.4].flatMap((z) => [
      ...log([0, -14.8, z], [0, -2.2, z], 0.7),
      ...[-1, 1].flatMap((s) => [
        ...log([s * 0.4, -6.6, z], [s * 5.4, -2.3, z], 0.5),
        ...log([s * 16.4, -6.8, z], [s * 10, -2.3, z], 0.55),
      ]),
    ]),
    ...[-0.75, 0.75].flatMap((x) => log([x, -6.6, -6.8], [x, -6.6, 6.6], 0.5)),
  ];
};
export const petrolPump = () => [
  ...block([-0.38, 0.38], [0, 1.02], [-0.19, 0.19], 0x4f4a63, {
    top: { x: [-0.44, 0.44], z: [-0.24, 0.24] },
  }),
  ...block([-0.46, 0.46], [1.02, 1.78], [-0.27, 0.27], 0x6f7071, {
    top: { x: [-0.41, 0.41], z: [-0.23, 0.23] },
  }),
  ...[front(0.25), rear(-0.25)].flatMap((f) =>
    onWall(f, [-0.34, 0.34], [1.1, 1.68], 0.04, 0x8d9291),
  ),
  ...beam([0.5, 1.45, 0], [0.62, 1.15, 0], 0.07, COLORS.dark),
  ...beam([0.62, 1.15, 0], [0.62, 0.15, 0], 0.05, COLORS.dark),
  ...beam([0.62, 0.15, 0], [0.45, 0.1, 0], 0.05, COLORS.dark),
];
export const chargingPost = (room) => [
  ...block(room.x, [0, 0.25], room.z, 0x5b534c),
  ...block([-0.55, 0.4], [0.25, 1.75], [room.z[0] + 0.06, room.z[1] - 0.06], 0x6d625a),
  ...onWall(front(room.z[1] - 0.06), [-0.42, 0.26], [0.5, 1.6], 0.04, 0x5a3f3e),
  ...block([-0.58, 0.43], [1.75, 1.82], room.z, 0x7a7066),
];
export const kennel = () => {
  const c = 0x5f554b;
  return [
    ...[-0.45, 0.45].flatMap((x) =>
      [-0.5, 0.5].flatMap((z) =>
        block([x - 0.1, x + 0.1], [-0.2, 0.1], [z - 0.15, z + 0.15], mix(c, 0, 0.15)),
      ),
    ),
    ...crossed(shell([-0.7, 0.7], [-0.6, 0.6], [0.1, 1.15, 1.5], c)),
    ...onWall(rear(-0.7), [-0.3, 0.3], [0.12, 0.9], 0.03, 0x2f2a26),
    ...crossed(
      saddle([-0.88, 0.88], [-0.6, 0.6], [1.15, 1.5], { color: 0x4d443b, over: 0.28, deep: 0.2 }),
    ),
  ];
};
/** A red ball that floats, with a band and an eye. */
export const buoy = (room, { snow = false } = {}) => {
  const c = 0x9a3230;
  const [x, z] = [mid(room.x), mid(room.z)];
  const [y0, h] = [room.y[0], size(room.y) * 0.9];
  const r = Math.min(size(room.x), size(room.z)) / 2;
  const at = [
    [0, 0.35],
    [0.14, 0.72],
    [0.36, 0.97],
    [0.5, 1],
    [0.64, 0.97],
    [0.86, 0.72],
    [1, 0.35],
  ].map(([f, k]) => ring(8, y0 + h * f, r * k, 0.5, [x, z]));
  return [
    ...at.slice(1).flatMap((p, i) =>
      between(at[i], p, {
        sides: snow && i > 3 ? SNOW : i === 2 || i === 3 ? mix(c, 0, 0.2) : c,
        lid: i === 5 ? (snow ? SNOW : c) : null,
        bottom: i ? null : c,
      }),
    ),
    ...block([x - 0.05, x + 0.05], [y0 + h, room.y[1]], [z - 0.13, z + 0.13], mix(c, 0, 0.1)),
  ];
};

/** A hall of the cannery on a floor of boards over the water. */
const hallColors = { red: 0x7f5254, brown: 0x766a5e, trim: 0x8f5457, roof: 0x59595a };
const stilts = ([x0, x1], [z0, z1], [y0, y1], every = 5) =>
  steps(x0, x1, every).flatMap(([a]) =>
    steps(z0, z1, every).flatMap(([b]) =>
      tube([a + 0.4, y0, b + 0.4], [a + 0.4, y1, b + 0.4], 0.28, 0.26, 6, 0x6a686c),
    ),
  );
const patchesOn = (x, z, [eaves, ridge], zm, list) =>
  saddle(x, z, [eaves, ridge], { color: hallColors.roof, zm, over: 0.6, deep: 0.3, snow: list });
const PATCH = [
  [0, 0, 0.45, 0, 0.9],
  [0, 0.55, 0.8, 0.1, 0.6],
  [0, 0.85, 1, 0.3, 1],
  [1, 0, 0.3, 0.2, 1],
  [1, 0.32, 0.7, 0, 0.45],
  [1, 0.72, 1, 0, 0.95],
];
export function canneryShed() {
  return [
    ...moved(
      maintenanceShed({
        skin: hallColors.brown,
        trim: hallColors.trim,
        sheets: [0x5a595a, 0x626163, 0x525153],
        high: 0.78,
      }),
      [-1.2, 7.2, 0],
    ),
    ...block([-16.8, 22.5], [6.6, 7.2], [-22, 17], DECK),
    ...[right(17.4)].flatMap((face) =>
      [-12.8, -8.7, -4.6, 4.6, 8.7, 12.8].flatMap((u) =>
        pane(face, u, 12.2, [3.3, 1.9], { frame: hallColors.trim }),
      ),
    ),
    ...stilts([-16, 22], [-21.5, -17], [0, 6.6]),
    ...stilts([18, 22], [-16, 16], [0, 6.6]),
    ...stilts([-16.5, -15], [-10, 6], [0, 6.6]),
  ];
}
export function canneryMill() {
  const { red, trim } = hallColors;
  const z = [-15, 14.6];
  const glass = { frame: trim };
  return [
    ...block([-21, 24], [6.6, 7.7], [-16.5, 16.5], DECK),
    ...stilts([-21, -2], [-16, -8], [0, 6.6], 4.2),
    ...stilts([-21, -14], [8, 16], [0, 6.6], 4.2),
    ...stilts([10, 23], [-16, -10], [0, 6.6], 4.2),
    ...crossed(shell(z, [-10.7, 10.6], [7.2, 18.6, 25], red, red)),
    ...crossed(patchesOn([-15.6, 15.2], [-10.7, 10.6], [18.8, 25], -1, PATCH)),
    // The lean-to at +x and the lower one at -x.
    ...block([10.6, 20.2], [7.2, 14.6], z, red),
    ...crossed(plate([-15.4, 15], [10.6, 17.2], [21, 14.8], 0.3, hallColors.roof)),
    ...crossed(plate([-13, 2], [10.8, 17.5], [19.6, 15.4], 0.35, SNOW)),
    ...crossed(plate([4, 14], [12.5, 17.1], [20.8, 15.2], 0.35, SNOW)),
    ...block([-15.4, -10.7], [7.2, 18.6], z, red),
    ...crossed(plate([-15.4, 15], [-10.7, 21.4], [-16, 18.4], 0.3, hallColors.roof)),
    ...crossed(plate([-14, 9], [-10.9, 21.6], [-15.8, 18.8], 0.35, SNOW)),
    ...block([-19.2, -15.4], [7.2, 13], [-10, 7.5], red),
    ...crossed(plate([-10.5, 8], [-15.4, 14.4], [-19.8, 12.8], 0.3, hallColors.roof)),
    ...crossed(plate([-10, 7.5], [-15.5, 14.7], [-19.8, 13.1], 0.35, SNOW)),
    ...[front(z[1]), rear(z[0])].flatMap((face) => {
      const s = face.way;
      return [
        ...panes(
          face,
          [
            [-6.6 * s, 16, 3.3, 2],
            [-0.6 * s, 16, 2.8, 2],
            [5.2 * s, 16, 3.3, 2],
            [-1.4 * s, 22, 1.4, 1.6],
          ],
          glass,
        ),
        ...onWall(
          face,
          [Math.min(2 * s, 7.5 * s), Math.max(2 * s, 7.5 * s)],
          [7.2, 11.8],
          0.12,
          0x2b2526,
        ),
        ...onWall(
          face,
          [Math.min(16.4 * s, 18.6 * s), Math.max(16.4 * s, 18.6 * s)],
          [7.2, 9.6],
          0.12,
          0x4d3a3a,
        ),
        ...panes(face, [[15.6 * s, 13.2, 6, 0.9]], glass),
      ];
    }),
    ...panes(
      right(20.2),
      [
        [-10, 10.2, 3.6, 2.6],
        [-2, 10.2, 3.6, 2.6],
        [5, 10.2, 3.6, 2.6],
        [11, 10, 2.6, 2],
      ],
      glass,
    ),
    ...panes(
      left(-15.4),
      [
        [-8, 16, 1.6, 1.2],
        [0, 16, 1.6, 1.2],
        [5, 16, 1.6, 1.2],
      ],
      glass,
    ),
    ...panes(
      left(-19.2),
      [
        [-6, 9.8, 4, 1.2],
        [3, 9.8, 4, 1.2],
      ],
      glass,
    ),
  ];
}
export function canneryTwins() {
  const { red, brown, trim } = hallColors;
  const glass = { frame: trim };
  return [
    ...block([-25, 30], [9.6, 10.2], [-15, 15], DECK),
    ...stilts([5, 28], [-14, 14], [0, 9.6], 4.6),
    ...crossed(shell([-13, 11.5], [-19.6, -3.6], [10.2, 24.4, 28.4], red, red)),
    ...crossed(patchesOn([-13.6, 12.1], [-19.6, -3.6], [24.4, 28.6], -11.6, PATCH)),
    ...block([-24.2, -19.6], [10.2, 16.4], [-11, 11], red),
    ...crossed(plate([-11.4, 11.4], [-19.6, 18.2], [-24.8, 16.4], 0.3, hallColors.roof)),
    ...crossed(plate([-11, 11], [-19.7, 18.5], [-24.7, 16.8], 0.35, SNOW)),
    ...block([-3.6, 4.4], [16.2, 21.2], [-9.4, -5.6], red, { lid: SNOW }),
    ...panes(
      front(-5.6),
      [
        [-1.2, 18.6, 1.6, 0.9],
        [1.8, 18.6, 1.6, 0.9],
      ],
      glass,
    ),
    ...crossed(shell([-14.6, 15.4], [4.4, 24.8], [10.2, 24.2, 28.4], brown, brown)),
    ...crossed(
      saddle([-15.2, 16], [4.4, 24.8], [24.2, 28.6], {
        color: hallColors.roof,
        over: 0.6,
        deep: 0.3,
        snow: [
          [0, 0, 0.35, 0, 0.8],
          [0, 0.6, 0.9, 0.2, 1],
          [1, 0.05, 0.25, 0.4, 1],
          [1, 0.5, 0.75, 0, 0.6],
        ],
      }),
    ),
    // Holes in the roof of the ruined hall, with rafters in them.
    ...[
      [7, -9, 1],
      [21, 1, -1],
      [9, 8, 1],
      [20, 11, -1],
    ].flatMap(([x, z, s]) => {
      const y = (u) => 28.75 - Math.abs(u - 14.6) * 0.41 + 0.3;
      const q = (u, w) => [u, y(u), w];
      return [
        ...between(
          [q(x - 1.8, z - 2), q(x + 1.8, z - 2), q(x + 1.8, z + 2), q(x - 1.8, z + 2)],
          [q(x - 1.8, z - 2), q(x + 1.8, z - 2), q(x + 1.8, z + 2), q(x - 1.8, z + 2)].map(
            ([a, b, c]) => [a, b + 0.08, c],
          ),
          { sides: COLORS.black },
        ),
        ...beam(
          [x - 1.8, y(x - 1.8) + 0.16, z + s],
          [x + 1.8, y(x + 1.8) + 0.16, z + s],
          0.25,
          0x77685c,
        ),
      ];
    }),
    ...[front, rear].flatMap((side, i) => {
      const face = side(i ? -14.6 : 15.4);
      const other = side(i ? -13 : 11.5);
      return [
        ...panes(
          face,
          [
            [10, 19, 1.6, 2.4],
            [19.6, 19, 1.6, 2.4],
          ],
          glass,
        ),
        ...onWall(face, [11.5, 18.5], [10.2, 15], 0.12, 0x2b2526),
        ...onWall(face, [13.6, 16.6], [16.5, 21.5], 0.12, i ? 0x54707f : brown),
        ...panes(
          other,
          [
            [-17.5, 19.2, 2, 2.4],
            [-7, 19.2, 2, 2.4],
          ],
          glass,
        ),
      ];
    }),
    ...panes(
      right(24.8),
      [
        [-9, 13, 3.4, 2.6],
        [-2.5, 13, 2.8, 2],
        [7.6, 13, 4, 3],
        [-9, 22, 2, 1],
        [-3, 22, 2, 1],
        [4, 22, 2, 1],
        [9, 22, 2, 1],
      ],
      glass,
    ),
    ...panes(
      left(-24.2),
      [
        [-6, 13, 3.4, 2],
        [0, 13, 3, 2],
        [6, 13, 3.4, 2],
      ],
      glass,
    ),
    ...panes(
      left(-19.6),
      [
        [-6.5, 20.4, 4, 2.2],
        [0, 20.4, 3.4, 2.2],
        [6.5, 20.4, 3, 2.2],
      ],
      glass,
    ),
    ...[
      [16, 4, -9, 21, 0, -3],
      [10, 9, 3, 17, 2.5, 8],
      [13, 9, -2, 8, 1, -9],
    ].flatMap(([a, b, c, d, e, f]) => beam([a, b, c], [d, e, f], 0.45, 0x6a5f58)),
  ];
}
/** The tall hall with two tanks beside it. */
export function canneryTanks() {
  const { brown, trim } = hallColors;
  const glass = { frame: trim };
  const x = [-5.4, 14.8];
  const z = [-13.2, 9.2];
  const drum = (cx, cz) => [
    ...tube([cx, 6.8, cz], [cx, 15.8, cz], 5, 5, 10, 0x46393a),
    ...tube([cx, 15.8, cz], [cx, 16, cz], 5.1, 5.1, 10, 0x584a4a, { face: SNOW }),
    ...[9.5, 12.6].flatMap((y) =>
      tube([cx, y, cz], [cx, y + 0.18, cz], 5.06, 5.06, 10, 0x38292a, { ends: false }),
    ),
  ];
  return [
    ...crossed(shell(z, x, [6.8, 19.4, 24.2], brown, brown)),
    ...block([x[0] - 0.5, x[1] + 0.5], [6.3, 6.9], [z[0] - 0.5, z[1] + 0.5], DECK),
    ...crossed(patchesOn([-13.8, 9.8], x, [19.4, 24.4], mid(x), PATCH)),
    ...drum(-13.4, -1.2),
    ...drum(-13.4, 9.6),
    ...tube([-13, 16.4, -2], [-13, 16.4, 10.5], 0.55, 0.55, 8, 0x4f3f3e),
    ...tube([-9, 14, 4.2], [-5.2, 13.2, 4.2], 0.5, 0.5, 8, 0x4f3f3e),
    ...stilts([-4.6, 0], [-13, 9], [0, 6.4], 4.4),
    ...stilts([13.5, 14.8], [-13, 9], [0, 6.4], 4.4),
    ...[...z].flatMap((w) => {
      const face = w > 0 ? front(w) : rear(w);
      return [
        ...panes(
          face,
          [
            [-1.8, 17.4, 2.2, 3],
            [10, 17.4, 2.4, 1.4],
            [3.8, 14.2, 2, 1.4],
          ],
          glass,
        ),
        ...onWall(face, [2.4, 6.4], [7, 12], 0.14, trim),
        ...onWall(face, [2.7, 6.1], [7, 11.7], 0.2, 0x5d4a45),
        ...onWall(face, [8.4, 12.4], [7, 11.4], 0.14, 0x3a3130),
        ...onWall(face, x, [13.4, 13.7], 0.12, trim),
      ];
    }),
    ...panes(
      right(x[1]),
      [
        [-9, 17.6, 2, 1],
        [-2, 17.6, 2, 1],
        [5, 17.6, 2, 1],
        [-6, 10.4, 3, 2.2],
        [3.6, 10.4, 3, 2.2],
      ],
      glass,
    ),
    ...panes(
      left(x[0]),
      [
        [-9, 17.6, 2, 1],
        [0, 17.6, 2, 1],
        [6, 17.6, 2, 1],
        [-9, 10.4, 3, 2.2],
      ],
      glass,
    ),
    ...[
      [17, 8, 2.6],
      [20.5, 8, 0.2],
      [18, 12, 0.6],
      [22, 11.6, 1.8],
    ].flatMap(([a, b, t], i) =>
      moved(
        swung(
          [
            ...tube(
              [0, 7.9, -1.8],
              [0, 7.9, 1.8],
              1.2,
              1.2,
              8,
              mix(0x74736a, i % 2 ? 0 : 0xffffff, 0.07),
              { face: 0x5b5a53 },
            ),
            ...block([-0.8, 0.8], [8.95, 9.2], [-1.4, 1.2], SNOW),
          ],
          t,
        ),
        [a, 0, b],
      ),
    ),
    ...block([-9.4, -5.8], [5, 8.9], [0.6, 5.2], 0x7a6a62),
    ...block([-3.6, -0.6], [4.6, 7], [9.4, 11.2], 0x6a6d62),
  ];
}
/** The hall of which only pieces of the walls are left, and the frame of posts in it. */
export function hallRuin(room) {
  const { brown, trim } = hallColors;
  const top = [
    [0, 1],
    [0.1, 0.62],
    [0.28, 0.58],
    [0.29, 0.75],
    [0.4, 0.78],
    [0.5, 0.95],
    [0.62, 0.92],
    [0.66, 0.6],
    [0.8, 0.56],
    [1, 0.98],
  ];
  const wallAt = (z) => {
    const [a, b] = [-10.8, 10.2];
    const at = (f, h) => [a + (b - a) * f, h * 12.4];
    return top.slice(1).flatMap(([f, h], i) => {
      const [g, k] = top[i];
      return wall(
        'z',
        [z - 0.14, z + 0.14],
        [[at(g, 0)[0], 0], [at(f, 0)[0], 0], at(f, h), at(g, k)],
        mix(brown, i % 2 ? 0 : 0xffffff, 0.04),
      );
    });
  };
  return [
    ...[room.z[0] + 0.3, room.z[1] - 0.3].flatMap((z) => [
      ...wallAt(z),
      ...[z > 0 ? front(z + 0.14) : rear(z - 0.14)].flatMap((face) => [
        ...onWall(face, [2.6, 8], [1.8, 4], 0.1, trim),
        ...onWall(face, [2.9, 7.7], [2, 3.8], 0.14, 0x4b565c),
        ...onWall(face, [-8.6, -3.8], [1.8, 4], 0.1, trim),
        ...onWall(face, [-8.3, -4.1], [2, 3.8], 0.14, 0x4b565c),
      ]),
    ]),
    ...[10.1, -10.7].flatMap((x, i) =>
      [
        [-15, -11, 9],
        [-11, -9, 5],
        [5, 9, 6.8],
        [9, 15, 8.8],
      ].flatMap(([a, b, h]) =>
        block([x - 0.14, x + 0.14], [0, i ? h * 0.8 : h], [a, b], mix(brown, 0, 0.05)),
      ),
    ),
    ...[
      [-9, -12],
      [-7, 9],
      [6, -11.5],
      [8, 7],
    ].flatMap(([x, z], i) =>
      block(
        [x - 2.4, x + 2.4],
        [5, 5.3],
        [z - 2.6, z + 2.6],
        mix(DECK, i % 2 ? 0 : 0xffffff, 0.06),
      ),
    ),
    ...block([10.1, 13.6], [5.2, 5.8], [-4, 5.6], trim),
  ];
}
export const hallFrame = () => {
  const steel = 0x6d6358;
  const posts = [
    [-10.8, -14.4, 12],
    [-3.6, -14.4, 16.6],
    [0.4, -14.4, 15.2],
    [9.6, -14.4, 11.6],
    [-10.8, -10.6, 9],
    [9.8, -10.6, 10],
    [-10.8, -2.4, 11],
    [9.8, -2.4, 11],
    [-10.6, 5.6, 9.4],
    [9.8, 5.6, 9.4],
    [-5.4, 9.4, 5],
    [9.8, 9.4, 10],
    [-3.4, 14.4, 11.6],
    [9.8, 14.4, 11.6],
  ];
  return [
    ...posts.flatMap(([x, z, h]) => [
      ...block([x - 0.45, x + 0.45], [-0.4, 2.2], [z - 0.45, z + 0.45], mix(steel, 0xffffff, 0.12)),
      ...block([x - 0.25, x + 0.25], [2.2, h], [z - 0.25, z + 0.25], steel),
    ]),
    ...[
      [-10.8, -14.4, 9.6, -14.4],
      [-10.8, -10.6, -3, -10.6],
      [0.4, -10.6, 9.8, -10.6],
      [3.4, -14, 3.4, 14.4],
      [9.8, -14.4, 9.8, 14.4],
      [-10.8, -14.4, -10.8, -2.4],
      [3.4, 5.6, 9.8, 5.6],
      [2, 9.4, 9.8, 9.4],
    ].flatMap(([a, b, c, d]) => beam([a, 5.1, b], [c, 5.1, d], 0.35, steel)),
    ...beam([-10.8, 12, -14.4], [-2, 17, -14.4], 0.35, steel),
    ...beam([-10.8, 11.6, -14.4], [1.8, 11.6, -14.4], 0.3, steel),
  ];
};
/** A covered way for pipes on girders, bent twice, along x, with the machines at its end. */
export const pipeWay = () => {
  const iron = 0x4d3b3b;
  const line = [
    [-28, 5.2, 4.6],
    [-21, 6.4, 1.6],
    [-12, 9, -1.4],
    [4, 9.2, -6.6],
    [22, 9, -0.2],
    [34.6, 9, -3.4],
  ];
  const tower = (x, z, top) => {
    const l = [
      [-0.9, -0.9],
      [0.9, -0.9],
      [0.9, 0.9],
      [-0.9, 0.9],
    ];
    return l.flatMap(([a, b], i) => {
      const [c, d] = l[(i + 1) % 4];
      return [
        ...beam([x + a, -1, z + b], [x + a, top, z + b], 0.22, iron),
        ...lattice(
          [
            [x + a, -1, z + b],
            [x + a, top, z + b],
          ],
          [
            [x + c, -1, z + d],
            [x + c, top, z + d],
          ],
          5,
          0.13,
          iron,
          { both: false },
        ),
      ];
    });
  };
  return [
    ...line.slice(1).flatMap((p, i) => [
      ...beam(line[i], p, 1.9, iron, 0.9),
      ...beam(
        line[i].map((v, k) => v + (k === 1 ? 0.6 : 0)),
        p.map((v, k) => v + (k === 1 ? 0.6 : 0)),
        2.1,
        0x5c4a49,
        0.16,
      ),
    ]),
    ...[
      [-13, -1, 8.4],
      [-20, 1.2, 5.8],
      [4.6, -6.3, 8.6],
      [14, -3, 8.4],
    ].flatMap(([x, z, h]) => tower(x, z, h)),
    ...[
      [-24.6, 4.6],
      [-26.6, 7],
    ].flatMap(([x, z]) => [
      ...tube([x, 0, z], [x, 4.8, z], 1.5, 1.5, 9, iron),
      ...tube([x, 4.8, z], [x, 6, z], 1.5, 0.6, 9, 0x5c4a49),
      ...tube([x, 5.8, z], [x + 1.6, 6.8, z - 1], 0.4, 0.4, 7, iron),
    ]),
    ...[
      [-25.6, 5.4],
      [-23, 3],
      [-27.8, 8],
      [-22, 5.6],
    ].flatMap(([x, z]) => beam([x, -3.6, z], [x, 0.2, z], 0.4, iron)),
    ...lattice(
      [
        [-33.4, 1.9, 9.3],
        [-27, 1.9, 7.2],
      ],
      [
        [-33.2, 1.9, 8.3],
        [-26.8, 1.9, 6.2],
      ],
      6,
      0.14,
      iron,
      { both: false },
    ),
  ];
};
/** The portal over the road into the cannery, across z. */
export const canneryGate = () => {
  const c = 0x6a4034;
  const snow = [];
  return [
    ...[-8.2, 8.2].flatMap((z) => [
      ...block([-1.8, 1.8], [0, 0.8], [z - 0.55, z + 0.55], mix(c, 0, 0.15)),
      ...[-1.4, 1.4].flatMap((x) =>
        block([x - 0.22, x + 0.22], [0.8, 10.1], [z - 0.35, z + 0.35], c),
      ),
      ...lattice(
        [
          [-1.4, 1, z],
          [-1.4, 8.8, z],
        ],
        [
          [1.4, 1, z],
          [1.4, 8.8, z],
        ],
        3,
        0.18,
        c,
      ),
      ...[-1.4, 1.4].flatMap((x) => beam([x, 7.4, z], [x, 9, z * 0.78], 0.2, c)),
    ]),
    ...[-1.4, 1.4].flatMap((x) => [
      ...block([x - 0.2, x + 0.2], [8.8, 9.6], [-8.4, 8.4], c),
      ...block([x - 0.1, x + 0.1], [9.95, 10.1], [-8.4, 8.4], c),
      ...Array.from({ length: 13 }, (_, i) => -7.8 + i * 1.3).flatMap((z) =>
        block([x - 0.06, x + 0.06], [9.6, 10], [z - 0.06, z + 0.06], c),
      ),
    ]),
    ...lattice(
      [
        [-1.4, 9, -8],
        [-1.4, 9, 8],
      ],
      [
        [1.4, 9, -8],
        [1.4, 9, 8],
      ],
      6,
      0.14,
      c,
    ),
    ...[
      [-6.6, 10, -6.6, 12.1],
      [-6.6, 12.1, -3.4, 14.4],
      [-3.4, 14.4, 3.4, 14.4],
      [3.4, 14.4, 6.6, 12.1],
      [6.6, 12.1, 6.6, 10],
      [-6.6, 11.6, 6.6, 11.6],
    ].flatMap(([a, b, d, e]) => beam([1.4, b, a], [1.4, e, d], 0.24, c)),
    ...[-5, -3.4, -1.1, 1.1, 3.4, 5].flatMap((z) =>
      beam([1.4, 10, z], [1.4, Math.abs(z) > 3.4 ? 13.1 : 14.3, z], 0.12, c),
    ),
    ...snow,
  ];
};
/** The lighthouse of which the upper half has fallen. */
export function brokenLighthouse() {
  const white = 0x85858a;
  const red = 0x92452e;
  const c = [0.5, 0.6];
  const next = chance(11);
  const wide = (y) => 3.55 - (y / 13) * 0.45;
  const at = (i, y, k = 1) => ring(8, y, wide(y) * k, 0.5, c)[(i + 8) % 8];
  const high = [9.4, 9, 9.8, 10.8, 13.4, 13.9, 11.6, 10.4];
  return [
    ...Array.from({ length: 8 }, (_, i) =>
      [
        [0, 4.3, white],
        [4.3, 5.6, red],
        [5.6, 8.4, white],
      ]
        .flatMap(([a, b, color]) =>
          between(
            [at(i, a), at(i + 1, a), at(i + 1, a, 0.9), at(i, a, 0.9)],
            [at(i, b), at(i + 1, b), at(i + 1, b, 0.9), at(i, b, 0.9)],
            { sides: color },
          ),
        )
        .concat(
          [0, 1, 2].flatMap((n) => {
            const [p, q] = [
              along(at(i, 8.4), at(i + 1, 8.4), n / 3),
              along(at(i, 8.4), at(i + 1, 8.4), (n + 1) / 3),
            ];
            const h =
              high[i] + (high[(i + 1) % 8] - high[i]) * ((n + 0.5) / 3) + (next() - 0.5) * 0.8;
            const inn = (v) => [c[0] + (v[0] - c[0]) * 0.9, v[1], c[1] + (v[2] - c[1]) * 0.9];
            const up = (v) => [
              c[0] + (v[0] - c[0]) * (wide(h) / wide(8.4)),
              h,
              c[1] + (v[2] - c[1]) * (wide(h) / wide(8.4)),
            ];
            return between([p, q, inn(q), inn(p)], [up(p), up(q), up(inn(q)), up(inn(p))], {
              sides: mix(white, n % 2 ? 0 : 0xffffff, 0.05),
            });
          }),
        ),
    ).flat(),
    ...tube([c[0], 7.6, c[1]], [c[0], 7.9, c[1]], 2.9, 2.9, 8, 0x55453d, { face: 0x5d4d45 }),
    ...[0.4, 1.3, 2.2, 3.1, 4, 4.9, 5.8].flatMap((a, i) =>
      beam(
        [c[0], 8.4 + i * 0.6, c[1]],
        [c[0] + Math.cos(a + 3) * 2.8, 8.4 + i * 0.6, c[1] + Math.sin(a + 3) * 2.8],
        0.45,
        0x6a4a40,
        0.08,
      ),
    ),
    ...[
      [7, 1.7, [1.4, 2.9], red, 0.12],
      [7, 1.55, [1, 2.5], 0x3f2f2a, 0.18],
      [1, 1.9, [1.1, 1.4], COLORS.glass, 0.1],
      [7, 6.1, [0.8, 1.8], COLORS.glass, 0.1],
      [2, 7.2, [0.9, 1.9], 0x3a3f42, 0.1],
      [4, 6.2, [0.9, 1.9], 0x3a3f42, 0.1],
    ].flatMap(([n, y, [w, h], color, out]) => {
      const far = wide(y) * Math.cos(Math.PI / 8);
      return moved(
        swung(
          block([-w / 2, w / 2], [y - h / 2, y + h / 2], [far - 0.15, far + out], color),
          (n * Math.PI) / 4,
        ),
        [c[0], 0, c[1]],
      );
    }),
  ];
}
/** A fishing boat on the ice, with its bow at -x. */
export function fishingBoat() {
  const red = 0x4b2a2b;
  const pale = 0x73787a;
  const deck = 0x5d4a35;
  const ribs = [
    [-22, 0.3, 0.1, 12.2, 5],
    [-19.5, 2.4, 0.6, 11.6, 1.6],
    [-14, 5.6, 2.2, 10.8, 0.7],
    [-4, 6.6, 3.2, 10, 0.4],
    [8, 6.6, 3.2, 9.6, 0.4],
    [18, 6, 2.4, 9.6, 1.4],
    [22, 5.4, 1.4, 10, 5.6],
  ].map(([x, w, l, h, k]) => ({
    x,
    w,
    h,
    low: [
      [x, 8.2, -w],
      [x, 8.2, w],
      [x + (x < -18 ? 1.6 : 0), 4.4, l + (w - l) * 0.6],
      [x + (x < -18 ? 2.6 : 0), k, l * 0.3],
      [x + (x < -18 ? 2.6 : 0), k, -l * 0.3],
      [x + (x < -18 ? 1.6 : 0), 4.4, -l - (w - l) * 0.6],
    ],
    high: [
      [x, h, -w * 1.02],
      [x, h, w * 1.02],
      [x, 8.2, w],
      [x, 8.2, -w],
    ],
  }));
  return [
    ...ribs.slice(1).flatMap((r, i) => [
      ...between(ribs[i].low, r.low, {
        sides: i % 2 ? red : mix(red, 0, 0.08),
        lid: i === 5 ? red : null,
        bottom: i ? null : red,
      }),
      ...between(ribs[i].high, r.high, {
        sides: pale,
        lid: i === 5 ? pale : null,
        bottom: i ? null : pale,
      }),
    ]),
    ...ribs.slice(1).flatMap((r, i) => {
      const q = ribs[i];
      return between(
        [
          [q.x, q.h - 0.7, -q.w * 0.94],
          [q.x, q.h - 0.7, q.w * 0.94],
          [r.x, r.h - 0.7, r.w * 0.94],
          [r.x, r.h - 0.7, -r.w * 0.94],
        ],
        [
          [q.x, q.h + 0.05, -q.w * 0.94],
          [q.x, q.h + 0.05, q.w * 0.94],
          [r.x, r.h + 0.05, r.w * 0.94],
          [r.x, r.h + 0.05, -r.w * 0.94],
        ],
        { sides: deck, lid: i === 1 || i === 4 ? SNOW : deck },
      );
    }),
    ...block([-13.6, 0.6], [10, 13], [-4, 4], pale, { lid: SNOW }),
    ...block([-11.6, -3], [13, 15.4], [-3.4, 3.4], mix(pale, 0xffffff, 0.08), { lid: SNOW }),
    ...block([-11.9, -2.6], [15.4, 15.7], [-3.7, 3.7], 0x4b5052, { lid: SNOW }),
    ...block([-8, -4.6], [15.7, 17.6], [-1.6, 1.6], 0x464c4f),
    ...[front(3.4), rear(-3.4)].flatMap((f) =>
      panes(
        f,
        [
          [-10, 14.3, 1.8, 1.1],
          [-7.3, 14.3, 1.8, 1.1],
          [-4.6, 14.3, 1.8, 1.1],
        ],
        { frame: 0x3c4143, cross: false },
      ),
    ),
    ...panes(
      left(-11.6),
      [
        [-2, 14.3, 1.5, 1.1],
        [0, 14.3, 1.5, 1.1],
        [2, 14.3, 1.5, 1.1],
      ],
      { frame: 0x3c4143, cross: false },
    ),
    ...[front(4), rear(-4)].flatMap((f) => [
      ...panes(
        f,
        [
          [-9, 11.6, 1.3, 0.9],
          [-5, 11.6, 1.3, 0.9],
        ],
        { frame: 0x3c4143, cross: false },
      ),
      ...onWall(f, [-1.7, -0.4], [10.2, 12.4], 0.08, 0x5a3a34),
    ]),
    ...tube([3, 9.6, 0], [2.6, 37.4, 0], 0.42, 0.2, 7, 0x6e7274),
    ...beam([3, 11, 0], [18.6, 33.2, 0.2], 0.34, 0x6e7274),
    ...beam([2.6, 37, 0], [18.6, 33.2, 0.2], 0.08, COLORS.dark),
    ...[
      [-16, 11],
      [-1, 10],
      [8, 9.8],
    ].flatMap(([x, y]) =>
      [-1, 1].flatMap((s) => beam([2.6, 36.5, 0], [x, y, s * 5], 0.07, COLORS.dark)),
    ),
    ...block([8.6, 14.4], [9.6, 11], [-2.4, 2.4], mix(pale, 0, 0.1), { lid: SNOW }),
    ...tube([18, 11, -2.6], [18, 11, 2.6], 1.5, 1.5, 9, 0x3f3330, { face: 0x57463f }),
    ...block([18.6, 21.4], [1, 6.4], [-0.16, 0.16], red),
    ...rail([-21, 12, 0.8], [-14, 11, 5.4], 1.1, pale, { every: 1.7, thick: 0.1 }),
    ...rail([-21, 12, -0.8], [-14, 11, -5.4], 1.1, pale, { every: 1.7, thick: 0.1 }),
  ];
}
/** The hut of the radio control: flat, with a skylight that slopes. */
export function radioHut() {
  const wall0 = 0x393a3c;
  const trim = 0x4d5759;
  const F = { frame: 0x5f7377, cross: false };
  return [
    ...block([-3.7, 5.35], [0.5, 3.8], [-5.3, 2.4], wall0),
    ...block([-3.85, 5.5], [0, 0.55], [-5.45, 2.55], trim),
    ...block([-4, 5.7], [3.75, 4], [-5.6, 2.7], trim, { lid: 0x566063 }),
    ...between(
      [
        [-3.7, 4, -2.2],
        [1.3, 4, -2.2],
        [1.3, 4, 2.4],
        [-3.7, 4, 2.4],
      ],
      [
        [-3.7, 4.95, -2.2],
        [1.3, 4.25, -2.2],
        [1.3, 4.25, 2.4],
        [-3.7, 4.95, 2.4],
      ],
      { sides: 0x4c6470 },
    ),
    ...between(
      [
        [-3.95, 4.9, -2.45],
        [1.6, 4.15, -2.45],
        [1.6, 4.15, 2.65],
        [-3.95, 4.9, 2.65],
      ],
      [
        [-3.95, 5.15, -2.45],
        [1.6, 4.35, -2.45],
        [1.6, 4.35, 2.65],
        [-3.95, 5.15, 2.65],
      ],
      { sides: trim },
    ),
    ...pane(front(2.4), 3.1, 2.95, [2.2, 0.7], F),
    ...panes(
      right(5.35),
      [
        [0.8, 2.95, 1.2, 0.7],
        [-3.7, 2.95, 1.2, 0.7],
      ],
      F,
    ),
    ...door(left(-3.7), -4, 0.4, { frame: 0x5f7377, leaf: 0x6a5148, wide: 1.1, high: 2.1 }),
    ...onWall(left(-3.7), [-4.9, -3.1], [2.75, 2.85], 0.9, trim),
    ...[-4.7, -3.3].flatMap((z) =>
      rail([-4.6, 0.1, z], [-3.7, 0.5, z], 0.9, trim, { every: 0.7, bars: [1] }),
    ),
    ...[
      [4.7, -4.4, 6.6],
      [1.8, -4.8, 5.8],
      [4.3, 1.9, 5.7],
    ].flatMap(([x, z, y], i) => [
      ...beam([x, 4, z], [x, y, z], 0.06, 0x6f7a7c),
      ...(i < 2
        ? [0.6, 0.85]
            .slice(i)
            .flatMap((f) =>
              beam([x - 0.6, 4 + (y - 4) * f, z], [x + 0.6, 4 + (y - 4) * f, z], 0.04, 0x6f7a7c),
            )
        : []),
    ]),
  ];
}
/** A burnt trailer that stands askew. */
export const trailerRuin = () => {
  const c = 0x5a585b;
  return [
    ...block([-6, 6], [0, 0.45], [-1.75, 1.75], 0x47444f),
    ...moved(
      ruin({ x: [-5.95, 5.95], z: [-1.7, 1.7], high: 2.7, floor: 1.5 }, c, 41),
      [0, 0.45, 0],
    ),
    ...block([-6.1, -4.2], [3.6, 3.95], [-1.8, 1.8], 0x47444f, { lid: SNOW }),
    ...block([5.2, 6.1], [3.4, 3.7], [-1.8, 1.8], 0x47444f, { lid: SNOW }),
    ...door(front(1.8), -3.8, 0.7, { frame: 0x47444f, leaf: 0x3f5347, wide: 1, high: 2 }),
    ...panes(
      front(1.8),
      [
        [0, 2.4, 0.85, 0.9],
        [2.2, 2.4, 0.85, 0.9],
      ],
      { frame: 0x6b7f8a, cross: false },
    ),
    ...panes(rear(-1.8), [[1.2, 2.4, 0.85, 0.9]], { frame: 0x6b7f8a, cross: false }),
    ...block([-4.6, -3], [0, 0.6], [1.8, 2.6], 0x47444f, { lid: SNOW }),
  ];
};
export const shedWithPlanks = () => [
  ...moved(swung(hayShed({ x: [-6.3, 6.3] }), Math.PI), [1.6, 0, 0]).map((t) => t),
  ...beam([-4.6, 4.9, -0.4], [-8.7, 3.7, -2], 1.2, 0x62676a, 0.05),
  ...[0, 0.4].flatMap((d) => beam([5.6 + d, 5.3, 2.6], [7 + d, 5, 8.4], 0.35, 0x8a3a34, 0.05)),
];
export const burntCabinOnPier = () => [
  ...moved(
    burntCabin({ x: [-1.6, 6.2], y: [0, 3.6], z: [-3.4, 2.8] }, { seed: 6, around: true }),
    [0, 7.6, 0],
  ),
  ...moved(
    leaning(
      leaning(
        crossed(dock({ x: [-2.2, 2.2], y: [0, 5.1], z: [-6.6, 6.6] }, { seed: 8 })),
        'z',
        -0.27,
      ),
      'x',
      0.42,
    ),
    [3.4, 1.7, 5.4],
  ).map(({ color, p }) => ({ color: mix(color, 0x3a3634, 0.7), p })),
];
/** A container on a trailer, in the colour of the real one, with snow on it: along x. */
export const containerTrailer = ({ paint = 0x74302f, snow = true } = {}) => [
  ...crossed(semiTrailer({ x: [-1.85, 1.85] }, { paint, snow })),
  ...beam([3.2, 6.1, 0], [7.4, 7, 0], 0.45, 0x74302f, 0.06),
];
/** A container alone, along z. */
export const cargoContainer = (room, paint = 0x74302f) => {
  const [x, y, z] = [room.x, room.y, room.z];
  const alongZ = size(z) >= size(x);
  return [
    ...block(x, y, z, paint),
    ...steps(...(alongZ ? z : x), 0.6).flatMap(([a]) =>
      (alongZ ? [left(x[0]), right(x[1])] : [front(z[1]), rear(z[0])]).flatMap((f) =>
        onWall(f, [a + 0.2, a + 0.34], [y[0] + 0.15, y[1] - 0.15], 0.05, mix(paint, 0, 0.14)),
      ),
    ),
  ];
};
export const splinters = (room, seed = 3, color = 0x4a4741) => {
  const next = chance(seed);
  return Array.from({ length: 16 }, () => {
    const at = [
      room.x[0] + next() * size(room.x),
      room.y[0] + 0.05 + next() ** 3 * size(room.y) * 0.8,
      room.z[0] + next() * size(room.z),
    ];
    return rock(
      {
        x: [at[0] - 0.35, at[0] + 0.35],
        y: [at[1] - 0.2, at[1] + 0.3],
        z: [at[2] - 0.3, at[2] + 0.3],
      },
      { seed: Math.round(next() * 99), stone: mix(color, 0x8d8d8a, next()), snow: 0.8 },
    );
  }).flat();
};
void post;
void tip;
/** An upright pipe with a girder beside it and another that broke off. */
export const pipePole = () => {
  const iron = 0x4d3b3b;
  const girderOf = (a, b, c, d, n) => [
    ...beam(a, b, 0.14, iron),
    ...beam(c, d, 0.14, iron),
    ...lattice([a, b], [c, d], n, 0.09, iron, { both: false }),
  ];
  return [
    ...tube([0.5, -7.6, 1.3], [0.5, 12, 1.3], 0.5, 0.5, 8, iron),
    ...tube([0.5, 12, 1.3], [0.5, 12.6, 0.2], 0.5, 0.45, 8, iron),
    ...tube([0.5, -7.6, 1.3], [0.5, -8, 0.1], 0.5, 0.45, 8, iron),
    ...[0, 1].flatMap((x) =>
      girderOf([x, -6, 0.8], [x, 9.6, 0.8], [x, -6, -0.2], [x, 9.6, -0.2], 11),
    ),
    ...[0, 1.1].flatMap((x) =>
      girderOf([x, -5.4, 2.4], [x, -5.4, -5.2], [x, -4.1, 2.4], [x, -4.1, -5.2], 6),
    ),
    ...girderOf([0.1, -3.4, 3.2], [0.1, 0.9, -2.4], [0.1, -2.6, 3.8], [0.1, 1.7, -1.6], 5),
  ];
};
/** A bridge of boards on ropes, 100 m long along x, that sags between two stands of timber. */
export const hangingBridge = () => {
  const wood = 0x63554a;
  const board = 0x7a6a5b;
  const rope = 0x4a4038;
  const end = 43.4;
  const deckAt = (x) => 0.6 - 3.5 * (1 - (x / end) ** 2);
  const railAt = (x) => 3.5 - 4 * (1 - (x / end) ** 2);
  const wideAt = (x) => 0.75 + 0.45 * (x / end) ** 2;
  const parts = steps(-end, end, 4.35);
  return [
    ...steps(-end, end, 0.72).flatMap(([a, b], i) => {
      const x = mid([a, b]);
      // Here and there a board is gone.
      return i % 17 === 9
        ? []
        : beam(
            [x, deckAt(x), -0.68],
            [x, deckAt(x), 0.68],
            0.46,
            mix(board, i % 3 ? 0 : 0xffffff, 0.08),
            0.08,
          );
    }),
    ...[-1, 1].flatMap((s) =>
      parts.flatMap(([a, b]) => [
        ...beam([a, deckAt(a) - 0.08, s * 0.6], [b, deckAt(b) - 0.08, s * 0.6], 0.1, rope),
        ...beam([a, railAt(a), s * wideAt(a)], [b, railAt(b), s * wideAt(b)], 0.09, rope),
        ...beam([a, deckAt(a), s * 0.66], [a, railAt(a), s * wideAt(a)], 0.05, rope),
      ]),
    ),
    ...[-1, 1].flatMap((way) => [
      ...steps(43.4, 50, 0.5).flatMap(([a, b], i) =>
        block(
          way > 0 ? [a, b - 0.03] : [-b + 0.03, -a],
          [0.52, 0.64],
          [-0.95, 0.95],
          mix(board, i % 2 ? 0 : 0xffffff, 0.06),
        ),
      ),
      ...[-1, 1].flatMap((s) => [
        ...beam([way * 43.5, -0.3, s], [way * 43.5, 3.9, s * 1.35], 0.24, wood),
        ...beam([way * 43.4, 0.4, s], [way * 46.4, -7.2, s * 0.95], 0.26, wood),
        ...[45.2, 47.4].flatMap((x) =>
          beam([way * x, 0.5, s * 0.85], [way * x, -3, s * 0.85], 0.22, wood),
        ),
        ...beam([way * 43.5, 3.7, s * 1.3], [way * 49.6, 0.6, s * 0.9], 0.09, rope),
      ]),
    ]),
  ];
};
