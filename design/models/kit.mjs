// Pieces that our own 3D models are put together from. Metres: x and z level, y up.
// A model is a list of triangles {p: [three corners], color}, counterclockwise as seen from outside.
// Every maker gets the room that its thing takes, {x: [from, to], y: [from, to], z: [from, to]}, and fills it.

const sub = (a, b) => a.map((v, k) => v - b[k]);
const add = (a, b, times = 1) => a.map((v, k) => v + b[k] * times);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => {
  const long = Math.hypot(...a) || 1;
  return a.map((v) => v / long);
};
const middle = (list) => [0, 1, 2].map((k) => list.reduce((sum, p) => sum + p[k], 0) / list.length);
export const along = (a, b, part) => a.map((v, k) => v + (b[k] - v) * part);
/** Whole steps that fit between two numbers, at least one: [from, to] of each. */
export const steps = (from, to, size) => {
  const count = Math.max(1, Math.round(Math.abs(to - from) / size));
  return Array.from({ length: count }, (_, i) => [
    from + ((to - from) * i) / count,
    from + ((to - from) * (i + 1)) / count,
  ]);
};
export const mid = ([from, to]) => (from + to) / 2;
export const size = ([from, to]) => to - from;

export const COLORS = {
  snow: 0xc9d9e0,
  snowBlue: 0xa9c4d0,
  dark: 0x34383b,
  metal: 0x6b7172,
  glass: 0x54707f,
  black: 0x23292c,
  wood: 0x6f5a4c,
  woodDark: 0x564a42,
  dock: 0x9a6b56,
  plank: 0x8b7a68,
  rust: 0x5a3b39,
  log: 0x515b6b,
  rock: 0x6c6b6c,
  rockDark: 0x3a3837,
};
export const mix = (a, b, part) =>
  [16, 8, 0].reduce(
    (sum, shift) =>
      sum + (Math.round(((a >> shift) & 255) * (1 - part) + ((b >> shift) & 255) * part) << shift),
    0,
  );

/** Numbers from 0 to 1 that look like chance and are always the same for a seed. */
export function chance(seed) {
  let state = Math.imul(seed + 7, 2654435761) >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

/** A flat side with any number of corners. It looks away from `inside`. */
export function side(color, corners, inside) {
  const normal = cross(sub(corners[1], corners[0]), sub(corners[2], corners[0]));
  const loop = dot(normal, sub(middle(corners), inside)) < 0 ? [...corners].reverse() : corners;
  return loop.slice(2).map((corner, i) => ({ color, p: [loop[0], loop[i + 1], corner] }));
}
/** Between two rings of as many corners: the sides, and a lid and a bottom where a colour is given. */
export function between(low, high, { sides, lid = sides, bottom = sides }) {
  const inside = middle([...low, ...high]);
  return [
    ...low.flatMap((corner, i) =>
      side(
        sides,
        [corner, low[(i + 1) % low.length], high[(i + 1) % high.length], high[i]],
        inside,
      ),
    ),
    ...(lid === null ? [] : side(lid, high, inside)),
    ...(bottom === null ? [] : side(bottom, low, inside)),
  ];
}
const square = ([x0, x1], [z0, z1], y) => [
  [x0, y, z0],
  [x1, y, z0],
  [x1, y, z1],
  [x0, y, z1],
];
/** A block from edge to edge. `top` says where its upper edges are when they are not over the lower ones. */
export const block = (x, y, z, color, { top = {}, lid = color } = {}) =>
  between(square(x, z, y[0]), square(top.x ?? x, top.z ?? z, y[1]), { sides: color, lid });

/** A frame across the line from a to b: two directions at right angles to it, the second as upright as it can be. */
function across(a, b) {
  const way = unit(sub(b, a));
  const level = Math.abs(way[1]) > 0.98 ? [1, 0, 0] : unit(cross([0, 1, 0], way));
  return [level, unit(cross(way, level))];
}
/** A square bar from a to b. */
export function beam(a, b, wide, color, high = wide) {
  const [u, v] = across(a, b);
  const end = (at) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([s, t]) => add(add(at, u, (s * wide) / 2), v, (t * high) / 2));
  return between(end(a), end(b), { sides: color });
}
/** A round bar from a to b, which may get thinner. A radius of 0 makes a tip. */
export function tube(a, b, from, to, sides, color, { face = color, turn = 0.5, ends = true } = {}) {
  const [u, v] = across(a, b);
  const loop = (at, radius) =>
    Array.from({ length: sides }, (_, i) => {
      const angle = ((i + turn) / sides) * 2 * Math.PI;
      return add(add(at, u, Math.cos(angle) * radius), v, Math.sin(angle) * radius);
    });
  const low = loop(a, from);
  if (to === 0) return tip(low, b, color, ends ? face : null);
  return between(low, loop(b, to), {
    sides: color,
    lid: ends ? face : null,
    bottom: ends ? face : null,
  });
}
/** A point over a ring. */
export function tip(low, point, color, bottom = null) {
  const inside = middle([...low, point]);
  return [
    ...low.flatMap((corner, i) =>
      side(
        typeof color === 'function' ? color(i) : color,
        [corner, low[(i + 1) % low.length], point],
        inside,
      ),
    ),
    ...(bottom === null ? [] : side(bottom, low, inside)),
  ];
}
/** A ring of corners around the upright axis. `far` gives the distance of each. */
export const ring = (sides, y, far, turn = 0, [x, z] = [0, 0]) =>
  Array.from({ length: sides }, (_, i) => {
    const angle = ((i + turn) / sides) * 2 * Math.PI;
    const distance = typeof far === 'function' ? far(i) : far;
    return [x + Math.cos(angle) * distance, y, z + Math.sin(angle) * distance];
  });

