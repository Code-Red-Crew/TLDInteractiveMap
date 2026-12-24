import { expect, test } from 'vitest';
import { allRegions, allSaveLinks } from './allFiles';

test.each(allSaveLinks)('every link of $scene is for a marker of its region', ({ markers }) => {
  const known = new Set(allRegions.flatMap((region) => region.markers.map(({ id }) => id)));
  expect(Object.keys(markers).filter((id) => !known.has(id))).toEqual([]);
});
