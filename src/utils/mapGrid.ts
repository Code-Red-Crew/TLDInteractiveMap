import { GRID_LETTERS, GRID_TICK_PART } from '../constants/labels';
import type { Point, Size } from '../types/geometry';

type Side = 'top' | 'bottom' | 'left' | 'right';

export interface GridLabel extends Point {
  text: string;
  side: Side;
}

/** The letters and numbers around a map, and the marks between them, in image pixels. */
export function mapGrid({ width, height }: Size): {
  labels: GridLabel[];
  ticks: [Point, Point][];
} {
  const cell = width / GRID_LETTERS.length;
  const rows = Math.max(1, Math.round(height / cell));
  const rowHeight = height / rows;
  const tick = cell * GRID_TICK_PART;
  const columns = [...GRID_LETTERS].map((_, index) => index);

  const labels = [
    ...columns.flatMap((column): GridLabel[] => {
      const text = GRID_LETTERS.charAt(column);
      const x = (column + 0.5) * cell;
      return [
        { text, side: 'top', x, y: 0 },
        { text, side: 'bottom', x, y: height },
      ];
    }),
    ...Array.from({ length: rows }, (_, row): GridLabel[] => {
      const text = String(row + 1);
      const y = (row + 0.5) * rowHeight;
      return [
        { text, side: 'left', x: 0, y },
        { text, side: 'right', x: width, y },
      ];
    }).flat(),
  ];

  const ticks = [
    ...columns.slice(1).flatMap((column): [Point, Point][] => {
      const x = column * cell;
      return [
        [
          { x, y: 0 },
          { x, y: -tick },
        ],
        [
          { x, y: height },
          { x, y: height + tick },
        ],
      ];
    }),
    ...Array.from({ length: rows - 1 }, (_, row): [Point, Point][] => {
      const y = (row + 1) * rowHeight;
      return [
        [
          { x: 0, y },
          { x: -tick, y },
        ],
        [
          { x: width, y },
          { x: width + tick, y },
        ],
      ];
    }).flat(),
  ];
  return { labels, ticks };
}
