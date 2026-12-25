import { expect, test } from 'vitest';
import { ALL_MODES } from '../constants/modes';
import { EXPLORE_RUN_ID, OLD_FIRST_RUN_NAME } from '../constants/runs';
import { createRun, firstProgress, progressSchema } from '../data/progress';
import { SurvivalMode } from '../enums/SurvivalMode';
import {
  activeRun,
  firstRun,
  isUnnamed,
  withoutRun,
  withRun,
  withRunChanged,
  withRunSelected,
} from './runs';

const first = createRun('First', ALL_MODES, { lake: ['cabin'] });
const second = createRun('Second', SurvivalMode.Interloper);
const one = firstProgress(first);
const both = withRun(one, second);
const fresh = createRun('Fresh', ALL_MODES);

test('a new run becomes active and starts empty', () => {
  expect(activeRun(both)).toEqual({ ...second, found: {} });
  expect(both.runs).toEqual([first, second]);
});

test('changes only the given run', () => {
  const changed = withRunChanged(both, second.id, () => ({ name: 'Renamed' }));
  expect(changed.runs).toEqual([first, { ...second, name: 'Renamed' }]);
});

test('deleting the active run makes the first one active', () => {
  expect(withoutRun(both, second.id, fresh)).toEqual(one);
});

test('deleting another run keeps the active one', () => {
  expect(activeRun(withoutRun(both, first.id, fresh))).toEqual(second);
});

test('a fresh run comes after the only one', () => {
  expect(withoutRun(one, first.id, fresh)).toEqual(firstProgress(fresh));
});

test('looking around has a run of its own, made once, with all difficulties', () => {
  const looking = withRunSelected(both, EXPLORE_RUN_ID, 'Look');
  expect(activeRun(looking)).toMatchObject({ id: EXPLORE_RUN_ID, name: 'Look', mode: ALL_MODES });
  const changed = withRunChanged(looking, EXPLORE_RUN_ID, () => ({ mode: SurvivalMode.Pilgrim }));
  const back = withRunSelected(changed, first.id, 'Look');
  expect(activeRun(back)).toEqual(first);
  const again = withRunSelected(back, EXPLORE_RUN_ID, 'Look');
  expect(again.runs).toHaveLength(3);
  expect(activeRun(again).mode).toBe(ALL_MODES);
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

test('knows a run that the player did not name, in every language', () => {
  expect(isUnnamed(firstRun('Моя гра'))).toBe(true);
  expect(isUnnamed({ name: OLD_FIRST_RUN_NAME })).toBe(true);
  expect(isUnnamed({ name: OLD_FIRST_RUN_NAME, hasDefaultName: false })).toBe(false);
  expect(isUnnamed(createRun('Winter', ALL_MODES))).toBe(false);
});
