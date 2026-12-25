import { expect, test } from 'vitest';
import { MAX_SEARCH_RESULTS } from '../constants/search';
import type { Interior } from '../data/interiorSchema';
import type { Marker, Region } from '../data/schema';
import { FactKind } from '../enums/FactKind';
import { Expansion } from '../enums/Expansion';
import { FloorKind } from '../enums/FloorKind';
import { MarkerType } from '../enums/MarkerType';
import { SearchResultKind } from '../enums/SearchResultKind';
import { SurvivalMode } from '../enums/SurvivalMode';
import { ALL_MODES } from '../constants/modes';
import type { ModeFilter } from '../types/filters';
import type { LootLists } from '../data/lootSchema';
import { resultId, searchMap } from './searchMap';

const marker = (id: string, name: string, type: MarkerType): Marker => ({
  id,
  name,
  type,
  x: 0,
  y: 0,
});
const region = (id: string, markers: Marker[]): Region => ({
  id,
  name: id,
  image: { src: 'maps/test.webp', width: 100, height: 100 },
  places: [],
  markers,
});
const regions = [
  region('first', [
    marker('old-cabin', 'Old cabin', MarkerType.Building),
    marker('cafe', "Élan's Café", MarkerType.Building),
  ]),
  region('second', [
    marker('cabin-cave', 'Cabin hideout', MarkerType.Cave),
    marker('lake', 'Lake', MarkerType.FishingSpot),
  ]),
];
const interiors = new Map<string, Interior>();
/** Finds only markers. */
const searchMarkers = (
  regions: readonly Region[],
  interiors: ReadonlyMap<string, Interior>,
  query: string,
) =>
  searchMap({ regions, interiors, loot: {} }, query, {
    mode: ALL_MODES,
    owned: new Set(Object.values(Expansion)),
    openRegionId: '',
  }).filter((result) => result.kind === SearchResultKind.Marker);
const find = (query: string) =>
  searchMarkers(regions, interiors, query).map((result) => result.marker.id);

test.each([
  ['names in every region, best match first', 'cabin', ['cabin-cave', 'old-cabin']],
  ['any letter case', 'LAKE', ['lake']],
  ['without accents or apostrophes', 'elans cafe', ['cafe']],
  ['types', 'fishing', ['lake']],
  ['text inside a word', 'deou', ['cabin-cave']],
  ['groups', 'shelter', ['old-cabin', 'cafe', 'cabin-cave']],
  ['words of the name and type in any order', 'cave hideout', ['cabin-cave']],
  ['nothing when a word is missing', 'cabin lake', []],
  ['nothing for an empty query', '  ', []],
])('finds %s', (_, query, ids) => {
  expect(find(query)).toEqual(ids);
});

test('says which region a marker is in', () => {
  expect(searchMarkers(regions, interiors, 'lake')[0]?.region.id).toBe('second');
});

test('limits the number of results', () => {
  const many = Array.from({ length: MAX_SEARCH_RESULTS + 5 }, (_, i) =>
    marker(`cave-${i}`, `Cave ${i}`, MarkerType.Cave),
  );
  expect(searchMarkers([region('big', many)], interiors, 'cave')).toHaveLength(MAX_SEARCH_RESULTS);
});

test('finds what is inside buildings, after what is outside, and says where', () => {
  const plan = { src: 'interiors/cabin/ground.svg', width: 10, height: 10 };
  const stove = marker('stove', 'Lake stove', MarkerType.Stove);
  const cabin: Interior = {
    id: 'cabin',
    pixelsPerMetre: 50,
    floors: [{ id: 'ground', kind: FloorKind.Ground, plan, stairs: [], markers: [stove] }],
  };
  const building = { ...marker('north', 'North house', MarkerType.Building), interior: 'cabin' };
  const results = searchMarkers(
    [region('first', [building]), ...regions],
    new Map([[cabin.id, cabin]]),
    'lake',
  );
  expect(results.map((result) => result.marker.id)).toEqual(['lake', 'stove']);
  expect(results[1]?.inside).toEqual({ building, floorId: 'ground' });
});

test('shows every different name before repeating one', () => {
  const ammunition = Array.from({ length: MAX_SEARCH_RESULTS }, (_, i) =>
    marker(`ammunition-${i}`, 'Rifle Ammunition', MarkerType.Ammunition),
  );
  const rifle = marker('rifle', 'Hunting Rifle', MarkerType.Firearm);
  const results = searchMarkers([region('big', [...ammunition, rifle])], interiors, 'rifle');
  expect(results.slice(0, 3).map((result) => result.marker.name)).toEqual([
    'Rifle Ammunition',
    'Hunting Rifle',
    'Rifle Ammunition',
  ]);
});

test('puts the best match first', () => {
  const markers: Marker[] = [
    {
      ...marker('note', 'Old box', MarkerType.Container),
      facts: [{ kind: FactKind.Holds, items: [{ name: 'Bow' }] }],
    },
    marker('elbow', 'Elbow pipe', MarkerType.Tool),
    marker('hunting-bow', 'Hunting bow', MarkerType.Archery),
    marker('bowl', 'Bowl', MarkerType.Tool),
    marker('bow', 'Bow', MarkerType.Archery),
  ];
  const results = searchMarkers([region('first', markers)], interiors, 'bow');
  expect(results.map((result) => result.marker.id)).toEqual([
    'bow',
    'bowl',
    'hunting-bow',
    'elbow',
    'note',
  ]);
});

