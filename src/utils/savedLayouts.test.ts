import { expect, test } from 'vitest';
import { sampleSave } from '../../e2e/gameSave';
import type { Marker } from '../data/schema';
import { FactKind } from '../enums/FactKind';
import { MarkerType } from '../enums/MarkerType';
import { openGameSave } from './gameSave';
import { savedLayouts, withSavedLayouts } from './savedLayouts';

const layouts = [
  { interior: 'stocked', name: 'Stocked', chance: {} },
  { interior: 'empty', name: 'Empty', chance: {} },
];
const hatch: Marker = {
  id: 'hatch',
  type: MarkerType.Bunker,
  name: 'Hatch',
  facts: [{ kind: FactKind.Spots, count: 9 }],
  layouts,
  x: 1,
  y: 1,
};
const cave: Marker = { id: 'cave', type: MarkerType.Cave, name: 'Cave', x: 1, y: 1 };
const links = {
  shuffled: {
    hatch: { id: 'id-1', doors: ['door'], interiors: { CacheA: 'stocked', CacheAEmpty: 'empty' } },
  },
};
const known = (insides?: Record<string, string>) =>
  savedLayouts([hatch, cave], openGameSave(sampleSave({ insides })), links);

test('knows the inside of a building in a region that the player was never in', () => {
  const found = known({ 'id-1': 'CacheAEmpty', 'id-2': 'CacheA' });
  expect([...found]).toEqual([
    [
      'hatch',
      {
        name: 'Empty',
        interior: 'empty',
        building: { scene: 'CacheAEmpty', doors: ['door'] },
      },
    ],
  ]);
  const [inRun, other] = withSavedLayouts([hatch, cave], found);
  expect(inRun).toMatchObject({ id: 'hatch', interior: 'empty' });
  expect(inRun?.layouts).toBeUndefined();
  expect(inRun?.facts).toBeUndefined();
  expect(other).toBe(cave);
});

test.each([
  ['an older save, which does not say it', undefined],
  ['a building that the save does not have', { 'id-2': 'CacheA' }],
  ['an inside that the site does not know', { 'id-1': 'CacheZ' }],
])('leaves all the insides for %s', (_, insides) => {
  const found = known(insides);
  expect(found.size).toBe(0);
  expect(withSavedLayouts([hatch], found)).toEqual([hatch]);
});
