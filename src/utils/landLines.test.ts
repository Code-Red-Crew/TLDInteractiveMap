import { expect, test } from 'vitest';
import { AREA_POINTS, LINE_CLEARANCE, LINE_STEP } from '../constants/terrain';
import { readLand } from './land';
import { circlePoints, lineOnLand } from './landLines';

const land = readLand(
  { metresPerPixel: 1, columns: 2, rows: 2, heightStep: 1, heights: [0, 100, 0, 100] },
  { width: 100, height: 100 },
);

test('a line follows the slope between its points, from one end to the other', () => {
  const line = lineOnLand(
    [
      { x: 0, y: 50 },
      { x: 100, y: 50 },
    ],
    land,
  );
  expect(line).toHaveLength(Math.ceil(100 / LINE_STEP) + 1);
  expect(line[0]).toEqual({ x: 0, y: LINE_CLEARANCE, z: 50 });
  expect(line.at(-1)).toEqual({ x: 100, y: 100 + LINE_CLEARANCE, z: 50 });
  for (const { x, y } of line) expect(y).toBeCloseTo(x + LINE_CLEARANCE);
});

test('a circle is closed', () => {
  const points = circlePoints({ x: 10, y: 20, radius: 5 });
  expect(points).toHaveLength(AREA_POINTS + 1);
  expect(points.at(-1)?.x).toBeCloseTo(points[0]?.x ?? 0);
  for (const { x, y } of points) expect(Math.hypot(x - 10, y - 20)).toBeCloseTo(5);
});
