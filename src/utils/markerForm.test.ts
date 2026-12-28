import { expect, test } from 'vitest';
import type { Marker } from '../data/schema';
import { MarkerType } from '../enums/MarkerType';
import { SurvivalMode } from '../enums/SurvivalMode';
import { changeBetween, withMarkerChange } from './markerChanges';
import { formOf, markerOfForm, typedNumber } from './markerForm';

const marker: Marker = {
  id: 'old-cabin',
  type: MarkerType.Building,
  name: 'Old cabin',
  modes: [SurvivalMode.Pilgrim],
  chance: 40,
  loot: 'cabin-loot',
  x: 10,
  y: 20,
};

test('a form that is not touched gives the same marker back', () => {
  expect(markerOfForm(marker, formOf(marker))).toEqual({ marker });
});

test('a form can change every field, and leaves out what says nothing', () => {
  const form = {
    ...formOf(marker),
    name: '  New cabin ',
    modes: new Set(Object.values(SurvivalMode)),
    more: '{ "chance": 5 }',
  };
  expect(markerOfForm(marker, form)).toEqual({
    marker: {
      id: 'old-cabin',
      type: MarkerType.Building,
      name: 'New cabin',
      chance: 5,
      x: 10,
      y: 20,
    },
  });
});

test('says what is wrong with a form', () => {
  const problemsOf = (change: object) => {
    const result = markerOfForm(marker, { ...formOf(marker), ...change });
    return 'problems' in result ? result.problems.join() : '';
  };
  expect(problemsOf({ name: ' ' })).toMatch(/^name: /);
  expect(problemsOf({ modes: new Set() })).toMatch(/^modes: /);
  expect(problemsOf({ more: '{ "chance": 500 }' })).toMatch(/^chance: /);
  expect(problemsOf({ more: '{ "colour": 1 }' })).toContain('colour');
  expect(problemsOf({ more: '{ no json' })).not.toBe('');
  // The place of a marker is not changed by its data.
  const moved = markerOfForm(marker, { ...formOf(marker), more: '{ "x": 99, "id": "other" }' });
  expect(moved).toMatchObject({ marker: { id: 'old-cabin', x: 10 } });
});

test('only what was changed is kept, so that an export can change the rest', () => {
  const edited = { ...marker, name: 'New cabin', loot: undefined };
  const change = changeBetween(marker, edited);
  expect(change).toEqual({ set: { name: 'New cabin' }, unset: ['loot'] });
  const exportedAgain = { ...marker, chance: 60, x: 11 };
  expect(withMarkerChange(exportedAgain, change)).toEqual({
    ...edited,
    chance: 60,
    x: 11,
  });
  expect(changeBetween(marker, { ...marker, x: 500 })).toBeUndefined();
  expect(withMarkerChange(marker, undefined)).toBe(marker);
});

test('reads coordinates as they are typed', () => {
  expect([' 12.5', '12,5', '-3', '', 'abc', '1e999'].map(typedNumber)).toEqual([
    12.5,
    12.5,
    -3,
    undefined,
    undefined,
    undefined,
  ]);
});