test('finds things by the building they are in', () => {
  const plan = { src: 'interiors/farm/ground.svg', width: 10, height: 10 };
  const stove = marker('stove', 'Wood Stove', MarkerType.Stove);
  const farm: Interior = {
    id: 'farm',
    pixelsPerMetre: 50,
    floors: [{ id: 'ground', kind: FloorKind.Ground, plan, stairs: [], markers: [stove] }],
  };
  const building = { ...marker('farm', 'Farmhouse', MarkerType.Building), interior: 'farm' };
  const places = [region('first', [building])];
  const ids = (query: string) =>
    searchMarkers(places, new Map([[farm.id, farm]]), query).map((result) => result.marker.id);
  expect(ids('farmhouse stove')).toEqual(['stove']);
  expect(ids('farmhouse')).toEqual(['farm', 'stove']);
});

test('puts all matching names before matches in other texts', () => {
  const markers = [
    marker('hat', 'Hat', MarkerType.Clothing),
    marker('bed-1', 'Bed', MarkerType.Bed),
    marker('bed-2', 'Bed', MarkerType.Bed),
  ];
  // The type of the hat is "Clothing and bedding".
  const results = searchMarkers([region('first', markers)], interiors, 'bed');
  expect(results.map((result) => result.marker.id)).toEqual(['bed-1', 'bed-2', 'hat']);
});

const plan = { src: 'interiors/hut/ground.svg', width: 10, height: 10 };
const box = (id: string, name: string, loot: string): Marker => ({
  ...marker(id, name, MarkerType.Container),
  loot,
});
const loot: LootLists = {
  poor: { items: [{ name: 'Cured Gut', chance: 2 }] },
  rich: {
    items: [
      { name: 'Cured Gut', chance: { [SurvivalMode.Pilgrim]: 30, [SurvivalMode.Stalker]: 1 } },
      { name: 'Antiseptic', chance: 5 },
    ],
  },
};
const hut: Interior = {
  id: 'hut',
  pixelsPerMetre: 50,
  floors: [
    {
      id: 'ground',
      kind: FloorKind.Ground,
      plan,
      stairs: [],
      markers: [box('drawer', 'Drawer', 'rich')],
    },
  ],
};
const hutDoor = { ...marker('hut-door', 'Trapper hut', MarkerType.Building), interior: 'hut' };
const lake = {
  ...region('lake', [box('crate', 'Crate', 'poor'), hutDoor]),
  places: [{ name: "Dave's Quiet Clearing", x: 5, y: 6 }],
};
const valley = region('valley', [
  box('bag', 'Bag', 'poor'),
  box('locker', 'Locker', 'poor'),
  box('chest', 'Chest', 'poor'),
]);
const findIds = (query: string, mode: ModeFilter = ALL_MODES, openRegionId = 'lake') =>
  searchMap({ regions: [lake, valley], interiors: new Map([[hut.id, hut]]), loot }, query, {
    mode,
    owned: new Set(Object.values(Expansion)),
    openRegionId,
  }).map(resultId);

test('finds what containers can hold, and the containers with the best chance first', () => {
  expect(findIds('cured gut').slice(0, 2)).toEqual(['item/Cured Gut', 'lake/hut-door/drawer']);
  expect(findIds('cured gut')).toHaveLength(6);
});

test('the best containers are those of the chosen difficulty', () => {
  expect(findIds('cured gut', SurvivalMode.Stalker).at(-1)).toBe('lake/hut-door/drawer');
  expect(findIds('cured gut', SurvivalMode.Interloper)).not.toContain('lake/hut-door/drawer');
});

test('shows an item in the open region, or in the one with the most containers', () => {
  const regionOf = (item: string, openRegionId: string) => {
    const [first] = searchMap(
      { regions: [lake, valley], interiors: new Map([[hut.id, hut]]), loot },
      item,
      { mode: ALL_MODES, owned: new Set(Object.values(Expansion)), openRegionId },
    );
    return first?.kind === SearchResultKind.Item
      ? [first.region.id, first.containerCount]
      : undefined;
  };
  expect(regionOf('cured gut', 'lake')).toEqual(['lake', 2]);
  expect(regionOf('cured gut', '')).toEqual(['valley', 3]);
  expect(regionOf('antiseptic', 'valley')).toEqual(['lake', 1]);
});

test('finds an item in a certain building, but not a building by itself as loot', () => {
  expect(findIds('gut trapper')).toEqual(['lake/hut-door/drawer']);
  expect(findIds('trapper')).toEqual(['lake/hut-door', 'lake/hut-door/drawer']);
});

test('the name of a region does not make its containers fit', () => {
  expect(findIds('gut lake')).toEqual([]);
});

test('lists a container once when its name fits as well', () => {
  const ids = findIds('cured gut crate');
  expect(ids).toEqual([...new Set(ids)]);
  expect(ids).toEqual(['lake/crate']);
});

test('finds places by name', () => {
  expect(findIds('daves quiet')).toEqual(['place/lake/5/6']);
});
