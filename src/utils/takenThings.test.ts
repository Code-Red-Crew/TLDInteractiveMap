import { expect, test } from 'vitest';
import { SpotState } from '../enums/SpotState';
import type { SavedRegion } from '../types/gameSave';
import { isLaterInRun, takenThings } from './takenThings';

const spots = (states: Record<string, SpotState>) =>
  new Map(Object.entries(states).map(([id, state]) => [id, { state }]));
const region = (
  outdoors: Record<string, SpotState>,
  indoors: Record<string, Record<string, SpotState>> = {},
): SavedRegion => ({
  wasOutdoors: true,
  spots: spots(outdoors),
  indoors: new Map(Object.entries(indoors).map(([id, states]) => [id, spots(states)])),
  scattered: new Map(),
  unvisited: new Set(),
});
const { Here, Gone, LeftOut, Possible } = SpotState;

test('only what was there and is gone was taken', () => {
  const before = region({ rifle: Here, rope: Here, axe: Gone, tin: LeftOut, bear: Possible });
  const now = region({ rifle: Gone, rope: Here, axe: Gone, tin: LeftOut, bear: Gone, new: Gone });
  expect(takenThings(before, now)).toEqual(['rifle']);
});

test('things in a building are told apart from those of another one', () => {
  const before = region({}, { car: { knife: Here, coat: Here }, hut: { knife: Here } });
  const now = region(
    {},
    { car: { knife: Gone, coat: Here }, hut: { knife: Here }, cave: { bed: Gone } },
  );
  expect(takenThings(before, now)).toEqual(['car/knife']);
});

test('saves are only compared with a later one of the same run', () => {
  const at = (seed: number | undefined, hour: number) => ({
    seed,
    savedAt: new Date(2026, 0, 1, hour),
  });
  expect(isLaterInRun(at(1, 8), at(1, 9))).toBe(true);
  expect(isLaterInRun(at(1, 9), at(1, 8))).toBe(false);
  expect(isLaterInRun(at(1, 8), at(2, 9))).toBe(false);
  expect(isLaterInRun(at(undefined, 8), at(undefined, 9))).toBe(false);
});
