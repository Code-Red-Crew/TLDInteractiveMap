import { expect, test } from 'vitest';
import { MarkerType } from '../enums/MarkerType';
import {
  translateRegionData,
  translateSaveLinks,
  translateSearchIndex,
  translateSummary,
} from './translateNames';

const nameOf = (name: string) => `*${name}`;
const image = { src: 'maps/lake.webp', width: 100, height: 100 };
const leadsTo = [{ region: 'valley', name: 'Valley', through: ['Mine'] }];
const door = {
  id: 'door',
  type: MarkerType.Door,
  name: 'Hatch',
  expansionName: 'Vault',
  leadsTo,
  opens: { name: 'Cellar', place: { region: 'lake', marker: 'cabin' } },
  layouts: [{ interior: 'cellar', name: 'Full', chance: {} }],
  loot: 'box',
  x: 1,
  y: 2,
};
const translatedDoor = {
  ...door,
  name: '*Hatch',
  expansionName: '*Vault',
  leadsTo: [{ region: 'valley', name: '*Valley', through: ['*Mine'] }],
  opens: { ...door.opens, name: '*Cellar' },
  layouts: [{ interior: 'cellar', name: '*Full', chance: {} }],
};
const loot = { box: { items: [{ name: 'Rope', chance: 5 }] } };
const translatedLoot = { box: { items: [{ name: '*Rope', chance: 5 }] } };
const plan = { src: 'interiors/cellar.svg', width: 10, height: 10 };

test('translates every name of a region, and leaves the ids', () => {
  const place = { name: 'Dock', x: 3, y: 4 };
  const region = { id: 'lake', name: 'Lake', image, places: [place], markers: [door] };
  const floor = { id: 'ground', kind: 'ground' as never, plan, stairs: [], markers: [door] };
  const cellar = { id: 'cellar', pixelsPerMetre: 1, floors: [floor] };

  expect(translateRegionData({ region, interiors: [cellar], loot }, nameOf)).toEqual({
    region: {
      ...region,
      name: '*Lake',
      places: [{ ...place, name: '*Dock' }],
      markers: [translatedDoor],
    },
    interiors: [{ ...cellar, floors: [{ ...floor, markers: [translatedDoor] }] }],
    loot: translatedLoot,
  });
});

test('translates the region list with its exits', () => {
  const exit = { id: 'door', name: 'Hatch', leadsTo };
  const summary = {
    id: 'lake',
    name: 'Lake',
    image,
    dataSrc: '',
    exits: [exit],
    markerCount: 1,
    version: '',
    bytes: 1,
  };
  expect(translateSummary(summary, nameOf)).toEqual({
    ...summary,
    name: '*Lake',
    exits: [{ ...exit, name: '*Hatch', leadsTo: translatedDoor.leadsTo }],
  });
});

test('translates what the search finds', () => {
  const marker = { id: 'door', type: MarkerType.Door, name: 'Hatch' };
  const index = {
    regions: [{ id: 'lake', name: 'Lake', places: [], markers: [marker] }],
    interiors: [{ id: 'cellar', floors: [{ id: 'ground', markers: [marker] }] }],
    loot,
  };
  const translated = { ...marker, name: '*Hatch' };
  expect(translateSearchIndex(index, nameOf)).toEqual({
    regions: [{ id: 'lake', name: '*Lake', places: [], markers: [translated] }],
    interiors: [{ id: 'cellar', floors: [{ id: 'ground', markers: [translated] }] }],
    loot: translatedLoot,
  });
});

test('translates what players call the items, not their names in the files of the game', () => {
  const map = { left: 0, top: 0, pixelsPerMetre: 1 };
  const links = { scene: 'Lake', map, markers: {}, buildings: {}, shuffled: {}, interiors: {} };
  const translated = translateSaveLinks({ ...links, itemNames: { Rope: 'Long rope' } }, nameOf);
  expect(translated.itemNames).toEqual({ Rope: '*Long rope' });
});
