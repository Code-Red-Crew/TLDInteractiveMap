import { expect, test } from 'vitest';
import { WallKind } from '../enums/WallKind';
import { wallCode } from './wallCode';

test('every wall has a number of its own, and none is 0', () => {
  const codes = [0, 63].flatMap((turn) =>
    [WallKind.Outer, WallKind.Between, WallKind.Post, WallKind.Roof].flatMap((kind) =>
      [false, true].map((hangs) => wallCode({ turn, kind, hangs })),
    ),
  );
  expect(new Set(codes).size).toBe(codes.length);
  expect(Math.min(...codes)).toBeGreaterThan(0);
});
