import { expect, test } from 'vitest';
import { changed, historyOf, redone, undone } from './history';

test('goes back and forth, and forgets the way forth after a change', () => {
  const two = changed(changed(historyOf('a'), 'b'), 'c');
  expect(undone(two).now).toBe('b');
  expect(undone(undone(undone(two))).now).toBe('a');
  expect(redone(undone(two)).now).toBe('c');
  expect(redone(two)).toBe(two);
  const other = changed(undone(two), 'd');
  expect(redone(other).now).toBe('d');
  expect(other.saved).toBe('a');
});

test('the same value is no step', () => {
  const start = historyOf('a');
  expect(changed(start, 'a')).toBe(start);
});
