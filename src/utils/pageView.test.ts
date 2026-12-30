import { expect, test } from 'vitest';
import { flatLand } from './land';
import { projection } from './orbitView';
import { pageView, sharePageView, viewOver } from './pageView';

const land = flatLand({ width: 1000, height: 800 }, 2);
const screen = { width: 900, height: 600 };

test('things are as large over the land as they were on the flat map', () => {
  const view = viewOver({ middle: { x: 400, y: 300 }, zoom: 1, rotation: 90 }, land, screen);
  if (!view) throw new Error('no view');
  expect(view).toMatchObject({
    target: { x: 200, y: 0, z: 150 },
    bearing: -90,
    tilt: land.scale.startTilt,
  });
  const { place } = projection(view, screen);
  // A metre is two pixels of the map, and twice that at this zoom. North is on the right now.
  const north = place({ x: 200, y: 0, z: 149 });
  expect((north?.x ?? 0) - screen.width / 2).toBeCloseTo(4, 1);
});

test('a 3D view stays as it is, unless it looks beside the land', () => {
  const orbit = { target: { x: 10, y: 3, z: 20 }, distance: 50, bearing: 30, tilt: 40 };
  expect(viewOver({ orbit }, land, screen)).toBe(orbit);
  const beside = { ...orbit, target: { ...orbit.target, x: -1 } };
  expect(viewOver({ orbit: beside }, land, screen)).toBeUndefined();
});

test('the last map that came is asked, until it goes', () => {
  const look = (zoom: number) => () => ({ middle: { x: 0, y: 0 }, zoom, rotation: 0 });
  const leaveFirst = sharePageView(look(1));
  const leaveSecond = sharePageView(look(2));
  expect(pageView()).toMatchObject({ zoom: 2 });
  leaveSecond();
  expect(pageView()).toMatchObject({ zoom: 1 });
  leaveFirst();
  expect(pageView()).toBeUndefined();
});
