import { expect, test } from 'vitest';
import { twoLines } from './twoLines';

test.each([
  ['Ravine', ['Ravine']],
  ['Mystery Lake', ['Mystery', 'Lake']],
  ['Hushed River Valley', ['Hushed', 'River Valley']],
  ['Zone of Contamination', ['Zone of', 'Contamination']],
  ['Far Range Branch Line', ['Far Range', 'Branch Line']],
])('splits %s', (name, lines) => {
  expect(twoLines(name)).toEqual(lines);
});
