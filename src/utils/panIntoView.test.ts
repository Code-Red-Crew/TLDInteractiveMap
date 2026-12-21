import { expect, test } from 'vitest';
import { panIntoView } from './panIntoView';

const outer = { left: 0, top: 0, right: 400, bottom: 300 };
const padding = { x: 10, y: 20 };

test('does not move when the box is inside with room to spare', () => {
  const inner = { left: 50, top: 50, right: 150, bottom: 150 };
  expect(panIntoView(inner, outer, padding, padding)).toEqual({ x: 0, y: 0 });
});

test('moves right and down for a box past the bottom-right edge', () => {
  const inner = { left: 350, top: 250, right: 450, bottom: 320 };
  expect(panIntoView(inner, outer, padding, padding)).toEqual({ x: 60, y: 40 });
});

test('moves left and up for a box past the top-left edge', () => {
  const inner = { left: -30, top: 5, right: 70, bottom: 100 };
  expect(panIntoView(inner, outer, padding, padding)).toEqual({ x: -40, y: -15 });
});

test('keeps the top-left corner in view when the box is too big', () => {
  const inner = { left: 100, top: 100, right: 600, bottom: 200 };
  expect(panIntoView(inner, outer, padding, padding)).toEqual({ x: 90, y: 0 });
});

test('measures from the edges of the outer box, wherever it is', () => {
  const inner = { left: 120, top: 150, right: 200, bottom: 190 };
  const shifted = { left: 100, top: 100, right: 300, bottom: 200 };
  expect(panIntoView(inner, shifted, padding, padding)).toEqual({ x: 0, y: 10 });
});
