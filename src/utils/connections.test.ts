import { expect, test } from 'vitest';
import { allRegions } from '../data/allFiles';
import { arrivalExit, namesBehind, type RegionExit } from './connections';

const exit = (id: string, region: string, through: string[]): RegionExit => ({
  id,
  name: id,
  leadsTo: [{ region, name: region, through }],
});
const exits = [
  exit('road', 'valley', []),
  exit('mine', 'lake', ['Mine']),
  exit('river', 'lake', ['Cave', 'River']),
];

test('comes out where the same way leads back', () => {
  expect(arrivalExit('lake', { through: ['River', 'Cave'] }, exits)?.id).toBe('river');
});

test('comes out at any exit that leads back when the way has other names', () => {
  expect(arrivalExit('lake', { through: ['Tunnel'] }, exits)?.id).toBe('mine');
});

test('knows no exit for a region that none leads to', () => {
  expect(arrivalExit('coast', { through: [] }, exits)).toBeUndefined();
});

test('every way between two published regions leads back', () => {
  const published = new Map(allRegions.map((region) => [region.id, region]));
  for (const region of allRegions) {
    for (const { leadsTo = [] } of region.markers) {
      for (const connection of leadsTo) {
        const other = published.get(connection.region);
        if (!other) continue;
        const back = other.markers.flatMap(({ id, name, leadsTo }) =>
          leadsTo ? [{ id, name, leadsTo }] : [],
        );
        expect(
          arrivalExit(region.id, connection, back),
          `${region.name}: ${connection.name}`,
        ).toBeDefined();
      }
    }
  }
});

test('names each region behind the exits once', () => {
  expect(namesBehind([...exits, {}])).toEqual(['valley', 'lake']);
});
