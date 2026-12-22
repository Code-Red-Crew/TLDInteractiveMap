import { expect, test } from 'vitest';
import { LoadState } from '../enums/LoadState';
import { combinedState } from './loadState';

const { Loading, Ready, Failed } = LoadState;

test.each([
  [[Ready, Ready], Ready],
  [[Ready, Loading], Loading],
  [[Loading, Failed], Failed],
  [[Failed, Ready], Failed],
])('%s together are %s', (parts, whole) => {
  expect(combinedState(...parts)).toBe(whole);
});
