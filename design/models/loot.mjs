import {
  along,
  beam,
  between,
  block,
  COLORS,
  mid,
  mix,
  plate,
  ring,
  size,
  tip,
  tube,
} from './kit.mjs';

const SNOW = COLORS.snowBlue;
/** Joints of a body, as [x, y, z] with a thickness: every pair becomes a limb. */
const limbs = (list, sides = 6) =>
  list.flatMap(([a, b, r0, r1, color]) => tube(a, b, r0, r1, sides, color));
/** A person who froze lying down: on the back with the head at -z, or face down with the arms wide. */
export function lying(
  room,
  { coat = 0x4b4c50, trousers = 0x36383d, wide = false, headAt = -1 } = {},
) {
  const skin = 0x8d9aa0;
  const m = mid(room.x);
  const [z0, z1] = room.z;
  const L = size(room.z);
  const z = (p) => z0 + L * p;
  const y = Math.max(room.y[0], 0) + 0.13;
  const w = size(room.x) / 2 - 0.08;
  const flip = headAt < 0 ? 1 : 0;
  const Z = (p) => z(flip ? p : 1 - p);
  return [
    ...limbs([
      [[m, y + 0.02, Z(0.2)], [m, y + 0.02, Z(0.5)], 0.19, 0.16, coat],
      [[m, y, Z(0.5)], [m, y, Z(0.56)], 0.17, 0.16, trousers],
      [[m - 0.09, y, Z(0.55)], [m - 0.16, y + 0.03, Z(0.76)], 0.1, 0.075, trousers],
      [[m + 0.09, y, Z(0.55)], [m + 0.22, y, Z(0.75)], 0.1, 0.075, trousers],
      [[m - 0.16, y + 0.03, Z(0.76)], [m - 0.13, y - 0.03, Z(0.94)], 0.075, 0.06, trousers],
      [[m + 0.22, y, Z(0.75)], [m + 0.17, y - 0.03, Z(0.93)], 0.075, 0.06, trousers],
      [[m, y + 0.02, Z(0.2)], [m, y + 0.02, Z(0.15)], 0.08, 0.07, skin],
    ]),
    ...limbs([
      [
        [m - 0.16, y + 0.04, Z(0.24)],
        [m - (wide ? w * 0.75 : 0.34), y, Z(wide ? 0.2 : 0.38)],
        0.08,
        0.065,
        coat,
      ],
      [
        [m - (wide ? w * 0.75 : 0.34), y, Z(wide ? 0.2 : 0.38)],
        [m - (wide ? w : 0.2), y - 0.02, Z(wide ? 0.06 : 0.5)],
        0.065,
        0.05,
        coat,
      ],
      [
        [m + 0.16, y + 0.04, Z(0.24)],
        [m + (wide ? w * 0.8 : 0.36), y, Z(wide ? 0.27 : 0.13)],
        0.08,
        0.065,
        coat,
      ],
      [
        [m + (wide ? w * 0.8 : 0.36), y, Z(wide ? 0.27 : 0.13)],
        [m + w, y - 0.02, Z(wide ? 0.36 : 0.03)],
        0.065,
        0.05,
        coat,
      ],
    ]),
    ...tube([m, y - 0.08, Z(0.1)], [m, y + 0.14, Z(0.1)], 0.115, 0.1, 7, skin),
    ...tube([m, y + 0.02, Z(0.135)], [m, y + 0.03, Z(0.035)], 0.125, 0.1, 7, 0x3a3533),
    ...[
      [m - 0.13, 0.95],
      [m + 0.17, 0.94],
    ].flatMap(([x, p]) =>
      block(
        [x - 0.055, x + 0.055],
        [y - 0.1, y + 0.13],
        [Math.min(Z(p), Z(p + 0.05)), Math.max(Z(p), Z(p + 0.05))],
        0x26272a,
      ),
    ),
    ...[
      [m - (wide ? w : 0.2), wide ? 0.05 : 0.51],
      [m + w, wide ? 0.37 : 0.02],
    ].flatMap(([x, p]) =>
      block([x - 0.05, x + 0.05], [y - 0.05, y + 0.02], [Z(p) - 0.05, Z(p) + 0.05], skin),
    ),
    ...between(
      ring(6, 0, 1, 0.3).map(([x, , c]) => [
        m + x * 0.17,
        y + 0.14,
        (Z(0.24) + Z(0.5)) / 2 + c * L * 0.13,
      ]),
      ring(6, 0, 1, 0.3).map(([x, , c]) => [
        m + x * 0.1,
        y + 0.25,
        (Z(0.24) + Z(0.5)) / 2 + c * L * 0.09,
      ]),
      { sides: SNOW },
    ),
  ];
}
/** A person who froze sitting, with the back to -x and the knees up. */
export function sitting(room, { coat = 0x55575a, trousers = 0x2b2f35 } = {}) {
  const skin = 0x8d9aa0;
  const hip = [-0.12, 0.12, -0.1];
  const neck = [-0.1, 0.56, -0.06];
  return [
    ...limbs([
      [hip, neck, 0.23, 0.17, coat],
      [[-0.05, 0.12, 0.02], [0.25, 0.4, 0.12], 0.11, 0.085, trousers],
      [[0.02, 0.12, -0.16], [0.31, 0.36, -0.2], 0.11, 0.085, trousers],
      [[0.25, 0.4, 0.12], [0.3, 0.08, 0.28], 0.08, 0.06, trousers],
      [[0.31, 0.36, -0.2], [0.36, 0.07, -0.05], 0.08, 0.06, trousers],
      [[-0.1, 0.5, 0.12], [-0.12, 0.28, 0.31], 0.085, 0.07, coat],
      [[-0.12, 0.28, 0.31], [0.06, 0.2, 0.36], 0.07, 0.055, coat],
      [[-0.1, 0.5, -0.24], [0.02, 0.3, -0.38], 0.085, 0.07, coat],
      [[0.02, 0.3, -0.38], [0.2, 0.36, -0.26], 0.07, 0.055, coat],
    ]),
    ...tube([-0.05, 0.55, -0.05], [0.03, 0.72, -0.02], 0.11, 0.1, 7, skin),
    ...tube([-0.09, 0.58, -0.06], [0, 0.77, -0.04], 0.12, 0.08, 7, mix(coat, 0, 0.2)),
    ...block([0.24, 0.42], [0.0, 0.1], [0.22, 0.34], 0x26272a),
    ...block([0.3, room.x[1]], [0, 0.1], [-0.12, 0.02], 0x26272a),
    ...block([-0.32, 0.02], [0.55, 0.66], [-0.28, 0.16], SNOW, {
      top: { x: [-0.24, -0.04], z: [-0.16, 0.06] },
    }),
  ];
}
/** A dead deer on its side: the back to -x, the head at -z. `antlers` for a stag. */
export function carcass(room, { antlers = false } = {}) {
  const fur = 0x6b4a36;
  const pale = 0x94785f;
  const k = size(room.z) / 2.3;
  const at = ([x, y, z]) => [mid(room.x) + (x - 0.25) * k, y * k, mid(room.z) + (z + 0.25) * k];
  const T = (a, b, r0, r1, c, n = 6) => tube(at(a), at(b), r0 * k * 1.18, r1 * k * 1.18, n, c);
  return [
    ...T([0, 0.26, -0.45], [0, 0.27, 0.25], 0.25, 0.27, fur, 7),
    ...T([0, 0.27, 0.25], [0.02, 0.24, 0.62], 0.27, 0.14, pale, 7),
    ...T([0, 0.28, -0.45], [-0.02, 0.36, -0.85], 0.17, 0.1, fur),
    ...T([-0.02, 0.36, -0.82], [0.14, 0.3, -1.12], 0.1, 0.05, fur),
    ...T([0.12, 0.31, -1.08], [0.17, 0.29, -1.18], 0.055, 0.045, 0x2c2321),
    ...[-1, 1].flatMap((s) =>
      T(
        [-0.04 + s * 0.02, 0.42, -0.84],
        [-0.12 + s * 0.06, 0.55, -0.8 - s * 0.05],
        0.04,
        0,
        pale,
        4,
      ),
    ),
    ...[
      [-0.35, 0.12, 0],
      [-0.25, 0.3, 0.1],
      [0.42, 0.1, 0.05],
      [0.5, 0.28, 0.2],
    ].flatMap(([z, y, d]) => {
      const s = z < 0 ? -1 : 1;
      return [
        ...T([0.12, y + 0.04, z], [0.45, y, z + s * 0.12 + d * 0.2], 0.09, 0.045, fur, 5),
        ...T(
          [0.45, y, z + s * 0.12 + d * 0.2],
          [0.74, 0.05, z + s * 0.02 + d],
          0.042,
          0.03,
          pale,
          5,
        ),
        ...T([0.74, 0.05, z + s * 0.02 + d], [0.84, 0.04, z + d], 0.04, 0.03, 0x231e1d, 5),
      ];
    }),
    ...T([0, 0.3, 0.6], [-0.08, 0.2, 0.76], 0.06, 0.02, pale, 4),
    ...between(
      [
        [0.02, 0.5, -0.3],
        [0.16, 0.47, -0.3],
        [0.17, 0.48, 0.05],
        [0.02, 0.51, 0.05],
      ].map(at),
      [
        [0.02, 0.55, -0.27],
        [0.18, 0.5, -0.27],
        [0.19, 0.51, 0.02],
        [0.02, 0.56, 0.02],
      ].map(at),
      { sides: 0x5e2024 },
    ),
    ...(antlers
      ? [-1, 1].flatMap((s) => [
          ...T([-0.05, 0.45, -0.86], [-0.3, 0.6, -0.95 - s * 0.14], 0.02, 0.016, pale, 4),
          ...T([-0.3, 0.6, -0.95 - s * 0.14], [-0.42, 0.5, -1.1 - s * 0.1], 0.016, 0, pale, 4),
        ])
      : []),
  ];
}
export const backpack = (room, color = 0x4c6330) => {
  const { x, y, z } = room;
  const h = size(y);
  const dark = 0x3a3322;
  return [
    ...block(x, [y[0], y[0] + h * 0.7], [z[0] + size(z) * 0.2, z[1] - size(z) * 0.18], color),
    ...block(
      x,
      [y[0] + h * 0.7, y[1] - h * 0.04],
      [z[0] + size(z) * 0.2, z[1] - size(z) * 0.18],
      color,
      {
        top: {
          x: [x[0] + size(x) * 0.2, x[1] - size(x) * 0.2],
          z: [z[0] + size(z) * 0.32, z[1] - size(z) * 0.35],
        },
      },
    ),
    ...block(
      [x[0] + size(x) * 0.12, x[1] - size(x) * 0.12],
      [y[0] + h * 0.06, y[0] + h * 0.42],
      [z[1] - size(z) * 0.2, z[1]],
      mix(color, 0xffffff, 0.12),
    ),
    ...[0.25, 0.68].flatMap((p) =>
      block(
        [x[0] + size(x) * p, x[0] + size(x) * (p + 0.08)],
        [y[0] + h * 0.1, y[0] + h * 0.85],
        [z[0], z[0] + size(z) * 0.22],
        dark,
      ),
    ),
    ...tube(
      [x[0], y[1] - h * 0.06, mid(z)],
      [x[1], y[1] - h * 0.06, mid(z)],
      h * 0.06,
      h * 0.06,
      6,
      dark,
    ),
  ];
};
/** A round thing that lies along the longest side of its room, or stands when it is higher than wide. */
export function roll(room, color, { face = color, bands, sides = 8 } = {}) {
  const spans = [room.x, room.y, room.z].map(size);
  const k = spans.indexOf(Math.max(...spans));
  const c = [mid(room.x), mid(room.y), mid(room.z)];
  const r = Math.min(...spans.filter((_, i) => i !== k)) / 2;
  const ends = [room.x, room.y, room.z][k];
  const at = (v) => c.map((q, i) => (i === k ? v : q));
  const p = (part) => at(ends[0] + (ends[1] - ends[0]) * part);
  return [
    ...tube(
      p(0),
      p(1),
      r * (bands === undefined ? 1 : 0.95),
      r * (bands === undefined ? 1 : 0.95),
      sides,
      color,
      { face },
    ),
    ...(bands === undefined
      ? []
      : [0.26, 0.7].flatMap((s) => tube(p(s), p(s + 0.05), r, r, sides, bands))),
  ];
}
export const box = (room, color, more) => block(room.x, room.y, room.z, color, more);
/** Scrap metal: a bent sheet over two pipes, and a nut. */
export const scrap = (room) => {
  const [x, y, z] = [room.x, room.y, room.z];
  const [w, h, d] = [size(x), size(y), size(z)];
  const iron = 0x6f6654;
  return [
    ...beam(
      [x[0] + w * 0.1, y[0] + h * 0.2, z[0] + d * 0.15],
      [x[1] - w * 0.15, y[0] + h * 0.2, z[1] - d * 0.1],
      h * 0.4,
      0x4f4738,
    ),
    ...beam(
      [x[0] + w * 0.2, y[0] + h * 0.18, z[1] - d * 0.2],
      [x[1] - w * 0.1, y[0] + h * 0.18, z[0] + d * 0.25],
      h * 0.36,
      0x5a5242,
    ),
    ...plate(
      [x[0] + w * 0.15, mid(x) + w * 0.1],
      [z[0], y[0] + h * 0.45],
      [mid(z), y[1] - h * 0.1],
      h * 0.08,
      0x8d846f,
    ),
    ...plate(
      [x[0] + w * 0.15, mid(x) + w * 0.1],
      [mid(z), y[1] - h * 0.1],
      [z[1] - d * 0.15, y[0] + h * 0.5],
      h * 0.08,
      0x7f7662,
    ),
    ...block([x[1] - w * 0.25, x[1]], [y[0], y[0] + h * 0.3], [mid(z), mid(z) + d * 0.22], iron),
  ];
};
export const sheet = (room, color) => {
  const h = Math.max(size(room.y), 0.012);
  return block(room.x, [room.y[0], room.y[0] + h * 0.6], room.z, color);
};
export const book = (room, cover) => {
  const h = size(room.y);
  const { x, y, z } = room;
  return [
    ...block(x, [y[0], y[0] + h * 0.2], z, cover),
    ...block(
      [x[0] + size(x) * 0.02, x[1] - size(x) * 0.06],
      [y[0] + h * 0.2, y[1] - h * 0.2],
      [z[0] + size(z) * 0.03, z[1] - size(z) * 0.03],
      0x9a9c94,
    ),
    ...block(x, [y[1] - h * 0.2, y[1]], z, cover),
  ];
};
/** A handle along the longest side with a head at its end. */
export function tool(room, { handle, head, from = 0.72, narrow = 0.3, blade = false } = {}) {
  const alongX = size(room.x) >= size(room.z);
  const [L, W] = alongX ? [room.x, room.z] : [room.z, room.x];
  const put = (l, w, y, c, top) =>
    alongX
      ? block(l, y, w, c, top && { top: { z: top } })
      : block(w, y, l, c, top && { top: { x: top } });
  const l = (p) => L[0] + size(L) * p;
  const w = (p) => W[0] + size(W) * p;
  const h = size(room.y);
  const y = [room.y[0] + h * 0.25, room.y[1] - h * 0.25];
  return [
    ...put([l(0), l(from + 0.03)], [w(0.5 - narrow / 2), w(0.5 + narrow / 2)], y, handle),
    ...put(
      [l(from), l(1)],
      blade ? [w(0.5 - narrow * 0.4), w(0.5 + narrow * 0.4)] : W,
      blade ? [room.y[0] + h * 0.4, room.y[1] - h * 0.4] : room.y,
      head,
    ),
    ...put(
      [l(from - 0.03), l(from)],
      [w(0.5 - narrow * 0.7), w(0.5 + narrow * 0.7)],
      y,
      mix(handle, 0, 0.3),
    ),
  ];
}
export const bow = (room) => {
  const z = mid(room.z);
  const y = room.y;
  const wood = 0x4d4f48;
  const pts = Array.from({ length: 7 }, (_, i) => {
    const p = i / 6;
    return [
      room.x[0] + size(room.x) * (0.06 + 0.86 * Math.sin(p * Math.PI)),
      y[0] + size(y) * p,
      z,
    ];
  });
  return [
    ...pts.slice(1).flatMap((p, i) => beam(pts[i], p, i === 2 || i === 3 ? 0.035 : 0.022, wood)),
    ...beam(pts[0], pts[6], 0.008, 0x9a9a90),
  ];
};
export const arrow = (room) => {
  const y = mid(room.y);
  const x = mid(room.x);
  const z = room.z;
  return [
    ...beam([x, y, z[0]], [x, y, z[1] - size(z) * 0.05], 0.016, 0xa9825b),
    ...tip(
      ring(4, 0, 0.022, 0.5).map(([a, , b]) => [x + a, y + b, z[1] - size(z) * 0.07]),
      [x, y, z[1]],
      0x3a3d40,
      0x3a3d40,
    ),
    ...[
      [0.03, 0.006],
      [0.006, 0.03],
    ].flatMap(([a, b]) =>
      block([x - a, x + a], [y - b, y + b], [z[0] + 0.03, z[0] + size(z) * 0.18], 0x34363a),
    ),
  ];
};
/** A frame of a saw with its blade. */
export const saw = (room) => {
  const y = mid(room.y);
  const { x, z } = room;
  const c = 0x55402a;
  const pts = [
    [x[0] + 0.03, z[1] - 0.02],
    [x[0] + 0.02, z[0] + 0.03],
    [mid(x), z[0] + 0.01],
    [x[1] - 0.05, z[0] + 0.05],
    [x[1] - 0.01, z[1] - 0.02],
  ].map(([a, b]) => [a, y, b]);
  return [
    ...pts.slice(1).flatMap((p, i) => beam(pts[i], p, 0.03, c)),
    ...beam(pts[0], pts[4], 0.02, 0x9a9d9d, 0.008),
  ];
};
export const crateBox = (room, color, { lidded = false, handle } = {}) => {
  const { x, y, z } = room;
  const t = Math.min(size(x), size(z)) * 0.05;
  return [
    ...(lidded
      ? block(x, y, z, color)
      : [
          ...block(
            [x[0] + t, x[1] - t],
            [y[0] + 0.01, y[0] + t + 0.01],
            [z[0] + t, z[1] - t],
            mix(color, 0, 0.25),
          ),
          ...[
            [x[0], x[0] + t],
            [x[1] - t, x[1]],
          ].flatMap((a) => block(a, y, z, color)),
          ...[
            [z[0], z[0] + t],
            [z[1] - t, z[1]],
          ].flatMap((a) => block([x[0] + t, x[1] - t], y, a, color)),
        ]),
    ...(handle === undefined
      ? []
      : [-1, 1].flatMap((s) =>
          block(
            s > 0 ? [x[1], x[1] + 0.02] : [x[0] - 0.02, x[0]],
            [y[0] + size(y) * 0.55, y[0] + size(y) * 0.68],
            [mid(z) - size(z) * 0.15, mid(z) + size(z) * 0.15],
            handle,
          ),
        )),
  ];
};
export const toolbox = (room, color = 0x34597f) => {
  const { x, y, z } = room;
  const h = size(y);
  return [
    ...block(x, [y[0], y[0] + h * 0.55], [z[0] + 0.01, z[1] - 0.01], color),
    ...block([x[0], x[1]], [y[0] + h * 0.55, y[0] + h * 0.62], z, mix(color, 0xffffff, 0.2)),
    ...block(
      [x[0] + 0.005, x[1] - 0.005],
      [y[0] + h * 0.62, y[0] + h * 0.88],
      [z[0] + 0.01, z[1] - 0.01],
      color,
      { top: { z: [z[0] + 0.05, z[1] - 0.05] } },
    ),
    ...block(
      [mid(x) - 0.06, mid(x) + 0.06],
      [y[1] - 0.015, y[1]],
      [mid(z) - 0.01, mid(z) + 0.01],
      COLORS.dark,
    ),
    ...[-0.06, 0.05].flatMap((d) =>
      block(
        [mid(x) + d, mid(x) + d + 0.01],
        [y[0] + h * 0.85, y[1]],
        [mid(z) - 0.01, mid(z) + 0.01],
        COLORS.dark,
      ),
    ),
  ];
};
export const lantern = (room) => {
  const c = 0x4b515a;
  const at = [mid(room.x), mid(room.z)];
  const h = size(room.y);
  const r = Math.min(size(room.x), size(room.z)) / 2;
  const T = (a, b, k, l, color) =>
    tube(
      [at[0], room.y[0] + h * a, at[1]],
      [at[0], room.y[0] + h * b, at[1]],
      r * k,
      r * l,
      8,
      color,
    );
  return [
    ...T(0, 0.3, 0.9, 0.85, c),
    ...T(0.3, 0.42, 0.5, 0.5, c),
    ...T(0.42, 0.72, 0.62, 0.55, 0xa9b9ae),
    ...T(0.72, 0.78, 1, 1, c),
    ...T(0.78, 0.95, 0.8, 0.6, c),
    ...[-1, 1].flatMap((s) =>
      beam(
        [at[0] + s * r * 0.8, room.y[0] + h * 0.3, at[1]],
        [at[0] + s * r * 0.8, room.y[0] + h * 0.74, at[1]],
        0.012,
        c,
      ),
    ),
    ...beam(
      [at[0] - r * 0.7, room.y[0] + h * 0.93, at[1]],
      [at[0] + r * 0.7, room.y[1], at[1]],
      0.012,
      c,
    ),
  ];
};
export const hoop = (room, color, { spokes = 3, thick = 0.16, hub = 0.18 } = {}) => {
  const at = [mid(room.x), mid(room.z)];
  const r = Math.min(size(room.x), size(room.z)) / 2;
  const y = room.y;
  const [a, b, c, d] = [
    [y[0], 1],
    [y[1], 1],
    [y[0], 1 - thick],
    [y[1], 1 - thick],
  ].map(([h, k]) => ring(8, h, r * k, 0.5, at));
  return [
    ...Array.from({ length: 8 }, (_, i) => {
      const j = (i + 1) % 8;
      return between([a[i], a[j], c[j], c[i]], [b[i], b[j], d[j], d[i]], { sides: color });
    }).flat(),
    ...tube([at[0], y[0], at[1]], [at[0], y[1], at[1]], r * hub, r * hub, 6, color),
    ...Array.from({ length: spokes }, (_, i) => (i / spokes) * 2 * Math.PI).flatMap((g) =>
      beam(
        [at[0], mid(y), at[1]],
        [at[0] + Math.cos(g) * r * 0.9, mid(y), at[1] + Math.sin(g) * r * 0.9],
        r * 0.12,
        color,
        size(y) * 0.4,
      ),
    ),
  ];
};
export const cup = (room, color, { inner = mix(color, 0, 0.45), sides = 8 } = {}) => {
  const at = [mid(room.x), mid(room.z)];
  const r = Math.min(size(room.x), size(room.z)) / 2;
  const y = room.y;
  return [
    ...tube([at[0], y[0], at[1]], [at[0], y[1], at[1]], r, r, sides, color, { face: color }),
    ...tube(
      [at[0], y[1] - 0.001, at[1]],
      [at[0], y[1] + 0.01, at[1]],
      r * 0.82,
      r * 0.82,
      sides,
      inner,
    ),
  ];
};
export const revolver = (room) => {
  const y = mid(room.y);
  const x = mid(room.x);
  const z = room.z;
  const steel = 0x4b4540;
  return [
    ...beam([x, y + 0.01, z[0]], [x, y + 0.01, z[0] + size(z) * 0.5], 0.035, steel),
    ...tube(
      [x, y, z[0] + size(z) * 0.45],
      [x, y, z[0] + size(z) * 0.65],
      0.034,
      0.034,
      6,
      0x5c5650,
    ),
    ...beam([x, y, z[0] + size(z) * 0.62], [x - 0.02, y, z[0] + size(z) * 0.78], 0.04, steel),
    ...beam([x - 0.01, y, z[0] + size(z) * 0.74], [x - 0.09, y, z[1] - 0.02], 0.045, 0x6b3a30),
  ];
};
/** A cartridge: a case with a pointed end, along the longest side. */
export const cartridge = (room, color = 0x96803a) => {
  const alongZ = size(room.z) >= size(room.x);
  const L = alongZ ? room.z : room.x;
  const c = [mid(room.x), mid(room.y), mid(room.z)];
  const p = (part) =>
    alongZ ? [c[0], c[1], L[0] + size(L) * part] : [L[0] + size(L) * part, c[1], c[2]];
  const r = Math.max(0.004, Math.min(size(room.y), size(alongZ ? room.x : room.z)) / 2);
  return [...tube(p(0), p(0.68), r, r, 6, color), ...tube(p(0.68), p(1), r * 0.8, 0, 6, 0x8a8a84)];
};
export const bottle = (room, color = 0x8a8d90) => {
  const at = [mid(room.x), mid(room.z)];
  const r = Math.min(size(room.x), size(room.z)) / 2;
  const h = size(room.y);
  const T = (a, b, k, l, c) =>
    tube([at[0], room.y[0] + h * a, at[1]], [at[0], room.y[0] + h * b, at[1]], r * k, r * l, 8, c);
  return [
    ...T(0, 0.7, 1, 1, color),
    ...T(0.7, 0.82, 1, 0.5, color),
    ...T(0.82, 1, 0.5, 0.5, 0x5b5d60),
  ];
};
export const crowbar = (room, color = 0x2f4757) => {
  const y = mid(room.y);
  const z = mid(room.z);
  const { x } = room;
  return [
    ...beam([x[0] + 0.03, y, z], [x[1] - 0.05, y, z], 0.03, color),
    ...beam([x[0] + 0.03, y, z], [x[0], room.y[1] - 0.01, z], 0.03, 0x8b9194),
    ...beam([x[1] - 0.05, y, z], [x[1] - 0.01, room.y[1] - 0.01, z - 0.01], 0.035, 0x8b9194, 0.02),
  ];
};
/** Shed antlers, or a whole pair of them, that lie on the ground. */
export const antlers = (room) => {
  const c = 0x5a4630;
  const { x, y, z } = room;
  const A = (a, b, tines) => [
    ...tube(
      a,
      along(a, b, 0.5).map((v, k) => (k === 1 ? v + 0.04 : v)),
      0.035,
      0.028,
      5,
      c,
    ),
    ...tube(
      along(a, b, 0.5).map((v, k) => (k === 1 ? v + 0.04 : v)),
      b,
      0.028,
      0,
      5,
      c,
    ),
    ...tines.flatMap(([p, dx, dy, dz]) => {
      const q = along(a, b, p);
      return tube(q, [q[0] + dx, Math.min(y[1], q[1] + dy), q[2] + dz], 0.022, 0, 4, c);
    }),
  ];
  const low = y[0] + 0.05;
  return [
    ...A(
      [x[0] + 0.45, low, z[1] - 0.05],
      [x[0] + 0.03, y[0] + 0.4, z[0] + 0.12],
      [
        [0.2, -0.05, 0.3, -0.1],
        [0.45, 0.1, 0.35, 0],
        [0.7, 0.05, 0.3, -0.08],
      ],
    ),
    ...A(
      [x[0] + 0.5, low, z[1] - 0.08],
      [x[1] - 0.08, y[1] - 0.05, z[1] - 0.35],
      [
        [0.25, 0.05, 0.3, -0.12],
        [0.5, -0.12, 0.35, 0],
        [0.72, 0.06, 0.35, 0.08],
      ],
    ),
  ];
};
export const patty = (room, color = 0xa9761b) => {
  const at = [mid(room.x), mid(room.z)];
  const r = Math.min(size(room.x), size(room.z)) / 2;
  return [
    ...tube(
      [at[0], room.y[0], at[1]],
      [at[0], room.y[1] - size(room.y) * 0.2, at[1]],
      r,
      r * 0.92,
      9,
      color,
    ),
    ...tube(
      [at[0], room.y[1] - size(room.y) * 0.25, at[1]],
      [at[0], room.y[1], at[1]],
      r * 0.6,
      r * 0.5,
      7,
      mix(color, 0xffc33d, 0.4),
    ),
  ];
};
export const compass = (room, color = 0x55575a) => {
  const x = [room.x[0], room.x[0] + size(room.x) * 0.85];
  return cup(
    {
      x,
      y: [room.y[0], room.y[0] + Math.min(0.03, size(room.y))],
      z: [mid(room.z) - 0.05, mid(room.z) + 0.05],
    },
    color,
    { inner: 0xb3a596 },
  );
};
