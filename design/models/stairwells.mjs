// A stairwell drawn by hand: storeys above each other, each with a flight to a landing in between and one back beside it.
// `at` is the middle of the lower landing and `far` that of the landing in between, both [x, z] in metres; `base` is the height of the floor.

const LANDING = 0x8c8c87;
const STEP = [0x827d78, 0x78736e];
const SIDE = 0x5f5f5a;
const RAIL = 0xa0823c;

const HALF = { along: 1.7, across: 2 }; // Of a landing.
const STEPS = 13; // Of a flight.
const RAIL_HEIGHT = 1;

export function stairwell({ at, far, base, storey, storeys }) {
  const long = Math.hypot(far[0] - at[0], far[1] - at[1]);
  const u = [(far[0] - at[0]) / long, (far[1] - at[1]) / long];
  const v = [-u[1], u[0]];
  const point = (t, s, y) => [at[0] + u[0] * t + v[0] * s, base + y, at[1] + u[1] * t + v[1] * s];
  const made = [];
  /** A box from `t0` to `t1` along, `s0` to `s1` across; its lower and upper side can rise from one end to the other. */
  const box = ([t0, t1], [s0, s1], [low0, low1], [high0, high1], top, side = SIDE) => {
    const c = [
      point(t0, s0, low0),
      point(t1, s0, low1),
      point(t1, s1, low1),
      point(t0, s1, low0),
      point(t0, s0, high0),
      point(t1, s0, high1),
      point(t1, s1, high1),
      point(t0, s1, high0),
    ];
    const middle = [0, 1, 2].map((k) => c.reduce((sum, p) => sum + p[k], 0) / 8);
    for (const [color, ...q] of [
      [top, 4, 5, 6, 7],
      [side, 0, 1, 2, 3],
      [side, 0, 1, 5, 4],
      [side, 1, 2, 6, 5],
      [side, 2, 3, 7, 6],
      [side, 3, 0, 4, 7],
    ]) {
      for (const t of [
        [q[0], q[1], q[2]],
        [q[0], q[2], q[3]],
      ].map((three) => three.map((i) => c[i]))) {
        const [a, b] = [1, 2].map((i) => t[i].map((w, k) => w - t[0][k]));
        const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        const out = n.reduce((sum, w, k) => sum + w * (t[0][k] - middle[k]), 0) >= 0;
        made.push({ color, p: out ? t : [t[0], t[2], t[1]] });
      }
    }
  };
  const [start, end] = [HALF.along, long - HALF.along];
  const flight = ([from, to], [s0, s1], [low, high]) => {
    const [run, rise] = [(to - from) / STEPS, (high - low) / STEPS];
    for (let i = 0; i < STEPS; i++) {
      const y = low + rise * (i + 1);
      box(
        [from + run * i, from + run * (i + 1)].sort((a, b) => a - b),
        [s0, s1],
        [y - 0.3, y - 0.3],
        [y, y],
        STEP[i % STEP.length],
      );
    }
    for (const s of [s0 + 0.04, s1 - 0.04]) {
      const ends = from < to ? [low, high] : [high, low];
      box(
        [Math.min(from, to), Math.max(from, to)],
        [s - 0.03, s + 0.03],
        ends.map((y) => y + RAIL_HEIGHT),
        ends.map((y) => y + RAIL_HEIGHT + 0.06),
        RAIL,
        RAIL,
      );
      for (let i = 0; i <= 3; i++) {
        const t = from + ((to - from) * i) / 3;
        const y = low + ((high - low) * i) / 3;
        box(
          [t - 0.03, t + 0.03],
          [s - 0.03, s + 0.03],
          [y, y],
          [y + RAIL_HEIGHT, y + RAIL_HEIGHT],
          RAIL,
          RAIL,
        );
      }
    }
  };
  const landing = (t, y) => {
    box(
      [t - HALF.along, t + HALF.along],
      [-HALF.across, HALF.across],
      [y - 0.25, y - 0.25],
      [y, y],
      LANDING,
    );
    // Posts carry it down to the floor.
    for (const [a, b] of [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1],
    ]) {
      const [p, q] = [t + a * (HALF.along - 0.1), b * (HALF.across - 0.1)];
      box([p - 0.08, p + 0.08], [q - 0.08, q + 0.08], [0, 0], [y - 0.25, y - 0.25], SIDE);
    }
  };
  box(
    [-HALF.along, long + HALF.along],
    [-HALF.across, HALF.across],
    [-0.3, -0.3],
    [0.02, 0.02],
    LANDING,
  );
  for (let i = 0; i < storeys; i++) {
    const low = storey * i;
    flight([start, end], [-HALF.across, -0.1], [low, low + storey / 2]);
    landing(long, low + storey / 2);
    flight([end, start], [0.1, HALF.across], [low + storey / 2, low + storey]);
    landing(0, low + storey);
  }
  return made;
}
