import { describe, expect, test } from 'vitest';
import { LAND_SCALE } from '../constants/terrain';
import type { OrbitView } from '../types/space';
import { heightAt, readLand } from './land';
import {
  anchored,
  dragged,
  eyeOf,
  glided,
  landUnder,
  projection,
  startView,
  levelUnder,
  withinLimits,
  zoomed,
} from './orbitView';

const screen = { width: 800, height: 600 };
/** A square kilometre, flat at 20 m. */
const land = readLand(
  {
    metresPerPixel: 1,
    columns: 11,
    rows: 11,
    heightStep: 1,
    heights: Array.from({ length: 121 }, (_, index) => (index === 0 ? 20 : 0)),
  },
  { width: 1000, height: 1000 },
);
const view: OrbitView = { target: { x: 500, y: 20, z: 500 }, distance: 400, bearing: 0, tilt: 45 };

describe('projection', () => {
  const { place } = projection(view, screen);

  test('has the target in the middle of the screen', () => {
    expect(place(view.target)?.x).toBeCloseTo(400);
    expect(place(view.target)?.y).toBeCloseTo(300);
  });

  test('has north at the top and east on the right', () => {
    expect(place({ x: 500, y: 20, z: 450 })?.y).toBeLessThan(300);
    expect(place({ x: 550, y: 20, z: 500 })?.x).toBeGreaterThan(400);
  });

  test('has the direction it looks in at the top', () => {
    const east = projection({ ...view, bearing: 90 }, screen);
    expect(east.place({ x: 550, y: 20, z: 500 })?.y).toBeLessThan(300);
  });

  test('has no place for what lies behind the eye', () => {
    expect(place({ x: 500, y: 900, z: 1000 })).toBeUndefined();
  });
});

test('finds the land under a point of the screen, where it is drawn', () => {
  const spot = landUnder(view, land, screen, { x: 550, y: 380 });
  if (!spot) throw new Error('There is land everywhere');
  const at = projection(view, screen).place(spot);
  expect(at?.x).toBeCloseTo(550, 0);
  expect(at?.y).toBeCloseTo(380, 0);
});

test('drags the land with the pointer', () => {
  const [from, to] = [
    { x: 300, y: 350 },
    { x: 420, y: 310 },
  ];
  const spot = landUnder(view, land, screen, from);
  if (!spot) throw new Error('There is land everywhere');
  const at = projection(dragged(view, screen, from, to, 20), screen).place(spot);
  expect(at?.x).toBeCloseTo(to.x, 0);
  expect(at?.y).toBeCloseTo(to.y, 0);
});

test('zooms with a spot staying in its place', () => {
  const point = { x: 600, y: 200 };
  const spot = landUnder(view, land, screen, point);
  if (!spot) throw new Error('There is land everywhere');
  const nearer = zoomed(view, land, 2, spot);
  expect(nearer.distance).toBe(200);
  const at = projection(nearer, screen).place(spot);
  expect(at?.x).toBeCloseTo(point.x, 0);
  expect(at?.y).toBeCloseTo(point.y, 0);
});

test('turns around the land in the middle without moving the eye', () => {
  const lifted = { ...view, target: { ...view.target, y: 60 } };
  const settled = anchored(lifted, land, screen);
  expect(settled.target.y).toBeCloseTo(20, 0);
  const [before, after] = [eyeOf(lifted), eyeOf(settled)];
  for (const axis of ['x', 'y', 'z'] as const) expect(after[axis]).toBeCloseTo(before[axis], 0);
});

describe('withinLimits', () => {
  test('stays over the map, and at a distance', () => {
    const far = { ...view, target: { x: -50, y: 20, z: 5000 }, distance: 1 };
    const { target, distance } = withinLimits(far, land);
    expect(target).toMatchObject({ x: 0, z: 1000 });
    expect(distance).toBe(LAND_SCALE.minDistance);
  });

  test('looks over a hill at the edge of the map from beside it', () => {
    const hill = readLand(
      { metresPerPixel: 1, columns: 2, rows: 3, heightStep: 1, heights: [0, 0, 0, 0, 200, 0] },
      { width: 1000, height: 1000 },
    );
    const target = { x: 500, y: 100, z: 750 };
    const near = { ...view, target, distance: 400 };
    expect(withinLimits({ ...near, tilt: 10 }, hill).tilt).toBeGreaterThan(20);
    expect(withinLimits({ ...near, tilt: 70 }, hill).tilt).toBe(70);
    expect(withinLimits({ ...near, tilt: 10, bearing: 180 }, hill).tilt).toBe(10);
  });

  test('keeps the eye over the land', () => {
    const low = withinLimits({ ...view, target: { ...view.target, y: -200 }, tilt: 0 }, land);
    const eye = eyeOf(low);
    expect(eye.y).toBeCloseTo(heightAt(land, eye.x, eye.z) + LAND_SCALE.clearance);
  });
});

test.each([
  ['a wide screen', { width: 1600, height: 700 }],
  ['a phone', { width: 390, height: 730 }],
])('starts with the whole map in view on %s', (_, size) => {
  const { place } = projection(startView(land, size), size);
  for (const x of [0, 1000]) {
    for (const z of [0, 1000]) {
      const at = place({ x, y: 20, z });
      expect(at?.x).toBeGreaterThan(0);
      expect(at?.x).toBeLessThan(size.width);
      expect(at?.y).toBeGreaterThan(0);
      expect(at?.y).toBeLessThan(size.height);
    }
  }
});

test('glides to its goal and then rests there', () => {
  const goal = { ...view, bearing: 90, distance: 200 };
  const onTheWay = glided(view, goal, 50);
  expect(onTheWay.bearing).toBeGreaterThan(0);
  expect(onTheWay.bearing).toBeLessThan(90);
  expect(glided(onTheWay, goal, 5000)).toBe(goal);
});

test('the middle of the screen at the height of the target is the target', () => {
  const view = { target: { x: 40, y: 12, z: 50 }, distance: 30, bearing: 20, tilt: 45 };
  const spot = levelUnder(view, screen, { x: 400, y: 300 }, 12);
  expect(spot?.x).toBeCloseTo(40);
  expect(spot?.y).toBeCloseTo(12);
  expect(spot?.z).toBeCloseTo(50);
});
