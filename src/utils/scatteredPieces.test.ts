import { expect, test } from 'vitest';
import { sampleSave } from '../../e2e/gameSave';
import type { MarkerLinks } from '../data/saveLinksSchema';
import type { Marker } from '../data/schema';
import { MarkerType } from '../enums/MarkerType';
import { SpotState } from '../enums/SpotState';
import type { ScatteredPieces } from '../types/gameSave';
import { openGameSave, readSavedScene } from './gameSave';
import { regionInRun } from './savedSpots';
import { scatteredPieces, withPieces } from './scatteredPieces';

const area: Marker = { id: 'area', type: MarkerType.Stone, name: 'Stone', x: 1, y: 1, chance: 50 };
const map = { left: -10, top: 20, pixelsPerMetre: 2 };

function piecesIn(content: Parameters<typeof sampleSave>[0], links: MarkerLinks) {
  const save = openGameSave(sampleSave({ scene: 'Lake', ...content }));
  const scene = readSavedScene(save, 'Lake');
  if (!scene) throw new Error('The sample save has no scene');
  return scatteredPieces([area], links, scene, { map, itemNames: { Stone: 'Small stone' } });
}

const places = (pieces: ReadonlyMap<string, ScatteredPieces>) =>
  pieces.get('area')?.pieces.map(({ x, y }) => [x, y]);

test('each thing is where it lies, without what is broken', () => {
  const content = { scatter: { one: [5, 7, 9] }, breakDowns: [{ x: 7, isBroken: true }] };
  const pieces = piecesIn(content, { area: [{ scatter: ['one'] }] });
  expect(pieces.get('area')).toEqual({
    isAll: true,
    pieces: [
      { id: 'area~50~0', type: MarkerType.Stone, name: 'Small stone', x: 30, y: 40 },
      { id: 'area~90~0', type: MarkerType.Stone, name: 'Small stone', x: 38, y: 40 },
    ],
  });
});

test('an area with nothing left has none', () => {
  expect(piecesIn({ scatter: { one: [] } }, { area: [{ scatter: ['one'] }] }).size).toBe(0);
  expect(piecesIn({}, { area: [{ scatter: ['one'] }] }).size).toBe(0);
});

test('a place that the game did not pick has none', () => {
  const pick = { group: ['group'], name: 'A', x: 1, z: 1 };
  const content = {
    scatter: { one: [5], two: [9] },
    picks: [{ group: 'group', name: 'B', x: 1, z: 1 }],
  };
  const links = { area: [{ scatter: ['one'], picks: [pick] }, { scatter: ['two'] }] };
  expect(places(piecesIn(content, links))).toEqual([[38, 40]]);
});

test('the area stays while a part of it is not scattered yet', () => {
  const inRun = (links: MarkerLinks) => {
    const scattered = piecesIn({ scatter: { one: [5] } }, links);
    const spots = withPieces(new Map([['area', { state: SpotState.Here }]]), scattered);
    expect([...spots.keys()]).toEqual(['area~50~0']);
    const saved = {
      wasOutdoors: true,
      spots,
      indoors: new Map(),
      scattered,
      unvisited: new Set<string>(),
    };
    return regionInRun({ markers: [area], interiors: new Map() }, saved, true).markers;
  };
  expect(inRun({ area: [{ scatter: ['one'] }] }).map(({ id }) => id)).toEqual(['area~50~0']);
  expect(inRun({ area: [{ scatter: ['one'] }, { scatter: ['two'] }] })[0]).toEqual(area);
});
