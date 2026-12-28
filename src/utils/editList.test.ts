import { expect, test } from 'vitest';
import type { Edit } from '../data/editsSchema';
import type { Marker } from '../data/schema';
import { EditKind } from '../enums/EditKind';
import { EditLayer } from '../enums/EditLayer';
import { TrailLook } from '../enums/TrailLook';
import type { EditItem, PlacedItem } from '../types/editItem';
import {
  freeKey,
  tidyPlacement,
  withCopy,
  withMarkerData,
  withoutEdit,
  withPlacement,
  withRemoved,
  withTrailCut,
} from './editList';

const item: EditItem = {
  layer: EditLayer.Trees,
  key: 'oak',
  placement: { x: 1, y: 1 },
  look: 'oak',
  at: () => ({}),
};
const placed = (key: string): PlacedItem => ({
  id: `trees/${key}`,
  item,
  key,
  placement: item.placement,
  isEdited: false,
});
const target = { layer: EditLayer.Trees, item: 'oak' };

test('a thing has one edit, however often it is moved', () => {
  const once = withPlacement([], placed('oak'), { x: 2, y: 2 });
  const twice = withPlacement(once, placed('oak'), { x: 3, y: 3 });
  expect(twice).toEqual([{ kind: EditKind.Changed, ...target, to: { x: 3, y: 3 } }]);
  expect(withoutEdit(twice, target)).toEqual([]);
});

test('the same thing on another floor is another thing', () => {
  const upstairs = withPlacement([], placed('oak'), { x: 2, y: 2 }, 'upper');
  expect(withPlacement(upstairs, placed('oak'), { x: 3, y: 3 }, 'ground')).toHaveLength(2);
});

test('a copy stays a copy when it is moved, and is forgotten when it is removed', () => {
  const copied = withCopy([], placed('oak'), 'oak-2', { x: 5, y: 5 });
  const moved = withPlacement(copied, placed('oak-2'), { x: 6, y: 6 });
  expect(moved).toEqual([
    { kind: EditKind.Copied, ...target, item: 'oak-2', copyOf: 'oak', to: { x: 6, y: 6 } },
  ]);
  // A copy of a copy looks like the exported one too.
  expect(withCopy(moved, placed('oak-2'), 'oak-3', { x: 7, y: 7 })[1]).toMatchObject({
    copyOf: 'oak',
  });
  expect(withRemoved(moved, placed('oak-2'))).toEqual([]);
});

test('what was exported is remembered as removed, also after a move', () => {
  const moved = withPlacement([], placed('oak'), { x: 2, y: 2 });
  expect(withRemoved(moved, placed('oak'))).toEqual([{ kind: EditKind.Removed, ...target }]);
});

test('a new marker takes what it is along into its copy', () => {
  const marker = { id: 'cabin', type: 'cave', name: 'Cabin', x: 1, y: 1 } as never;
  const edits: Edit[] = [
    {
      kind: EditKind.NewMarker,
      layer: EditLayer.Markers,
      item: 'cabin',
      marker,
      to: { x: 1, y: 1 },
    },
  ];
  const one = { ...placed('cabin'), item: { ...item, layer: EditLayer.Markers, key: 'cabin' } };
  const [, copy] = withCopy(edits, one, 'cabin-2', { x: 9, y: 9 });
  expect(copy).toMatchObject({ item: 'cabin-2', marker: { id: 'cabin-2', name: 'Cabin' } });
  expect(withRemoved(edits, one)).toEqual([]);
});

test('a cut trail goes on as two, and undoes itself as one', () => {
  const [a, b, c] = [
    { x: 0, y: 0 },
    { x: 9, y: 0 },
    { x: 9, y: 9 },
  ];
  if (!a || !b || !c) throw new Error('no points');
  const trail = { item: 'trail-1', look: TrailLook.Worn };
  const line = { kind: EditKind.Line, layer: EditLayer.Trails, look: TrailLook.Worn };
  expect(
    withTrailCut(
      [],
      trail,
      [
        [a, b],
        [b, c],
      ],
      'new-1',
    ),
  ).toEqual([
    { ...line, item: 'trail-1', points: [a, b] },
    { ...line, item: 'new-1', points: [b, c], isNew: true },
  ]);
  expect(withTrailCut([], trail, [[b, c]], 'new-1')).toEqual([
    { ...line, item: 'trail-1', points: [b, c] },
  ]);
  expect(withTrailCut([], trail, [], 'new-1')).toMatchObject([
    { kind: EditKind.Removed, item: 'trail-1' },
  ]);
});

test('data of a marker is kept beside its place', () => {
  const exported = { id: 'cabin', type: 'cave', name: 'Cabin', x: 1, y: 1 } as never as Marker;
  const markerOf = (key: string): PlacedItem => ({
    ...placed(key),
    item: { ...item, layer: EditLayer.Markers, key: 'cabin', marker: exported },
  });
  const named = withMarkerData([], markerOf('cabin'), { ...exported, name: 'Hut' }, exported);
  const change = { set: { name: 'Hut' } };
  expect(named).toMatchObject([{ kind: EditKind.Changed, to: item.placement, change }]);
  expect(withPlacement(named, markerOf('cabin'), { x: 9, y: 9 })).toMatchObject([
    { to: { x: 9, y: 9 }, change },
  ]);
  // A copy says the same as what it was made from.
  expect(withCopy(named, markerOf('cabin'), 'cabin-2', { x: 5, y: 5 })[1]).toMatchObject({
    change,
  });
  const back = withMarkerData(named, markerOf('cabin'), exported, exported);
  expect(back[0]).not.toMatchObject({ change: expect.anything() });
});

test('keys that are used are not given again', () => {
  expect(freeKey('oak', new Set(['oak-2', 'oak-3']))).toBe('oak-4');
});

test('placements stay on the map and are rounded', () => {
  const size = { width: 100, height: 50 };
  expect(
    tidyPlacement({ x: -3, y: 70, height: 1.234, turn: -90, scale: 1.005 }, EditLayer.Trees, size),
  ).toEqual({ x: 0, y: 50, height: 1.23, turn: 270, scale: expect.closeTo(1, 1) });
  expect(tidyPlacement({ x: 1.6, y: 2.4 }, EditLayer.Markers, size)).toEqual({ x: 2, y: 2 });
  expect(tidyPlacement({ x: 1, y: 1, turn: 359.99 }, EditLayer.Trees, size).turn).toBe(0);
});
