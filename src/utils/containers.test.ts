import { expect, test } from 'vitest';
import { ALL_MODES } from '../constants/modes';
import type { IndexedInterior, IndexedMarker } from '../data/searchIndex';
import { Expansion } from '../enums/Expansion';
import { MarkerType } from '../enums/MarkerType';
import { SurvivalMode } from '../enums/SurvivalMode';
import { containersInMode, containersWith, idsToHighlight } from './containers';
import { placedMarkers } from './placedMarkers';

const { Pilgrim, Stalker } = SurvivalMode;
const loot = {
  list: {
    items: [
      { name: 'Tea', chance: 10 },
      { name: 'Rifle', chance: { [Pilgrim]: 3 } },
    ],
  },
};
const crate: IndexedMarker = {
  id: 'crate',
  type: MarkerType.Container,
  name: 'Crate',
  loot: 'list',
};
const building = (id: string, modes?: SurvivalMode[]): IndexedMarker => ({
  id,
  type: MarkerType.Building,
  name: id,
  interior: 'cabin',
  modes,
});
const cabin: IndexedInterior = {
  id: 'cabin',
  floors: [{ id: 'ground', markers: [{ ...crate, id: 'drawer' }] }],
};
const placed = placedMarkers(
  [crate, building('north'), building('south', [Pilgrim])],
  new Map([[cabin.id, cabin]]),
  new Set(Object.values(Expansion)),
);
const idsWith = (item: string, mode: SurvivalMode | typeof ALL_MODES) => [
  ...idsToHighlight(containersWith(item, containersInMode(placed, mode), loot, mode)),
];

test('highlights containers and the buildings that they are in', () => {
  expect(idsWith('Tea', ALL_MODES)).toEqual([
    'crate',
    'north/drawer',
    'north',
    'south/drawer',
    'south',
  ]);
});

test('leaves out what the difficulty does not have', () => {
  expect(idsWith('Tea', Stalker)).toEqual(['crate', 'north/drawer', 'north']);
  expect(idsWith('Rifle', Stalker)).toEqual([]);
  expect(idsWith('Rifle', Pilgrim)).toHaveLength(5);
});
