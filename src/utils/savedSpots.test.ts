import { describe, expect, test } from 'vitest';
import { sampleSave } from '../../e2e/gameSave';
import type { MarkerLinks } from '../data/saveLinksSchema';
import type { Marker } from '../data/schema';
import type { Fact } from '../data/factSchema';
import { FactKind } from '../enums/FactKind';
import { MarkerNote } from '../enums/MarkerNote';
import { Expansion } from '../enums/Expansion';
import { FloorKind } from '../enums/FloorKind';
import { MarkerType } from '../enums/MarkerType';
import { RandomKind } from '../enums/RandomKind';
import { SpotState } from '../enums/SpotState';
import { SurvivalMode } from '../enums/SurvivalMode';
import type { SavedSpot } from '../types/gameSave';
import { openGameSave, readSavedBuilding, readSavedScene } from './gameSave';
import { emptyContainers, markerInRun, regionInRun, savedSpots } from './savedSpots';

const marker = (id: string): Marker => ({ id, type: MarkerType.Container, name: id, x: 1, y: 1 });
const pick = (name: string) => ({ group: ['old-id', 'group'], name, x: 3, z: 4 });

function spotsIn(
  content: Parameters<typeof sampleSave>[0],
  links: MarkerLinks,
  markers = Object.keys(links).map(marker),
) {
  const save = openGameSave(sampleSave({ scene: 'Lake', ...content }));
  const scene = readSavedScene(save, 'Lake');
  if (!scene) throw new Error('The sample save has no scene');
  return savedSpots(markers, links, scene, save.mode);
}

test('knows the name and difficulty, and which scenes were visited', () => {
  const save = openGameSave(sampleSave({ name: 'Winter', mode: SurvivalMode.Stalker }));
  expect(save).toMatchObject({ name: 'Winter', mode: SurvivalMode.Stalker });
  expect(readSavedScene(save, 'Lake')).toBeUndefined();
  expect(openGameSave(sampleSave({ mode: 'Custom' })).mode).toBeUndefined();
});

test('another file is refused', () => {
  expect(() => openGameSave(new TextEncoder().encode('{"version":1}'))).toThrow();
});

describe('random groups', () => {
  const links = { a: [{ picks: [pick('A')] }], b: [{ picks: [pick('B')] }] };

  test('tell which spot the game picked', () => {
    const spots = spotsIn({ picks: [{ group: 'group', name: 'A', x: 3, z: 4 }] }, links);
    expect(spots.get('a')?.state).toBe(SpotState.Here);
    expect(spots.get('b')?.state).toBe(SpotState.LeftOut);
  });

  test('do not tell whether a chance came true as well', () => {
    const bear = { ...marker('a'), chance: 40 };
    const picks = [{ group: 'group', name: 'A', x: 3, z: 4 }];
    const spot = spotsIn({ picks }, links, [bear]).get('a');
    expect(spot?.state).toBe(SpotState.Possible);
    const random = { kind: RandomKind.Spots, of: 2, counts: {} } as const;
    expect(markerInRun({ ...bear, random }, spot)).toEqual(bear);

    const mode = SurvivalMode.Stalker;
    const certain = { ...bear, chance: { [SurvivalMode.Pilgrim]: 70, [mode]: 100 } };
    expect(spotsIn({ picks, mode }, links, [certain]).get('a')?.state).toBe(SpotState.Here);
  });

  test('that the save does not know say nothing', () => {
    expect(spotsIn({}, links).size).toBe(0);
  });
});

