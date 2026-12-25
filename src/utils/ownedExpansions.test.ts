import { expect, test } from 'vitest';
import { Expansion } from '../enums/Expansion';
import { ownedExpansions } from './ownedExpansions';

test('has the expansions that are switched on, each by its own setting', () => {
  expect(ownedExpansions({ showExpansion: true, showIronRoad: true })).toEqual(
    new Set(Object.values(Expansion)),
  );
  expect(ownedExpansions({ showExpansion: false, showIronRoad: true })).toEqual(
    new Set([Expansion.IronRoad]),
  );
});
