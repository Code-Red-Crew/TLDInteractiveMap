import { along, chance, COLORS, mix, ring, tip, tube } from './kit.mjs';

const BARK = 0x505a6c;
/** The trunk stands on the lower edge of its room, which is under the snow. */
function trunk(room, { thick, to, bark = BARK, sides, snow = true }) {
  const [low, high] = room.y;
  const top = low + (high - low) * to;
  const root = 4;
  return [
    ...(snow
      ? tube([0, low, 0], [0, low + root, 0], thick * 1.35, thick * 1.12, sides, COLORS.snow, {
          ends: false,
        })
      : []),
    ...tube(
      [0, snow ? low + root : low, 0],
      [0, top, 0],
      thick,
      thick * (to > 0.85 ? 0.12 : 0.55),
      sides,
      bark,
    ),
  ];
}
/** Short dead branches around a trunk between two parts of its height. */
function stubs(next, [low, high], count, long, color, thick) {
  return Array.from({ length: count }, (_, i) => {
    const y = low + (high - low) * ((i + next() * 0.7) / count);
    const angle = i * 2.4 + next();
    const reach = long * (1.1 - i / count) * (0.7 + 0.5 * next());
    return tube(
      [0, y, 0],
      [Math.cos(angle) * reach, y + reach * (next() - 0.62) * 0.7, Math.sin(angle) * reach],
      thick,
      0,
      3,
      color,
      { ends: false },
    );
  }).flat();
}