describe('containers', () => {
  const links = { box: [{ container: ['box'] }] };

  test('show what they hold, also before they are searched', () => {
    const spots = spotsIn({ containers: [{ id: 'box', items: ['Rope', 'NULL'] }] }, links);
    expect(spots.get('box')).toEqual({
      state: SpotState.Here,
      contents: { items: ['Rope'], isSearched: false },
    });
  });

  test('that are switched off are left out of the run', () => {
    const spots = spotsIn({ containers: [{ id: 'box', isActive: false }] }, links);
    expect(spots.get('box')?.state).toBe(SpotState.LeftOut);
  });

  test('that the player moved away or the game switched off are not there', () => {
    const containers = [{ id: 'box', items: ['Rope'] }];
    const stateAfter = (state: 'Removed' | 'OnPlayer' | 'Inactive' | undefined) =>
      spotsIn({ containers, placements: { box: state } }, links).get('box')?.state;
    expect(stateAfter(undefined)).toBe(SpotState.Here);
    expect(stateAfter('Removed')).toBe(SpotState.Gone);
    expect(stateAfter('OnPlayer')).toBe(SpotState.Gone);
    expect(stateAfter('Inactive')).toBe(SpotState.LeftOut);
  });

  test('that can be broken down still tell what they hold', () => {
    const content = {
      containers: [{ id: 'box', items: ['Rope'] }],
      breakDowns: [{ id: 'box', x: 5 }],
    };
    expect(spotsIn(content, links).get('box')?.contents?.items).toEqual(['Rope']);
  });

  test.each([
    ['always there', {}, SpotState.LeftOut],
    ['of the expansion', { expansion: Expansion.FarTerritory }, undefined],
    [
      'of the expansion with a chance',
      { expansion: Expansion.FarTerritory, chance: 60 },
      SpotState.LeftOut,
    ],
    ['a supply cache', { type: MarkerType.SupplyCache }, undefined],
  ] as const)('that the save does not have, and are %s', (_, facts, state) => {
    const spots = spotsIn({}, links, [{ ...marker('box'), ...facts }]);
    expect(spots.get('box')?.state).toBe(state);
  });
});

test.each([
  ['a plant', { plants: [{ id: 'one' }] }, 'plant', SpotState.Here],
  ['a harvested plant', { plants: [{ id: 'one', isHarvested: true }] }, 'plant', SpotState.Gone],
  ['a limb', { breakDowns: [{ id: 'one', x: 5 }] }, 'breakDown', SpotState.Here],
  ['a broken limb', { breakDowns: [{ id: 'one', isBroken: true }] }, 'breakDown', SpotState.Gone],
  ['a carcass', { carcasses: ['one'] }, 'carcass', SpotState.Here],
  ['a used up carcass', { carcasses: ['another'] }, 'carcass', SpotState.Gone],
  ['scattered sticks', { scatter: { one: [5, 7] } }, 'scatter', SpotState.Here],
  ['sticks that were picked up', { scatter: { one: [] } }, 'scatter', SpotState.Gone],
  [
    'scattered limbs of which one is broken',
    { scatter: { one: [5, 7] }, breakDowns: [{ x: 5, isBroken: true }] },
    'scatter',
    SpotState.Here,
  ],
  [
    'scattered limbs that are all broken',
    { scatter: { one: [5] }, breakDowns: [{ x: 5, isBroken: true }] },
    'scatter',
    SpotState.Gone,
  ],
  ['sticks that the game did not scatter yet', {}, 'scatter', undefined],
  ['a plant that the save does not have', {}, 'plant', undefined],
  [
    'a chair that was moved away',
    { breakDowns: [{ id: 'one' }], placements: { one: 'Removed' } },
    'breakDown',
    SpotState.Gone,
  ],
  [
    'a chair that can be moved',
    { breakDowns: [{ id: 'one' }], placements: { one: undefined } },
    'breakDown',
    SpotState.Here,
  ],
] as const)('knows %s', (_, content, kind, state) => {
  expect(spotsIn(content, { spot: [{ [kind]: ['old-id', 'one'] }] }).get('spot')?.state).toBe(
    state,
  );
});

test.each([
  ['lies near its place', { name: 'Rope', x: 11, z: 10 }, SpotState.Here],
  ['is a numbered copy', { name: 'Rope (2)', x: 10, z: 10 }, SpotState.Here],
  ['is another item', { name: 'Coal', x: 10, z: 10 }, SpotState.Gone],
  ['was dropped by the player', { name: 'Rope', x: 10, z: 10, wasTaken: true }, SpotState.Gone],
  ['lies elsewhere', { name: 'Rope', x: 13, z: 10 }, SpotState.Gone],
])('an item that %s', (_, item, state) => {
  const spots = spotsIn({ items: [item] }, { rope: [{ item: ['Rope', 10, 10] }] });
  expect(spots.get('rope')?.state).toBe(state);
});

