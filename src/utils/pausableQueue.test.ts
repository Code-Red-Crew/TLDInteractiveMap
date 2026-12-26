import { expect, test } from 'vitest';
import { createPausableQueue } from './pausableQueue';

/** A queue whose items are finished by hand. */
function start(items: readonly number[]) {
  const started: number[] = [];
  let finish = () => {};
  const queue = createPausableQueue(items, (item) => {
    started.push(item);
    return new Promise<void>((resolve) => (finish = resolve));
  });
  const finishOne = async () => {
    finish();
    await new Promise((resolve) => setTimeout(resolve));
  };
  return { queue, started, finishOne };
}

const closeTo = (place: number) => (item: number) => Math.abs(item - place);

test('does nothing until it is resumed, then one item at a time, the lowest rank first', async () => {
  const { queue, started, finishOne } = start([1, 2, 3]);
  expect(started).toEqual([]);
  queue.resume(closeTo(3));
  expect(started).toEqual([3]);
  await finishOne();
  await finishOne();
  await finishOne();
  expect(started).toEqual([3, 2, 1]);
});

test('starts nothing while paused, and goes on in the new order', async () => {
  const { queue, started, finishOne } = start([1, 2, 3, 4]);
  queue.resume(closeTo(1));
  queue.pause();
  await finishOne();
  expect(started).toEqual([1]);
  queue.resume(closeTo(4));
  expect(started).toEqual([1, 4]);
});

test('still does one at a time when it is paused and resumed during an item', async () => {
  const { queue, started, finishOne } = start([1, 2, 3]);
  queue.resume(closeTo(1));
  queue.pause();
  queue.resume(closeTo(3));
  expect(started).toEqual([1]);
  await finishOne();
  expect(started).toEqual([1, 3]);
});
