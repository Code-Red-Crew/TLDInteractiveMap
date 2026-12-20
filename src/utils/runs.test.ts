import { expect, test } from 'vitest';
import { ALL_MODES } from '../constants/modes';
import { createRun, firstProgress, progressSchema } from '../data/progress';
import { SurvivalMode } from '../enums/SurvivalMode';
import { activeRun, withoutRun, withRun, withRunChanged } from './runs';

const first = createRun('First', ALL_MODES, { lake: ['cabin'] });
const second = createRun('Second', SurvivalMode.Interloper);
const one = firstProgress(first);
const both = withRun(one, second);

test('a new run becomes active and starts empty', () => {
  expect(activeRun(both)).toEqual({ ...second, found: {} });
  expect(both.runs).toEqual([first, second]);
});

test('changes only the given run', () => {
  const changed = withRunChanged(both, second.id, () => ({ name: 'Renamed' }));
  expect(changed.runs).toEqual([first, { ...second, name: 'Renamed' }]);
});

test('deleting the active run makes the first one active', () => {
  expect(withoutRun(both, second.id)).toEqual(one);
});

test('deleting another run keeps the active one', () => {
  expect(activeRun(withoutRun(both, first.id))).toEqual(second);
});

test('the only run cannot be deleted', () => {
  expect(withoutRun(one, first.id)).toEqual(one);
});

test('what it creates can be read back', () => {
  expect(progressSchema.parse(JSON.parse(JSON.stringify(both)))).toEqual(both);
});

test.each([
  ['no runs', { ...one, runs: [] }],
  ['an active run that does not exist', { ...one, activeRunId: 'nope' }],
  ['two runs with the same id', { ...one, runs: [first, first] }],
  ['a run without a name', { ...one, runs: [{ ...first, name: '' }] }],
  ['an unknown difficulty', { ...one, runs: [{ ...first, mode: 'nope' }] }],
  ['found markers in another shape', { ...one, runs: [{ ...first, found: ['cabin'] }] }],
  ['a newer version', { ...one, version: 2 }],
])('refuses %s', (_, data) => {
  expect(progressSchema.safeParse(data).success).toBe(false);
});
