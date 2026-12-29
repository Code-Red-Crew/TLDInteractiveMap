import { describe, expect, it } from 'vitest';
import type { Interior } from '../data/interiorSchema';
import type { Marker } from '../data/schema';
import { FloorKind } from '../enums/FloorKind';
import { InsideKind } from '../enums/InsideKind';
import { MarkerType } from '../enums/MarkerType';
import { filteredInsides, insideList, openedInside } from './insideList';
import { selectionSearch } from './selection';

const marker = (id: string, more: Partial<Marker>): Marker => ({
  id,
  type: MarkerType.Building,
  name: id,
  x: 1,
  y: 1,
  ...more,
});
const interior = (id: string): Interior => ({
  id,
  pixelsPerMetre: 10,
  floors: [
    {
      id: 'ground',
      kind: FloorKind.Ground,
      plan: { src: 'interiors/a.svg', width: 10, height: 10 },
      stairs: [],
      markers: [marker('bed', {})],
    },
  ],
});

const insides = insideList(
  [
    { id: 'lake', name: 'Lake', markers: [marker('Hut', { interior: 'hut' })] },
    {
      id: 'valley',
      name: 'Valley',
      markers: [
        marker('Other hut', { interior: 'hut' }),
        marker('Hatch', {
          type: MarkerType.Bunker,
          layouts: [{ interior: 'open-cave-1-2', name: 'Full', chance: {} }],
        }),
      ],
    },
  ],
  [interior('open-cave-1-2'), interior('hut'), interior('nowhere')],
);
const all = { query: '', kind: InsideKind.All, type: undefined, regionId: undefined };
const ids = (filter: Partial<typeof all> | object) =>
  filteredInsides(insides, { ...all, ...filter }).map(({ id }) => id);

describe('insideList', () => {
  it('has each inside once, by name, with all of its places', () => {
    expect(insides.map(({ id }) => id)).toEqual(['open-cave-1-2', 'hut']);
    expect(insides[1]?.places.map(({ markerId }) => markerId)).toEqual(['Hut', 'Other hut']);
    expect(insides[0]).toMatchObject({ isOnMap: true, has3D: false, floors: 1, markers: 1 });
  });
});

describe('filteredInsides', () => {
  it('finds words in the name, the id and the regions', () => {
    expect(ids({ query: 'valley hut' })).toEqual(['hut']);
    expect(ids({ query: 'CAVE-1' })).toEqual(['open-cave-1-2']);
  });

  it('filters by kind, type and region', () => {
    expect(ids({ kind: InsideKind.OnMap })).toEqual(['open-cave-1-2']);
    expect(ids({ kind: InsideKind.Own })).toEqual(['hut']);
    expect(ids({ type: MarkerType.Bunker })).toEqual(['open-cave-1-2']);
    expect(ids({ regionId: 'lake' })).toEqual(['hut']);
  });
});

describe('openedInside', () => {
  it('finds the inside of an address, and which of its places it is', () => {
    const search = selectionSearch('valley', 'Other hut', { floorId: 'ground' });
    expect(openedInside(insides, search)).toMatchObject({ inside: { id: 'hut' }, place: 1 });
    expect(openedInside(insides, selectionSearch('valley', 'Other hut'))).toBeUndefined();
  });
});
