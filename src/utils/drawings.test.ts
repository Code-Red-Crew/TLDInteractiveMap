import { describe, expect, test } from 'vitest';
import { ALL_MODES } from '../constants/modes';
import { DRAWING_COLORS } from '../constants/drawings';
import { MAX_ROUTE_POINTS } from '../constants/routes';
import { createRun, firstProgress, progressSchema, type Area, type Route } from '../data/progress';
import { DrawingColor } from '../enums/DrawingColor';
import { hatchPatternId, ownAreas, ownRoutes } from './drawings';
import { withRun } from './runs';

const point = { x: 1, y: 1 };
const route: Route = {
  id: 'r',
  name: 'To the cave',
  color: DrawingColor.Red,
  points: [point, { x: 5, y: 5 }],
};
const area: Area = { id: 'a', name: 'Bears', color: DrawingColor.Blue, ...point, radius: 20 };

const first = createRun('First', ALL_MODES);
// The second run is the active one.
const progress = withRun(firstProgress(first), createRun('Second', ALL_MODES));
const inFirstRun = { activeRunId: first.id };

describe.each([
  ['routes', ownRoutes.save(progress, 'lake', route, false), ownRoutes, route],
  ['areas', ownAreas.save(progress, 'lake', area, false), ownAreas, area],
] as const)('%s', (_, saved, list, item) => {
  test('belong to one run and one region', () => {
    expect(list.inRegion(saved, 'lake')).toEqual([item]);
    expect(list.inRegion(saved, 'valley')).toEqual([]);
    expect(list.inRegion({ ...saved, ...inFirstRun }, 'lake')).toEqual([]);
    expect(list.isShared(saved, 'lake', item.id)).toBe(false);
  });

  test('can be deleted', () => {
    expect(list.inRegion(list.remove(saved, 'lake', item.id), 'lake')).toEqual([]);
  });

  test('can be read back after saving', () => {
    expect(progressSchema.parse(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
  });
});

test('a drawing can move to all runs and back', () => {
  const own = ownAreas.save(progress, 'lake', area, false);
  const shared = ownAreas.save(own, 'lake', area, true);
  expect(ownAreas.isShared(shared, 'lake', 'a')).toBe(true);
  expect(ownAreas.inRegion({ ...shared, ...inFirstRun }, 'lake')).toEqual([area]);

  const back = ownAreas.save(shared, 'lake', { ...area, name: 'Wolves' }, false);
  expect(ownAreas.isShared(back, 'lake', 'a')).toBe(false);
  expect(ownAreas.inRegion(back, 'lake')).toEqual([{ ...area, name: 'Wolves' }]);
  expect(ownAreas.inRegion({ ...back, ...inFirstRun }, 'lake')).toEqual([]);
});

test.each([
  ['a route of one point', ownRoutes.save(progress, 'lake', { ...route, points: [point] }, true)],
  [
    'a route of too many points',
    ownRoutes.save(
      progress,
      'lake',
      { ...route, points: Array(MAX_ROUTE_POINTS + 1).fill(point) },
      true,
    ),
  ],
  ['an area without a size', ownAreas.save(progress, 'lake', { ...area, radius: 0 }, true)],
])('refuses saved data with %s', (_, data) => {
  expect(progressSchema.safeParse(data).success).toBe(false);
});

describe('hatchPatternId', () => {
  test('gives each colour its own pattern', () => {
    const ids = DRAWING_COLORS.map(hatchPatternId);
    expect(new Set(ids).size).toBe(DRAWING_COLORS.length);
  });
});
