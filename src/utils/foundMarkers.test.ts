import { expect, test } from 'vitest';
import { withMarkerToggled, withoutBuilding, withoutRegion } from './foundMarkers';

test('marks and unmarks a marker without touching other regions', () => {
  const start = { lake: ['cabin'] };

  const marked = withMarkerToggled(start, 'valley', 'cabin');
  expect(marked).toEqual({ lake: ['cabin'], valley: ['cabin'] });
  expect(withMarkerToggled(marked, 'lake', 'cabin')).toEqual({ lake: [], valley: ['cabin'] });
  expect(start).toEqual({ lake: ['cabin'] });
});

test('resets only the given region', () => {
  expect(withoutRegion({ lake: ['cabin'], valley: ['cave'] }, 'lake')).toEqual({
    valley: ['cave'],
  });
});

test('resets only the inside of the given building', () => {
  const found = { lake: ['cabin', 'cabin/stove', 'cabin-2/stove'], valley: ['cabin/stove'] };
  expect(withoutBuilding(found, 'lake', 'cabin')).toEqual({
    lake: ['cabin', 'cabin-2/stove'],
    valley: ['cabin/stove'],
  });
  expect(withoutBuilding({}, 'lake', 'cabin')).toEqual({ lake: [] });
});
