import { expect, test } from 'vitest';
import type { MarkerRandom } from '../data/schema';
import { RandomKind } from '../enums/RandomKind';
import { SurvivalMode } from '../enums/SurvivalMode';
import { chanceCounts, randomCounts } from './randomCounts';

const { Pilgrim, Voyageur, Stalker, Interloper, Misery } = SurvivalMode;

test('one count for every known mode needs no mode names', () => {
  const random: MarkerRandom = {
    kind: RandomKind.Spots,
    of: 3,
    counts: { [Pilgrim]: 1, [Voyageur]: 1, [Stalker]: 1, [Interloper]: 1 },
  };
  expect(randomCounts(random)).toEqual({ counts: [{ count: 1, modes: [] }], unknown: [Misery] });
});

test('groups modes that share a count, in mode order', () => {
  const random: MarkerRandom = {
    kind: RandomKind.Spots,
    of: 24,
    counts: { [Pilgrim]: 18, [Voyageur]: 12, [Stalker]: 12, [Interloper]: 5 },
  };
  expect(randomCounts(random).counts).toEqual([
    { count: 18, modes: [Pilgrim] },
    { count: 12, modes: [Voyageur, Stalker] },
    { count: 5, modes: [Interloper] },
  ]);
});

test("only looks at the marker's own modes", () => {
  const random: MarkerRandom = {
    kind: RandomKind.Layouts,
    of: 3,
    counts: { [Pilgrim]: 2, [Interloper]: 1 },
    in: 1,
  };
  expect(randomCounts(random, [Interloper, Misery])).toEqual({
    counts: [{ count: 1, modes: [] }],
    unknown: [Misery],
  });
});

test('groups the modes that share a chance', () => {
  expect(chanceCounts(16)).toEqual([{ count: 16, modes: [] }]);
  const chance = { [Pilgrim]: 40, [Interloper]: 4, [Misery]: 4 };
  expect(chanceCounts(chance, [Pilgrim, Interloper, Misery])).toEqual([
    { count: 40, modes: [Pilgrim] },
    { count: 4, modes: [Interloper, Misery] },
  ]);
  expect(chanceCounts({ [Stalker]: 24 }, [Stalker])).toEqual([{ count: 24, modes: [] }]);
});
