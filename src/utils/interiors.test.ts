import { expect, test } from 'vitest';
import { allInteriors } from '../data/allFiles';
import { indoorFloors, indoorHeights } from './interiors';

test('the heights of a building have the same ids as its markers', () => {
  const interior = allInteriors.find(({ floors }) => floors[0]?.markers[0]);
  const ownId = interior?.floors[0]?.markers[0]?.id;
  if (!interior || !ownId) throw new Error('There is no interior with a marker');
  const marker = indoorFloors(interior, 'cabin')[0]?.markers[0];
  expect(indoorHeights({ [ownId]: 1.2 }, 'cabin').get(marker?.id ?? '')).toBe(1.2);
});
