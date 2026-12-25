import { expect, test } from 'vitest';
import {
  withMarkersFound,
  withMarkerToggled,
  withoutBuilding,
  withoutRegion,
} from './foundMarkers';

test('marks and unmarks a marker without touching other regions', () => {
  const start = { lake: ['cabin'] };

  const marked = withMarkerToggled(start, 'valley', 'cabin');
  expect(marked).toEqual({ lake: ['cabin'], valley: ['cabin'] });
  expect(withMarkerToggled(marked, 'lake', 'cabin')).toEqual({ lake: [], valley: ['cabin'] });
  expect(start).toEqual({ lake: ['cabin'] });
});

test('marks several markers, and those that were found already only once', () => {
  expect(withMarkersFound({ lake: ['cabin'] }, 'lake', ['cabin', 'cabin/stove'])).toEqual({
    lake: ['cabin', 'cabin/stove'],
  });
  expect(withMarkersFound({}, 'valley', ['cave'])).toEqual({ valley: ['cave'] });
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
