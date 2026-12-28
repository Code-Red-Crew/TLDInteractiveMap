import { CORNER_NUMBERS } from '../constants/terrainShapes';
import { expect, test } from 'vitest';
import { RAILWAY_SIZES } from '../constants/terrainShapes';
import { flatLand } from './land';
import { addTrack, onTrackAt, readTracks, trackOver } from './railwayShapes';
import { ShapeMesh, type Outline } from './shapeMesh';

const land = flatLand({ width: 100, height: 100 }, 1);
// To the east, and one metre higher after a hundred.
const tracks = readTracks([[0, 50, 2, 100, 50, 3]], land);
const wheels = RAILWAY_SIZES.sleeper.height + RAILWAY_SIZES.rail.height;

test('reads points of the map with their heights', () => {
  expect(tracks).toEqual([
    [
      { x: 0, y: 2, z: 50 },
      { x: 100, y: 3, z: 50 },
    ],
  ]);
});

test('puts a train between the rails, along the track and as steep', () => {
  const found = onTrackAt(tracks, { x: 50, z: 51, angle: 5 });
  expect(found?.spot).toEqual({ x: 50, y: 2.5 + wheels, z: 50 });
  expect(found?.angle).toBe(0);
  expect(found?.slope).toBeCloseTo(0.01);
});

test('leaves a train the way around that it stands', () => {
  const found = onTrackAt(tracks, { x: 50, z: 50, angle: 175 });
  expect(found?.angle).toBe(180);
  expect(found?.slope).toBeCloseTo(-0.01);
});

test('does not put trains on the track that lie beside it or across it', () => {
  expect(onTrackAt(tracks, { x: 50, z: 54, angle: 0 })).toBeUndefined();
  expect(onTrackAt(tracks, { x: 50, z: 50, angle: 60 })).toBeUndefined();
});

test('a deck is as high as the track over it', () => {
  const deck = (from: number) => [
    { x: 20, z: from },
    { x: 80, z: from },
    { x: 80, z: from + 10 },
    { x: 20, z: from + 10 },
  ];
  const at = trackOver(tracks, deck(45));
  expect(at?.({ x: 80, z: 45 })).toBeCloseTo(2.8, 1);
  expect(at?.({ x: 20, z: 55 })).toBeCloseTo(2.2, 1);
  expect(trackOver(tracks, deck(70))).toBeUndefined();
});

test('lies on gravel on the land, and only on its sleepers on a bridge', () => {
  const lowest = (height: number) => {
    const mesh = new ShapeMesh();
    readTracks([[0, 50, height, 100, 50, height]], land).forEach((track) =>
      addTrack(mesh, land, track),
    );
    return Math.min(...[...mesh.data()].filter((_, index) => index % CORNER_NUMBERS === 1));
  };
  expect(lowest(0.2)).toBeCloseTo(0.2 - RAILWAY_SIZES.bed.depth);
  // Over a chasm, too high for a trestle.
  expect(lowest(200)).toBeGreaterThan(199);
});

test('a bridge stands on a trestle, unless the map has a deck for it', () => {
  const size = (decks: Outline[]) => {
    const mesh = new ShapeMesh();
    readTracks([[0, 50, 20, 100, 50, 20]], land).forEach((track) =>
      addTrack(mesh, land, track, decks),
    );
    return mesh.data().length;
  };
  const deck = [
    { x: -1, z: 40 },
    { x: 101, z: 40 },
    { x: 101, z: 60 },
    { x: -1, z: 60 },
  ];
  expect(size([])).toBeGreaterThan(size([deck]));
});
