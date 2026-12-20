import { expect, test } from 'vitest';
import { ALL_MODES } from '../constants/modes';
import { MAX_ROUTE_POINTS } from '../constants/routes';
import { createRun, firstProgress, progressSchema, type Route } from '../data/progress';
import { RouteColor } from '../enums/RouteColor';
import { isSharedRoute, routesOfRegion, withoutRoute, withRoute } from './routes';
import { withRun } from './runs';

const route: Route = {
  id: 'r',
  name: 'To the cave',
  color: RouteColor.Red,
  points: [
    { x: 1, y: 1 },
    { x: 5, y: 5 },
  ],
};
const first = createRun('First', ALL_MODES);
// The second run is the active one.
const progress = withRun(firstProgress(first), createRun('Second', ALL_MODES));

test('a route of one run is not shown in another', () => {
  const changed = withRoute(progress, 'lake', route, false);
  expect(routesOfRegion(changed, 'lake')).toEqual([route]);
  expect(routesOfRegion(changed, 'valley')).toEqual([]);
  expect(routesOfRegion({ ...changed, activeRunId: first.id }, 'lake')).toEqual([]);
});

test('a route can move to all runs and back', () => {
  const shared = withRoute(withRoute(progress, 'lake', route, false), 'lake', route, true);
  expect(isSharedRoute(shared, 'lake', 'r')).toBe(true);
  expect(routesOfRegion({ ...shared, activeRunId: first.id }, 'lake')).toEqual([route]);

  const back = withRoute(shared, 'lake', route, false);
  expect(isSharedRoute(back, 'lake', 'r')).toBe(false);
  expect(routesOfRegion(back, 'lake')).toEqual([route]);
});

test.each([true, false])('deletes a route (shared: %s)', (shared) => {
  const changed = withoutRoute(withRoute(progress, 'lake', route, shared), 'lake', 'r');
  expect(routesOfRegion(changed, 'lake')).toEqual([]);
});

test.each([
  ['one point', [{ x: 1, y: 1 }]],
  ['too many points', Array(MAX_ROUTE_POINTS + 1).fill({ x: 1, y: 1 })],
])('saved data with a route of %s is refused', (_, points) => {
  const changed = withRoute(progress, 'lake', { ...route, points }, true);
  expect(progressSchema.safeParse(changed).success).toBe(false);
});

test('saved routes can be read back', () => {
  const changed = withRoute(progress, 'lake', route, true);
  expect(progressSchema.parse(JSON.parse(JSON.stringify(changed)))).toEqual(changed);
});
