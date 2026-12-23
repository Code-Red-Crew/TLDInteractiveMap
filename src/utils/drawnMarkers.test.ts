import { expect, test } from 'vitest';
import type { Marker } from '../data/schema';
import { IconSize } from '../enums/IconSize';
import { MarkerType } from '../enums/MarkerType';
import { RandomKind } from '../enums/RandomKind';
import { drawnMarkers } from './drawnMarkers';

const cave: Marker = { id: 'cave', type: MarkerType.Cave, name: 'Cave', x: 10, y: 50 };
const rope: Marker = {
  id: 'rope',
  type: MarkerType.RopeClimb,
  name: 'Rope',
  climb: { bottom: { x: 10, y: 30 }, height: 50, hasRope: false },
  x: 10,
  y: 20,
};
const state = { iconSize: IconSize.Medium, foundIds: new Set<string>(), selectedId: undefined };

test('lower markers are drawn later, then rope climbs, and the open one last', () => {
  const higher: Marker = { ...cave, id: 'higher', name: 'Higher cave', y: 5 };
  const names = (selectedId?: string) =>
    drawnMarkers([rope, cave, higher], { ...state, selectedId }).map(({ name }) => name);
  // The top of a climb covers the end of its rope, which is drawn with the bottom.
  expect(names()).toEqual(['Higher cave', 'Cave', 'Rope, bottom', 'Rope']);
  expect(names('higher')).toEqual(['Cave', 'Rope, bottom', 'Rope', 'Higher cave']);
});

test('a rope climb gets a second badge at its bottom, with the rope up to its top', () => {
  const bottom = drawnMarkers([rope], state).find((drawn) => drawn.rope);
  expect(bottom?.spot).toEqual({ x: 10, y: 30 });
  expect(bottom?.rope).toMatchObject({ top: { x: 10, y: 20 }, isMissing: true });
});

test('carries what changes the look of a marker', () => {
  const random: Marker = { ...cave, random: { kind: RandomKind.Spots, of: 3, counts: {} } };
  const [drawn] = drawnMarkers([random], {
    iconSize: IconSize.Large,
    foundIds: new Set(['cave']),
    selectedId: 'cave',
  });
  expect(drawn?.isFound).toBe(true);
  expect(drawn?.look).toMatchObject({ size: 38, isRandom: true, isSelected: true, isOwn: false });
});

test('markers that are not highlighted are faded and lie below, but not the open one', () => {
  const lower: Marker = { ...cave, id: 'lower', name: 'Lower cave', y: 90 };
  const drawn = drawnMarkers([cave, lower, rope], {
    ...state,
    selectedId: 'rope',
    highlightedIds: new Set(['cave']),
  });
  expect(drawn.map(({ name, isFaded }) => [name, isFaded])).toEqual([
    ['Lower cave', true],
    ['Cave', false],
    ['Rope, bottom', false],
    ['Rope', false],
  ]);
});
