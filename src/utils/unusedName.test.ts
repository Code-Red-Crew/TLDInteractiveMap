import { expect, test } from 'vitest';
import { MAX_RUN_NAME_LENGTH } from '../constants/runs';
import { unusedName } from './unusedName';

test('a name that is taken gets the first free number', () => {
  expect(unusedName('Winter', new Set())).toBe('Winter');
  expect(unusedName('Winter', new Set(['Winter', 'Winter (2)']))).toBe('Winter (3)');
});

test('names that are too long are cut, with their number', () => {
  const long = 'x'.repeat(MAX_RUN_NAME_LENGTH + 5);
  const cut = unusedName(long, new Set());
  expect(cut).toHaveLength(MAX_RUN_NAME_LENGTH);
  expect(unusedName(long, new Set([cut]))).toMatch(/x \(2\)$/);
  expect(unusedName(long, new Set([cut]))).toHaveLength(MAX_RUN_NAME_LENGTH);
});
