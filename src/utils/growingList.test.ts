import { expect, test } from 'vitest';
import { GrowingList } from './growingList';

test('keeps all numbers in their order, however many there are', () => {
  const list = new GrowingList((length) => new Uint32Array(length));
  for (let i = 0; i < 5000; i++) list.push(i, 2 * i);
  expect(list).toHaveLength(10000);
  expect(list.data()).toHaveLength(10000);
  expect([...list.data().slice(-2)]).toEqual([4999, 9998]);
  expect([...list.data().slice(2046, 2050)]).toEqual([1023, 2046, 1024, 2048]);
});