test('a spot of one of several items tells which one lies there', () => {
  const links = { spot: [{ oneOf: [['Rope', 'Cloth'], 10, 10] }] } satisfies MarkerLinks;
  const spot = spotsIn({ items: [{ name: 'Cloth', x: 10, z: 11 }] }, links).get('spot');
  expect(spot).toEqual({ state: SpotState.Here, items: ['Cloth'] });
  const cloth: Fact = {
    kind: FactKind.SomeOf,
    count: [1, 1],
    items: [{ name: 'Cloth' }, { name: 'Rope' }],
  };
  const before: Marker = { ...marker('spot'), facts: [cloth], chance: 50 };
  expect(markerInRun(before, spot)).toEqual({ ...marker('spot'), holds: ['Cloth'] });
  expect(spotsIn({}, links).get('spot')?.state).toBe(SpotState.Gone);
});

test('an item behind a closed door is there', () => {
  const links = { key: [{ item: ['Key', 1, 2] }] } satisfies MarkerLinks;
  const key = { name: 'Key', x: 1, z: 2 };
  expect(spotsIn({ closedItems: [key] }, links).get('key')?.state).toBe(SpotState.Here);
  expect(spotsIn({}, links).get('key')?.state).toBe(SpotState.Gone);
});

test('buildings that share a plan are told apart by their doors', () => {
  const save = openGameSave(
    sampleSave({
      scene: 'Lake',
      doors: { 'door-1': 'run-1', 'door-2': 'run-2' },
      buildings: {
        'Cabin_run-2': { items: [{ name: 'Rope', x: 1, z: 1 }] },
        Office: { items: [{ name: 'Cloth', x: 1, z: 1 }] },
      },
    }),
  );
  const lake = readSavedScene(save, 'Lake');
  if (!lake) throw new Error('The sample save has no scene');
  const itemsBehind = (scene: string, doors: string[]) =>
    readSavedBuilding(save, lake, { scene, doors })?.items.map(({ name }) => name);
  expect(itemsBehind('Cabin', ['door-1'])).toBeUndefined();
  // One of several doors is enough.
  expect(itemsBehind('Cabin', ['door-1', 'door-2'])).toEqual(['Rope']);
  expect(itemsBehind('Office', ['door-1'])).toEqual(['Cloth']);
});

test('a building is known when the player was never outdoors in the region', () => {
  const save = openGameSave(sampleSave({ buildings: { Lighthouse: {}, 'Cabin_run-1': {} } }));
  const doors = ['door-1'];
  expect(readSavedBuilding(save, undefined, { scene: 'Lighthouse', doors })).toBeDefined();
  // Which of the cabins it was, only the region says.
  expect(readSavedBuilding(save, undefined, { scene: 'Cabin', doors })).toBeUndefined();
});

test('things in a basement are looked up in its own scene', () => {
  const rope = { name: 'Rope', x: 1, z: 1 };
  const save = openGameSave(
    sampleSave({ scene: 'Lake', buildings: { House: {}, Basement: { items: [rope] } } }),
  );
  const lake = readSavedScene(save, 'Lake');
  const house =
    lake &&
    readSavedBuilding(save, lake, { scene: 'House', doors: [], behind: ['Basement', 'Attic'] });
  if (!house) throw new Error('The sample save has no house');
  const links = {
    upstairs: [{ item: ['Rope', 1, 1] }],
    below: [{ item: ['Rope', 1, 1], scene: 'Basement' }],
    above: [{ item: ['Rope', 1, 1], scene: 'Attic' }],
  } satisfies MarkerLinks;
  const spots = savedSpots(Object.keys(links).map(marker), links, house, undefined);
  expect(spots.get('upstairs')?.state).toBe(SpotState.Gone);
  expect(spots.get('below')?.state).toBe(SpotState.Here);
  // The player was not in there yet.
  expect(spots.has('above')).toBe(false);
});

test('buildings with one plan each get their own things', () => {
  const [a, b] = ['a', 'b'].map((id): Marker => ({ ...marker(id), interior: 'cabin' }));
  if (!a || !b) throw new Error('unreachable');
  const plan = { src: 'interiors/cabin.svg', width: 9, height: 9 };
  const floor = {
    id: 'ground',
    kind: FloorKind.Ground,
    plan,
    stairs: [],
    markers: [marker('box')],
  };
  const interiors = new Map([['cabin', { id: 'cabin', pixelsPerMetre: 1, floors: [floor] }]]);
  const indoors = new Map([['a', new Map([['box', { state: SpotState.Gone }]])]]);
  const saved = {
    wasOutdoors: true,
    spots: new Map(),
    indoors,
    scattered: new Map(),
    unvisited: new Set(['b']),
  };
  const inRun = regionInRun({ markers: [a, b], interiors }, saved, true);
  const counts = inRun.markers.map(
    ({ interior = '' }) => inRun.interiors.get(interior)?.floors[0]?.markers.length,
  );
  expect(counts).toEqual([0, 1]);
});