/** A tall conifer of the frozen north: a long bare trunk and a crown under snow. `crown` is where it starts, `full` how thick it stands. */
export function conifer(room, { seed, crown, full = 1, isFar = false, stub = 5 }) {
  const next = chance(seed);
  const [low, high] = room.y;
  const tall = high - low;
  const reach = Math.min(room.x[1] - room.x[0], room.z[1] - room.z[0]) * 0.5;
  const start = low + tall * crown;
  const thick = tall * 0.0165;
  const tree = trunk(room, {
    thick,
    to: isFar ? crown + 0.12 : 0.97,
    sides: isFar ? 3 : 5,
    snow: !isFar,
  });
  const [sides, count] = isFar ? [4, 2] : [6, full > 0.8 ? 6 : 5];
  for (let n = 0; n < count; n++) {
    const part = n / count;
    const from = start + (high - start) * part;
    const to = Math.min(
      high,
      from + ((high - start) / count) * (isFar ? 1.55 : full > 0.8 ? 1.75 : 1.05),
    );
    const wide = reach * full * (1 - part ** 1.25 * 0.86) * (n === 0 && !isFar ? 0.82 : 1);
    const droop = wide * 0.32;
    const low6 = ring(
      sides,
      from,
      (i) => wide * (isFar ? 1 : i % 2 ? 0.66 : 1) * (0.86 + 0.28 * next()),
      next(),
    ).map(([x, y, z], i) => [x, y - (i % 2 ? -droop * 0.4 : droop), z]);
    const tone = mix(0x8aa5b3, COLORS.snowBlue, 0.35 + part * 0.6);
    tree.push(
      ...tip(
        low6,
        [0, n === count - 1 ? high : to, 0],
        () => mix(tone, next() < 0.4 ? COLORS.snow : 0x7f9aa8, next() * 0.7),
        isFar ? null : 0x5d7480,
      ),
    );
  }
  if (!isFar)
    tree.push(
      ...stubs(
        next,
        [low + tall * 0.16, start + tall * 0.05],
        stub,
        reach * 0.55,
        0x474f60,
        thick * 0.2,
      ),
    );
  return tree;
}
/** A dead conifer: a trunk to the top with bare branches, and a little snow on some when `tufts` is more than 0. */
export function deadConifer(
  room,
  { seed, tufts = 0, isFar = false, bark = BARK, branches = 20, from = 0.3, thin = 0.0135 },
) {
  const next = chance(seed);
  const [low, high] = room.y;
  const tall = high - low;
  const thick = tall * thin;
  const reach = Math.min(room.x[1] - room.x[0], room.z[1] - room.z[0]) * 0.5;
  const tree = trunk(room, { thick, to: 1, sides: isFar ? 3 : 5, bark, snow: !isFar });
  tree.push(
    ...stubs(
      next,
      [low + tall * from, high - tall * 0.05],
      isFar ? 6 : branches,
      reach,
      mix(bark, 0x39404e, 0.4),
      thick * 0.42,
    ),
  );
  const caps = isFar ? Math.min(2, tufts) : tufts;
  for (let n = 0; n < caps; n++) {
    const part = n / caps;
    const y = low + tall * (0.52 + 0.42 * part);
    const wide = reach * (0.62 - 0.4 * part);
    tree.push(
      ...tip(
        ring(isFar ? 3 : 5, y - wide * 0.3, (i) => wide * (i % 2 ? 0.55 : 1), next()),
        [0, y + tall * (isFar ? 0.2 : 0.07), 0],
        () => mix(COLORS.snowBlue, 0x7d97a5, next()),
      ),
    );
  }
  return tree;
}
/** A leafless tree whose trunk parts into branches, and those into more. */
export function bareTree(
  room,
  { seed, bark, fork = 0.35, thick, arms = 5, isFar = false, spread = 0.9 },
) {
  const next = chance(seed);
  const [low, high] = room.y;
  const tall = high - low;
  const half = [(room.x[1] - room.x[0]) / 2, (room.z[1] - room.z[0]) / 2];
  const center = [(room.x[0] + room.x[1]) / 2, (room.z[0] + room.z[1]) / 2];
  const sides = isFar ? 3 : 5;
  const root = low + tall * 0.13;
  const split = low + tall * fork;
  const light = mix(bark, COLORS.snow, 0.45);
  const tree = [
    ...tube([0, low, 0], [0, root, 0], thick * 1.4, thick * 1.1, sides, COLORS.snow, {
      ends: false,
    }),
    ...tube([0, root, 0], [0, split, 0], thick, thick * 0.75, sides, bark),
    ...tube(
      [0, split - thick * 0.3, 0],
      [center[0] * 0.5, high, center[1] * 0.5],
      thick * 0.62,
      0,
      sides,
      bark,
      { ends: false },
    ),
  ];
  for (let n = 0; n < arms; n++) {
    const angle = ((n + 0.35 * next()) / arms) * 2 * Math.PI;
    const start = [0, split + tall * 0.06 * (n % 3) - thick * 0.2, 0];
    const end = [
      center[0] + Math.cos(angle) * half[0] * spread,
      split + (high - split) * (0.35 + 0.5 * next()),
      center[1] + Math.sin(angle) * half[1] * spread,
    ];
    const bend = along(start, end, 0.5).map((v, k) => (k === 1 ? v - (end[1] - split) * 0.16 : v));
    tree.push(
      ...tube(start, bend, thick * 0.42, thick * 0.24, isFar ? 3 : 4, bark, { ends: false }),
      ...tube(bend, end, thick * 0.24, 0, 3, mix(bark, light, 0.5), { ends: false }),
    );
    if (!isFar)
      for (const way of [-1, 1]) {
        const twig = angle + way * 0.6;
        const far = Math.hypot(...half) * 0.22;
        tree.push(
          ...tube(
            along(bend, end, 0.35),
            [
              bend[0] + (end[0] - bend[0]) * 0.5 + Math.cos(twig) * far,
              end[1] + far * (way > 0 ? 0.35 : -0.2),
              bend[2] + (end[2] - bend[2]) * 0.5 + Math.sin(twig) * far,
            ],
            thick * 0.12,
            0,
            3,
            light,
            { ends: false },
          ),
        );
      }
  }
  return tree;
}
/** What is left of a tree: a stump, or a trunk that broke off high up. */
export function brokenTree(room, { seed, thick, bark = BARK, cut = 0x7d6d69, arms = 0 }) {
  const next = chance(seed);
  const [low, high] = room.y;
  const tall = high - low;
  const snowTo = low + tall * (tall < 8 ? 0.55 : 0.14);
  const top = high - tall * (tall < 8 ? 0.1 : 0.06);
  const loop = (y, far) => ring(7, y, far, 0.3);
  return [
    ...tube([0, low, 0], [0, snowTo, 0], thick * 1.15, thick, 7, COLORS.snow, { ends: false }),
    ...tube([0, snowTo, 0], [0, top, 0], thick * 0.96, thick * (tall < 8 ? 0.85 : 0.6), 7, bark, {
      face: cut,
    }),
    ...[0, 2, 5].flatMap((i) => {
      const at = loop(top, thick * (tall < 8 ? 0.62 : 0.42))[i];
      return tip(
        ring(3, top - 0.05, thick * 0.2, i, [at[0], at[2]]),
        [at[0], top + (high - top) * (0.6 + 0.4 * next()), at[2]],
        cut,
      );
    }),
    ...Array.from({ length: arms }, (_, i) =>
      tube(
        [0, low + tall * (0.5 + 0.13 * i), 0],
        [
          (i % 2 ? room.x[0] : room.x[1]) * 0.95,
          low + tall * (0.44 + 0.2 * i),
          (i % 2 ? room.z[1] : room.z[0]) * 0.6,
        ],
        thick * 0.3,
        0,
        3,
        bark,
        { ends: false },
      ),
    ).flat(),
  ];
}
/** A fallen conifer. The trunk follows the points, from the root to the top. */
export function fallen(
  points,
  { seed, thick, bark = BARK, branches = 14, long = 3, snowRoot = true },
) {
  const next = chance(seed);
  const last = points.length - 1;
  const at = (part) => {
    const n = Math.min(last - 1, Math.floor(part * last));
    return along(points[n], points[n + 1], part * last - n);
  };
  return [
    ...points
      .slice(1)
      .flatMap((p, i) =>
        tube(
          points[i],
          p,
          thick * (1 - (i / last) * 0.9),
          i === last - 1 ? 0 : thick * (1 - ((i + 1) / last) * 0.9),
          5,
          i === 0 && snowRoot ? COLORS.snow : bark,
          { ends: i === 0 },
        ),
      ),
    ...Array.from({ length: branches }, (_, i) => {
      const part = 0.38 + (0.56 * i) / branches;
      const p = at(part);
      const angle = i * 2.4 + next();
      const reach = long * (1.25 - part) * (0.7 + 0.6 * next());
      return tube(
        p,
        [
          p[0] + Math.cos(angle) * reach,
          p[1] + Math.abs(Math.sin(angle * 1.7)) * reach * 0.6,
          p[2] + Math.sin(angle) * reach,
        ],
        thick * 0.16,
        0,
        3,
        mix(bark, 0x39404e, 0.4),
        { ends: false },
      );
    }).flat(),
  ];
}
/** A trunk over a gap, with stumps of branches all round and snow along its top. */
export function crossingLog(
  points,
  { seed, thick, tip, up = [0, 1, 0], bark = BARK, stumps = 16 },
) {
  const next = chance(seed);
  const last = points.length - 1;
  const far = (part) => thick + (tip - thick) * part;
  const at = (part) => {
    const n = Math.min(last - 1, Math.floor(part * last));
    return along(points[n], points[n + 1], part * last - n);
  };
  const lifted = (p, by) => p.map((v, k) => v + up[k] * by);
  return [
    ...points
      .slice(1)
      .flatMap((p, i) =>
        tube(points[i], p, far(i / last), far((i + 1) / last), 8, bark, { face: 0x7a6c62 }),
      ),
    ...points.slice(1).flatMap((p, i) => {
      const [a, b] = [i / last, (i + 1) / last];
      return tube(
        lifted(points[i], far(a) * 0.55),
        lifted(p, far(b) * 0.55),
        far(a) * 0.62,
        far(b) * 0.62,
        6,
        COLORS.snowBlue,
      );
    }),
    ...Array.from({ length: stumps }, (_, i) => {
      const part = 0.28 + (0.66 * i) / stumps;
      const p = at(part);
      const angle = i * 2.4 + next();
      const r = far(part);
      const reach = r + 0.5 + next() * 0.9;
      const way = [Math.cos(angle), Math.sin(angle)];
      const to = along(points[0], points[last], Math.min(1, part + 0.03));
      const base = along(points[0], points[last], part);
      return tube(
        p,
        [
          p[0] + (to[0] - base[0]),
          p[1] + (to[1] - base[1]) + way[1] * reach,
          p[2] + (to[2] - base[2]) + way[0] * reach,
        ],
        0.13,
        0.07,
        4,
        mix(bark, 0x39404e, 0.4),
        { ends: false },
      );
    }).flat(),
  ];
}