/** A slab along x whose cross-section runs from [z, y] to [z, y], as the side of a roof. */
export function plate([x0, x1], [za, ya], [zb, yb], thick, color, lid = color) {
  const at = (up) => [
    [x0, ya + up, za],
    [x1, ya + up, za],
    [x1, yb + up, zb],
    [x0, yb + up, zb],
  ];
  return between(at(0), at(thick), { sides: color, lid });
}
/** A flat upright wall with any outline: corners are [along, y]; `axis` is the one that it stands across. */
export function wall(axis, [from, to], outline, color, back = color) {
  const at = (far) => outline.map(([u, y]) => (axis === 'x' ? [far, y, u] : [u, y, far]));
  return between(at(from), at(to), { sides: color, lid: color, bottom: back });
}
/** Something flat on a wall: `face` is {axis, at, way}, and it sticks out by `out`. */
export function onWall({ axis, at, way }, u, y, out, color) {
  const depth = way > 0 ? [at - 0.02, at + out] : [at - out, at + 0.02];
  return axis === 'x' ? block(depth, y, u, color) : block(u, y, depth, color);
}
export function pane(
  face,
  u,
  y,
  [wide, high],
  { frame = COLORS.woodDark, glass = COLORS.glass, shutters, cross: bar = true } = {},
) {
  const w = wide / 2;
  const h = high / 2;
  return [
    ...onWall(face, [u - w, u + w], [y - h, y + h], 0.05, frame),
    ...onWall(face, [u - w + 0.09, u + w - 0.09], [y - h + 0.09, y + h - 0.09], 0.075, glass),
    ...(bar ? onWall(face, [u - w + 0.05, u + w - 0.05], [y - 0.03, y + 0.03], 0.1, frame) : []),
    ...(shutters === undefined
      ? []
      : [-1, 1].flatMap((s) =>
          onWall(
            face,
            [u + s * (w + 0.2) - 0.18, u + s * (w + 0.2) + 0.18],
            [y - h - 0.05, y + h + 0.05],
            0.07,
            shutters,
          ),
        )),
  ];
}
export function door(
  face,
  u,
  y,
  { frame = COLORS.woodDark, leaf = COLORS.wood, wide = 0.95, high = 2.05 } = {},
) {
  const w = wide / 2;
  return [
    ...onWall(face, [u - w - 0.1, u + w + 0.1], [y, y + high + 0.1], 0.06, frame),
    ...onWall(face, [u - w, u + w], [y + 0.03, y + high], 0.1, leaf),
    ...onWall(face, [u + w - 0.18, u + w - 0.08], [y + 0.98, y + 1.08], 0.16, COLORS.dark),
  ];
}
/** Posts with a bar over them from a to b, which may climb. `snow` lies on the bar. */
export function rail(
  a,
  b,
  high,
  color,
  { every = 1.3, thick = 0.08, bars = [1, 0.45], snow, post = thick } = {},
) {
  const count = Math.max(1, Math.round(Math.hypot(...sub(b, a)) / every));
  const up = (p, part) => [p[0], p[1] + high * part, p[2]];
  return [
    ...Array.from({ length: count + 1 }, (_, i) => along(a, b, i / count)).flatMap((p) =>
      beam(p, up(p, 1), post, color),
    ),
    ...bars.flatMap((part) => beam(up(a, part), up(b, part), thick, color)),
    ...(snow === undefined
      ? []
      : beam(
          along(up(a, 1), up(b, 1), 0.08).map((v, k) => (k === 1 ? v + thick * 0.8 : v)),
          along(up(a, 1), up(b, 1), 0.8).map((v, k) => (k === 1 ? v + thick * 0.8 : v)),
          thick * 1.5,
          snow,
          thick,
        )),
  ];
}
/** Treads between two side boards, from the lower a to the upper b. */
export function stairs(a, b, wide, color, { rise = 0.28, tread = color, sides = true } = {}) {
  const count = Math.max(2, Math.round((b[1] - a[1]) / rise));
  const way = unit([b[0] - a[0], 0, b[2] - a[2]]);
  const out = [way[2], 0, -way[0]];
  const deep = Math.max(0.18, (Math.hypot(b[0] - a[0], b[2] - a[2]) / count) * 0.7);
  return [
    ...Array.from({ length: count }, (_, i) => along(a, b, (i + 0.5) / count)).flatMap((p) =>
      beam(add(p, out, -wide / 2 + 0.04), add(p, out, wide / 2 - 0.04), deep, tread, 0.07),
    ),
    ...(sides
      ? [-1, 1].flatMap((s) =>
          beam(add(a, out, (s * wide) / 2), add(b, out, (s * wide) / 2), 0.07, color, 0.2),
        )
      : []),
  ];
}
/** Bars that cross each other in the panels between two lines, as in a mast or a bridge. */
export function lattice([a, b], [c, d], count, thick, color, { both = true, rungs = true } = {}) {
  return Array.from({ length: count }, (_, i) => i).flatMap((i) => {
    const [p, q] = [i / count, (i + 1) / count];
    return [
      ...(rungs ? beam(along(a, b, p), along(c, d, p), thick, color) : []),
      ...(both || i % 2 === 0 ? beam(along(a, b, p), along(c, d, q), thick, color) : []),
      ...(both || i % 2 === 1 ? beam(along(c, d, p), along(a, b, q), thick, color) : []),
    ];
  });
}

