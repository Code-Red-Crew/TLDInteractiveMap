// Footbridges of the mines, drawn by hand: boards across two beams, with rails of rope, and for a hanging one the chains it hangs from.
// All in metres. `from` and `to` are [x, y, z] of the boards at both ends.

const BOARDS = [0x826e55, 0x8c785f, 0x78644b];
const BEAM = 0x5f5041;
const ROPE = 0xa08c69;
const CHAIN = 0x55555a;

const BOARD = { wide: 0.42, gap: 0.08, thick: 0.07 };
const RAIL = 1; // How high the rope is over the boards.
const HANGS = 3.6; // How far over the boards the chains end, where the ceiling of the cave would be.
const POSTS = 3.5; // From one post or chain to the next, at most.

const add = (a, b) => a.map((v, k) => v + b[k]);
const times = (a, by) => a.map((v) => v * by);
const chance = (n) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;

/** A straight piece from `a` to `b`. `side` points across it and `up` upwards, both half as long as it is thick that way. */
function piece(a, b, side, up, color) {
  const ring = (at) => [
    add(add(at, side), up),
    add(add(at, side), times(up, -1)),
    add(add(at, times(side, -1)), times(up, -1)),
    add(add(at, times(side, -1)), up),
  ];
  const [p, q] = [ring(a), ring(b)];
  const middle = times(add(a, b), 0.5);
  const cross = (u, v) => [
    u[1] * v[2] - u[2] * v[1],
    u[2] * v[0] - u[0] * v[2],
    u[0] * v[1] - u[1] * v[0],
  ];
  const less = (u, v) => u.map((w, k) => w - v[k]);
  const quad = (...c) =>
    [
      [c[0], c[1], c[2]],
      [c[0], c[2], c[3]],
    ].map((t) => {
      const n = cross(less(t[1], t[0]), less(t[2], t[0]));
      const out = less(times(add(add(t[0], t[1]), t[2]), 1 / 3), middle);
      return {
        color,
        p: n.reduce((sum, v, k) => sum + v * out[k], 0) >= 0 ? t : [t[0], t[2], t[1]],
      };
    });
  return [
    ...[0, 1, 2, 3].flatMap((i) => quad(p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i])),
    ...quad(...p),
    ...quad(...q),
  ];
}

/** `half` is half as wide as the boards are long. `isHanging` for one that hangs from chains; the others have posts. */
export function footbridge({ from, to, half, isHanging = false }) {
  const flat = Math.hypot(to[0] - from[0], to[2] - from[2]);
  const along = [(to[0] - from[0]) / flat, 0, (to[2] - from[2]) / flat];
  const across = [-along[2], 0, along[0]];
  const at = (far, side, up) =>
    [0, 1, 2].map(
      (k) => from[k] + ((to[k] - from[k]) * far) / flat + across[k] * side + (k === 1 ? up : 0),
    );
  const made = [];
  const boards = Math.floor(flat / (BOARD.wide + BOARD.gap));
  for (let i = 0; i < boards; i++) {
    const far = ((i + 0.5) * flat) / boards;
    const slip = (chance(i) - 0.5) * 0.12;
    made.push(
      ...piece(
        at(far, slip - half, -BOARD.thick / 2),
        at(far, slip + half, -BOARD.thick / 2),
        times(along, BOARD.wide / 2),
        [0, BOARD.thick / 2, 0],
        BOARDS[i % BOARDS.length],
      ),
    );
  }
  const parts = Math.ceil(flat / POSTS);
  for (const side of [-half * 0.85, half * 0.85]) {
    made.push(
      ...piece(at(0, side, -0.17), at(flat, side, -0.17), times(across, 0.07), [0, 0.1, 0], BEAM),
    );
    for (let i = 0; i <= parts; i++) {
      const far = Math.min(flat - 0.1, Math.max(0.1, (i * flat) / parts));
      const [thick, color, top] = isHanging ? [0.03, CHAIN, HANGS] : [0.06, BEAM, RAIL + 0.1];
      made.push(
        ...piece(
          at(far, side, -0.1),
          at(far, side, top),
          times(along, thick),
          times(across, thick),
          color,
        ),
      );
      if (i === parts) continue;
      // The rope hangs a little between them.
      const next = ((i + 1) * flat) / parts;
      const low = at((far + next) / 2, side, RAIL - 0.12);
      made.push(
        ...piece(at(far, side, RAIL), low, times(across, 0.03), [0, 0.03, 0], ROPE),
        ...piece(low, at(next, side, RAIL), times(across, 0.03), [0, 0.03, 0], ROPE),
      );
    }
  }
  return made;
}