test('what the player found stays when it is gone, but not what was never there', () => {
  const [taken, unseen, leftOut, hut] = ['taken', 'unseen', 'left-out', 'hut'].map(marker);
  if (!taken || !unseen || !leftOut || !hut) throw new Error('unreachable');
  const plan = { src: 'interiors/cabin.svg', width: 9, height: 9 };
  const markers = [marker('knife'), marker('coat')];
  const floor = { id: 'ground', kind: FloorKind.Ground, plan, stairs: [], markers };
  const interiors = new Map([['cabin', { id: 'cabin', pixelsPerMetre: 1, floors: [floor] }]]);
  const gone = { state: SpotState.Gone };
  const saved = {
    wasOutdoors: true,
    spots: new Map<string, SavedSpot>([
      ['taken', gone],
      ['unseen', gone],
      ['left-out', { state: SpotState.LeftOut }],
    ]),
    indoors: new Map([
      [
        'hut',
        new Map([
          ['knife', gone],
          ['coat', gone],
        ]),
      ],
    ]),
    scattered: new Map(),
    unvisited: new Set<string>(),
  };
  const contents = { markers: [taken, unseen, leftOut, { ...hut, interior: 'cabin' }], interiors };
  const inRun = regionInRun(contents, saved, true, new Set(['taken', 'left-out', 'hut/knife']));
  expect(inRun.markers.map(({ id }) => id)).toEqual(['taken', 'hut']);
  const inside = inRun.interiors.get(inRun.markers[1]?.interior ?? '');
  expect(inside?.floors[0]?.markers.map(({ id }) => id)).toEqual(['knife']);
});

test('finds the containers with nothing in them', () => {
  const holding = (items: string[]) => ({
    state: SpotState.Here,
    contents: { items, isSearched: false },
  });
  const spots = new Map<string, SavedSpot>([
    ['full', holding(['Rope'])],
    ['empty', holding([])],
    ['gone', { state: SpotState.LeftOut }],
  ]);
  const indoors = new Map([['hut', new Map([['drawer', holding([])]])]]);
  const found = emptyContainers({
    wasOutdoors: true,
    spots,
    indoors,
    scattered: new Map(),
    unvisited: new Set(),
  });
  expect([...found]).toEqual(['empty', 'hut/drawer']);
});

test('markers of other difficulties are left out of the run', () => {
  const easy = { ...marker('easy'), modes: [SurvivalMode.Pilgrim] };
  const spots = spotsIn({ mode: SurvivalMode.Stalker }, {}, [easy, marker('any')]);
  expect([...spots]).toEqual([['easy', { state: SpotState.LeftOut }]]);
});

test('a marker that is there has no chances any more', () => {
  const random = { kind: RandomKind.Spots, of: 2, counts: {} } as const;
  const before: Marker = { ...marker('box'), random, chance: 50, loot: 'list' };
  const contents = { items: ['Rope', 'Rope'], isSearched: false };
  expect(markerInRun(before, { state: SpotState.Here, contents })).toEqual({
    ...marker('box'),
    holds: ['Rope'],
  });
  const holds: Fact = { kind: FactKind.Holds, items: [{ name: 'Rope' }] };
  const buried: Fact = { kind: FactKind.Note, note: MarkerNote.SupplyCache };
  const factsOf = (facts: Fact[]) =>
    markerInRun({ ...before, facts }, { state: SpotState.Here, contents }).facts;
  expect(factsOf([holds])).toBeUndefined();
  expect(factsOf([buried, holds, holds])).toEqual([buried]);
  expect(markerInRun(before, { state: SpotState.Here }).loot).toBe('list');
  expect(markerInRun(before, { state: SpotState.LeftOut })).toBe(before);
  expect(markerInRun(before, undefined)).toBe(before);
});
