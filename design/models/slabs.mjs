// Walls of concrete slabs in caves, drawn by hand: a plain slab in squares, of which only those are there that are seen, so that no end sticks out of the rock.
// `low` and `high` are the corners of the slab in its own axes, `place` puts a point of them into the cave, and `isSeen` tells for a point of the cave whether it is there.

const SIDE = 0x6e6e6e;
const EDGE = 0x828282;
const SQUARE = 0.5;

export function slab({ low, high, place, isSeen }) {
  const sizes = [0, 1, 2].map((k) => high[k] - low[k]);
  const thin = sizes.indexOf(Math.min(...sizes));
  const [u, v] = [0, 1, 2].filter((k) => k !== thin);
  const [across, along] = [u, v].map((k) => Math.max(1, Math.round(sizes[k] / SQUARE)));
  const point = (i, j, t) => {
    const p = [0, 0, 0];
    p[thin] = t;
    p[u] = low[u] + (sizes[u] * i) / across;
    p[v] = low[v] + (sizes[v] * j) / along;
    return place(p);
  };
  const middle = (low[thin] + high[thin]) / 2;
  const seen = Array.from({ length: across }, (_, i) =>
    Array.from({ length: along }, (__, j) => isSeen(...point(i + 0.5, j + 0.5, middle))),
  );
  const less = (a, b) => a.map((w, k) => w - b[k]);
  const quad = (color, inner, ...c) =>
    [
      [c[0], c[1], c[2]],
      [c[0], c[2], c[3]],
    ].map((t) => {
      const [a, b] = [less(t[1], t[0]), less(t[2], t[0])];
      const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const out = less(
        t[0].map((w, k) => (w + t[1][k] + t[2][k]) / 3),
        inner,
      );
      return {
        color,
        p: n.reduce((sum, w, k) => sum + w * out[k], 0) >= 0 ? t : [t[0], t[2], t[1]],
      };
    });
  const made = [];
  const [front, back] = [low[thin], high[thin]];
  for (let i = 0; i < across; i++) {
    // Squares above each other become one long piece.
    for (let j = 0; j < along; j++) {
      if (!seen[i][j]) continue;
      let end = j + 1;
      while (end < along && seen[i][end]) end++;
      const inner = point(i + 0.5, (j + end) / 2, middle);
      for (const t of [front, back])
        made.push(
          ...quad(
            SIDE,
            inner,
            point(i, j, t),
            point(i + 1, j, t),
            point(i + 1, end, t),
            point(i, end, t),
          ),
        );
      for (const row of [j, end])
        made.push(
          ...quad(
            EDGE,
            inner,
            point(i, row, front),
            point(i + 1, row, front),
            point(i + 1, row, back),
            point(i, row, back),
          ),
        );
      for (const [column, beside] of [
        [i, i - 1],
        [i + 1, i + 1],
      ])
        for (let k = j; k < end; k++)
          if (!seen[beside]?.[k])
            made.push(
              ...quad(
                EDGE,
                inner,
                point(column, k, front),
                point(column, k + 1, front),
                point(column, k + 1, back),
                point(column, k, back),
              ),
            );
      j = end;
    }
  }
  return made;
}
