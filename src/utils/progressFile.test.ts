import { expect, test } from 'vitest';
import { ALL_MODES } from '../constants/modes';
import { MAX_RUN_NAME_LENGTH } from '../constants/runs';
import { PROGRESS_VERSION } from '../constants/storage';
import { createRun, firstProgress, progressSchema } from '../data/progress';
import { ImportProblem } from '../enums/ImportProblem';
import { SurvivalMode } from '../enums/SurvivalMode';
import {
  parseProgressFile,
  progressFileName,
  progressFileText,
  withImportedRuns,
} from './progressFile';
import { withRun } from './runs';

const winter = createRun('Winter', SurvivalMode.Stalker, { lake: ['cabin'] });
const saved = withRun(firstProgress(winter), createRun('Spring', ALL_MODES));

test('reads back an exported file', () => {
  expect(parseProgressFile(progressFileText(saved))).toEqual(saved);
});

test('names the file after the day', () => {
  expect(progressFileName(new Date('2026-12-20T14:00:00Z'))).toBe('tld-map-runs-2026-12-20.json');
});

test.each([
  ['text that is not JSON', 'hello', ImportProblem.Damaged],
  ['an empty file', '', ImportProblem.Damaged],
  ['another JSON file', '{"name":"package"}', ImportProblem.Damaged],
  ['nothing inside', 'null', ImportProblem.Damaged],
  ['a newer version', `{"version":${PROGRESS_VERSION + 1}}`, ImportProblem.Newer],
])('refuses %s', (_, fileText, problem) => {
  expect(parseProgressFile(fileText)).toBe(problem);
});

test('adds imported runs with new ids and leaves the existing ones alone', () => {
  const result = withImportedRuns(saved, saved);

  expect(result.runs.slice(0, 2)).toEqual(saved.runs);
  expect(result.activeRunId).toBe(saved.activeRunId);
  expect(result.runs.map(({ name }) => name)).toEqual([
    'Winter',
    'Spring',
    'Winter (2)',
    'Spring (2)',
  ]);
  expect(result.runs[2]).toMatchObject({ mode: winter.mode, found: winter.found });
  expect(progressSchema.safeParse(result).success).toBe(true);
});

test('keeps numbered names unique and within the limit', () => {
  const long = firstProgress(createRun('x'.repeat(MAX_RUN_NAME_LENGTH), ALL_MODES));
  const twice = withImportedRuns(withImportedRuns(long, long), long);
  const names = twice.runs.map(({ name }) => name);

  expect(new Set(names).size).toBe(3);
  expect(progressSchema.safeParse(twice).success).toBe(true);
});
