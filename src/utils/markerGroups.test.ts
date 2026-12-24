import { expect, test } from 'vitest';
import { UNGROUPED_ZOOM } from '../constants/markerGroups';
import type { Marker } from '../data/schema';
import { IconSize } from '../enums/IconSize';
import { MarkerType } from '../enums/MarkerType';
import { RandomKind } from '../enums/RandomKind';
import { drawnMarkers } from './drawnMarkers';
import { groupedMarkers, zoomToSplit } from './markerGroups';

const marker = (id: string, x: number, more: Partial<Marker> = {}): Marker => ({
  id,
  type: MarkerType.Wood,
  name: id,
  x,
  y: 100,
  ...more,
});
const draw = (markers: readonly Marker[], selectedId?: string, foundIds: string[] = []) =>
  drawnMarkers(markers, { iconSize: IconSize.Medium, foundIds: new Set(foundIds), selectedId });
const sizes = (drawn: ReturnType<typeof draw>, zoom = 0) =>
  groupedMarkers(drawn, zoom).map(({ members }) => members?.length ?? 1);

test('markers of one type that lie over each other are one, in the middle of them', () => {
  const [group, ...others] = groupedMarkers(draw([marker('a', 100), marker('b', 120)]), 0);
  expect(others).toEqual([]);
  expect(group?.spot).toEqual({ x: 110, y: 100 });
  expect(group?.look.count).toBe(2);
  expect(group?.members?.map(({ name }) => name)).toEqual(['a', 'b']);
});

test('no marker is lost, and they come apart when the map is zoomed in', () => {
  const drawn = draw([0, 10, 20, 60, 70, 200].map((x) => marker(`m${x}`, x)));
  expect(sizes(drawn, -3)).toEqual([6]);
  expect(sizes(drawn).reduce((sum, size) => sum + size)).toBe(6);
  expect(sizes(drawn, UNGROUPED_ZOOM)).toEqual([1, 1, 1, 1, 1, 1]);
});

test('far away, all types of one legend group are together', () => {
  const near = [marker('a', 100), marker('coal', 101, { type: MarkerType.Coal })];
  const others = [marker('wolf', 102, { type: MarkerType.Wolf })];
  expect(sizes(draw([...near, ...others]), -2)).toEqual([2, 1]);
  expect(sizes(draw([...near, ...others]))).toEqual([1, 1, 1]);
});

test('other types, found markers and the open one stay apart', () => {
  const near = [marker('a', 100), marker('b', 101), marker('c', 102)];
  expect(sizes(draw([marker('a', 100), marker('coal', 101, { type: MarkerType.Coal })]))).toEqual([
    1, 1,
  ]);
  expect(sizes(draw(near, undefined, ['a']))).toEqual([1, 2]);
  expect(sizes(draw(near, 'b'))).toEqual([2, 1]);
});

test('a rope climb never disappears in a group', () => {
  const climb = { bottom: { x: 100, y: 120 }, height: 9, hasRope: true };
  const ropes = ['a', 'b'].map((id) => marker(id, 100, { type: MarkerType.RopeClimb, climb }));
  // Each has two ends.
  expect(sizes(draw(ropes))).toEqual([1, 1, 1, 1]);
});

test('a group is maybe there only when all of its markers are', () => {
  const chance = { chance: 50 };
  const random: Partial<Marker> = { random: { kind: RandomKind.Spots, of: 2, counts: {} } };
  const look = (markers: Marker[]) => groupedMarkers(draw(markers), 0)[0]?.look;
  const [a, b] = [marker('a', 100, chance), marker('b', 101, chance)];
  expect(look([a, b])).toMatchObject({ isRandom: false, hasChance: true });
  expect(look([a, marker('c', 101, random)])).toMatchObject({ isRandom: true, hasChance: true });
  expect(look([a, marker('d', 101)])).toMatchObject({ isRandom: false, hasChance: false });
});

test('opening a group zooms in at least one level, and at most to where all are apart', () => {
  const frame = { width: 800, height: 600 };
  expect(zoomToSplit(draw([marker('a', 0), marker('b', 600)]), frame, -3)).toBe(-1);
  expect(zoomToSplit(draw([marker('a', 0), marker('b', 600)]), frame, -1)).toBe(0);
  expect(zoomToSplit(draw([marker('a', 0), marker('b', 0)]), frame, -1)).toBe(UNGROUPED_ZOOM);
});
