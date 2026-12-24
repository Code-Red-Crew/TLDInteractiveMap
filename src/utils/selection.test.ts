import { describe, expect, test } from 'vitest';
import type { Interior } from '../data/interiorSchema';
import type { Marker, Region } from '../data/schema';
import { FloorKind } from '../enums/FloorKind';
import { MarkerType } from '../enums/MarkerType';
import { findRegion, findSelection, regionPageSearch, selectionSearch } from './selection';

const cave: Marker = { id: 'cave', type: MarkerType.Cave, name: 'Cave', x: 0, y: 0 };
const image = { src: 'maps/test.webp', width: 100, height: 100 };
const first: Region = { id: 'first', name: 'First', image, places: [], markers: [cave] };
const second: Region = { id: 'second', name: 'Second', image, places: [], markers: [cave] };
const regions = [first, second];
const interiors = new Map<string, Interior>();

test('reads back the link it creates', () => {
  const link = selectionSearch('second', 'cave');
  expect(findRegion(link, regions)).toBe(second);
  expect(findSelection(link, second, interiors)).toEqual({ marker: cave });
  expect(findSelection(selectionSearch('second'), second, interiors)).toEqual({});
});

test.each([
  ['no parameters', ''],
  ['an unknown region', '?region=nope'],
  ['a marker of an unknown region', '?region=nope&marker=cave'],
  ['a marker without a region', '?marker=cave'],
])('finds no region for %s', (_, search) => {
  expect(findRegion(search, regions)).toBeUndefined();
});

test('ignores an unknown marker', () => {
  const search = '?region=first&marker=nope';
  expect(findRegion(search, regions)).toBe(first);
  expect(findSelection(search, first, interiors)).toEqual({});
});

test.each([
  ['the page of a region', '/map/second/', '', '?region=second'],
  ['the page of a region without a slash', '/map/second', '', '?region=second'],
  ['the home page', '/map/', '', undefined],
  ['an unknown page', '/map/nope/', '', undefined],
  ['a page with a region in its address', '/map/second/', '?region=first', undefined],
])('reads the region of %s', (_, pathname, search, expected) => {
  expect(regionPageSearch({ pathname, search }, regions)).toBe(expected);
});

describe('inside a building', () => {
  const lamp: Marker = { id: 'lamp', type: MarkerType.FireAndLight, name: 'Lamp', x: 1, y: 1 };
  const floor = (id: string, kind: FloorKind, markers: Marker[]) => ({
    id,
    kind,
    plan: { src: `interiors/cabin/${id}.svg`, width: 10, height: 10 },
    stairs: [],
    markers,
  });
  const cabin: Interior = {
    id: 'cabin',
    pixelsPerMetre: 50,
    floors: [floor('loft', FloorKind.Loft, [lamp]), floor('ground', FloorKind.Ground, [])],
  };
  const building = (id: string): Marker => ({ ...cave, id, interior: 'cabin' });
  const lake = { ...first, markers: [building('north'), building('south'), cave] };
  const find = (search: string) => findSelection(search, lake, new Map([[cabin.id, cabin]])).inside;

  test('reads back a link to a marker, with an id that belongs to its building', () => {
    const inside = find(selectionSearch('first', 'south', { floorId: 'loft', itemId: 'lamp' }));
    expect(inside?.building.id).toBe('south');
    expect(inside?.floor.id).toBe('loft');
    expect(inside?.item?.id).toBe('south/lamp');
  });

  test('stays outside without a floor', () => {
    expect(find(selectionSearch('first', 'south'))).toBeUndefined();
  });

  test.each([
    ['a marker that moved to another floor', { floorId: 'ground', itemId: 'lamp' }, 'loft'],
    ['a floor that is gone', { floorId: 'attic' }, 'ground'],
    ['a marker that is gone', { floorId: 'loft', itemId: 'nope' }, 'loft'],
  ])('still opens %s', (_, spot, floorId) => {
    expect(find(selectionSearch('first', 'north', spot))?.floor.id).toBe(floorId);
  });

  test('opens the layout that a link names, and none when it names no known one', () => {
    const layout = { interior: 'cabin', name: 'Stocked', chance: {} };
    const hatch = { ...lake, markers: [{ ...cave, id: 'hatch', layouts: [layout] }] };
    const open = (layoutId?: string) =>
      findSelection(
        selectionSearch('first', 'hatch', { layoutId, floorId: 'ground' }),
        hatch,
        new Map([[cabin.id, cabin]]),
      ).inside;
    expect(open('cabin')).toMatchObject({ layout, interior: cabin, building: { id: 'hatch' } });
    expect(open('gone')).toBeUndefined();
    expect(open()).toBeUndefined();
  });

  test('ignores a floor for a marker that has no inside', () => {
    expect(find(selectionSearch('first', 'cave', { floorId: 'ground' }))).toBeUndefined();
  });
});
