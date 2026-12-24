import { expect, test } from 'vitest';
import { allInteriors, allRegions, allSaveLinks } from './allFiles';

const linked = allSaveLinks.map((links) => {
  const region = allRegions.find(({ markers }) => {
    const ids = new Set(markers.map(({ id }) => id));
    return [...Object.keys(links.markers), ...Object.keys(links.buildings)].every((id) =>
      ids.has(id),
    );
  });
  return { ...links, region };
});

test.each(linked)('every link of $scene is for a marker of one region', ({ region }) => {
  expect(region).toBeDefined();
});

test.each(linked)('every indoor link of $scene is for a marker of that plan', (links) => {
  for (const [id, items] of Object.entries(links.interiors)) {
    const floors = allInteriors.find((interior) => interior.id === id)?.floors ?? [];
    const known = new Set(floors.flatMap(({ markers }) => markers.map((marker) => marker.id)));
    expect(Object.keys(items).filter((item) => !known.has(item))).toEqual([]);
    // Buildings that share a plan are only told apart by their doors.
    const buildings = links.region?.markers.filter(({ interior }) => interior === id) ?? [];
    const withoutDoors = buildings.filter((building) => !links.buildings[building.id]);
    expect(buildings.length === 1 || withoutDoors.length === 0, id).toBe(true);
  }
});

test('every region can be compared with a save', () => {
  const ids = linked.map(({ region }) => region?.id);
  expect(ids.toSorted()).toEqual(allRegions.map(({ id }) => id).toSorted());
});