const turned = ([x, y, z], quarter) =>
  [
    [x, y, z],
    [z, y, -x],
    [-x, y, -z],
    [-z, y, x],
  ][((quarter % 4) + 4) % 4];
/** Makes something in a frame that is turned by quarters, so that a maker with its front at +z can look another way: 1 is +x, 2 is -z, 3 is -x. */
export function facing(quarter, room, make) {
  const corners = [0, 1].flatMap((i) =>
    [0, 1].map((j) => turned([room.x[i], 0, room.z[j]], -quarter)),
  );
  const span = (k) => [
    Math.min(...corners.map((c) => c[k])),
    Math.max(...corners.map((c) => c[k])),
  ];
  return make({ x: span(0), y: room.y, z: span(2) }).map(({ color, p }) => ({
    color,
    p: p.map((corner) => turned(corner, quarter)),
  }));
}
export const moved = (model, by) =>
  model.map(({ color, p }) => ({ color, p: p.map((corner) => add(corner, by)) }));
/** Leans a model by an angle about a level axis ('x' or 'z') through a point. */
export const leaning = (model, axis, angle, [x, y, z] = [0, 0, 0]) => {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  return model.map(({ color, p }) => ({
    color,
    p: p.map(([a, b, d]) =>
      axis === 'x'
        ? [a, y + (b - y) * c - (d - z) * s, z + (b - y) * s + (d - z) * c]
        : [x + (a - x) * c - (b - y) * s, y + (a - x) * s + (b - y) * c, d],
    ),
  }));
};
export const swung = (model, angle, [x, z] = [0, 0]) => {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  return model.map(({ color, p }) => ({
    color,
    p: p.map(([a, b, d]) => [x + (a - x) * c + (d - z) * s, b, z - (a - x) * s + (d - z) * c]),
  }));
};
/** Stretches a finished model so that it fills a room exactly. */
export function fitted(model, room) {
  const spans = [room.x, room.y, room.z].map((to, k) => {
    let from = [Infinity, -Infinity];
    for (const { p } of model)
      for (const c of p) from = [Math.min(from[0], c[k]), Math.max(from[1], c[k])];
    return { from, to };
  });
  return model.map(({ color, p }) => ({
    color,
    p: p.map((c) =>
      c.map((v, k) => {
        const { from, to } = spans[k];
        return size(from) < 1e-6 ? mid(to) : to[0] + ((v - from[0]) / size(from)) * size(to);
      }),
    ),
  }));
}

/** The mirror image across the middle of a room along one direction (0 is x, 2 is z). */
export function mirrored(model, room, k = 2) {
  const sum = k === 0 ? room.x[0] + room.x[1] : room.z[0] + room.z[1];
  return model.map(({ color, p }) => ({
    color,
    p: [p[0], p[2], p[1]].map((c) => c.map((v, i) => (i === k ? sum - v : v))),
  }));
}
