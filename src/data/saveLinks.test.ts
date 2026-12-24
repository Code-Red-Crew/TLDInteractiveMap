import { expect, test } from 'vitest';
import { allInteriors, allRegions, allSaveLinks } from './allFiles';

test.each(allSaveLinks)('every link of $scene is for a marker of its region', ({ markers }) => {
  const known = new Set(allRegions.flatMap((region) => region.markers.map(({ id }) => id)));
  expect(Object.keys(markers).filter((id) => !known.has(id))).toEqual([]);
});

test.each(allSaveLinks)('every indoor link of $scene is for a marker of that plan', (links) => {
  for (const [id, items] of Object.entries(links.interiors)) {
    const floors = allInteriors.find((interior) => interior.id === id)?.floors ?? [];
    const known = new Set(floors.flatMap(({ markers }) => markers.map((marker) => marker.id)));
    expect(Object.keys(items).filter((item) => !known.has(item))).toEqual([]);
    // One plan for two buildings could not tell them apart.
    const buildings = allRegions.flatMap((region) =>
      region.markers.filter(({ interior }) => interior === id),
    );
    expect(buildings).toHaveLength(1);
  }
});
