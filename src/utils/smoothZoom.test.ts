import { expect, test } from 'vitest';
import { centerWithSpotAt, glide, settledZoom, wheelPixels } from './smoothZoom';

test('glides equally far in one long frame as in many short ones', () => {
  let zoom = 0;
  for (let frame = 0; frame < 10; frame++) zoom = glide(zoom, 2, 6, 60);
  expect(zoom).toBeCloseTo(glide(0, 2, 60, 60));
  expect(zoom).toBeGreaterThan(1);
  expect(zoom).toBeLessThan(2);
});

test('settles on the next whole step, onwards and inside the limits', () => {
  const steps = { step: 0.25, min: -3, max: 3 };
  expect(settledZoom(0.55, true, steps)).toBe(0.75);
  expect(settledZoom(0.55, false, steps)).toBe(0.5);
  expect(settledZoom(0.1 + 0.2 + 0.2, true, steps)).toBe(0.5);
  expect(settledZoom(9, true, steps)).toBe(3);
  expect(settledZoom(-9, false, steps)).toBe(-3);
});

test('counts a wheel notch the same in pixels and in lines', () => {
  expect(wheelPixels({ deltaY: 100, deltaMode: 0 })).toBe(100);
  expect(wheelPixels({ deltaY: 3, deltaMode: 1 })).toBeCloseTo(100, -1);
});

test('finds the view that keeps a spot in its place', () => {
  const view = { width: 100, height: 60 };
  expect(centerWithSpotAt({ x: 500, y: 400 }, { x: 50, y: 30 }, view)).toEqual({ x: 500, y: 400 });
  expect(centerWithSpotAt({ x: 500, y: 400 }, { x: 10, y: 50 }, view)).toEqual({ x: 540, y: 380 });
});
