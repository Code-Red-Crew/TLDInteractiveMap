import { expect, test } from 'vitest';
import { mapGrid } from './mapGrid';

const textsOn = (size: { width: number; height: number }, side: string) =>
  mapGrid(size)
    .labels.filter((label) => label.side === side)
    .map(({ text }) => text)
    .join(' ');

test('a square map has ten letters and ten numbers on both sides', () => {
  const size = { width: 1000, height: 1000 };
  expect(textsOn(size, 'top')).toBe('A B C D E F G H I J');
  expect(textsOn(size, 'bottom')).toBe(textsOn(size, 'top'));
  expect(textsOn(size, 'left')).toBe('1 2 3 4 5 6 7 8 9 10');
  expect(textsOn(size, 'right')).toBe(textsOn(size, 'left'));
});

test('a wide map has fewer rows, so the cells stay about square', () => {
  expect(textsOn({ width: 2000, height: 1500 }, 'left')).toBe('1 2 3 4 5 6 7 8');
});

test('letters stand in the middle of their cell, marks between two cells and outside the map', () => {
  const { labels, ticks } = mapGrid({ width: 1000, height: 1000 });
  expect(labels[0]).toEqual({ text: 'A', side: 'top', x: 50, y: 0 });
  expect(ticks).toHaveLength(4 * 9);
  expect(ticks[0]).toEqual([
    { x: 100, y: 0 },
    { x: 100, y: -8 },
  ]);
});
