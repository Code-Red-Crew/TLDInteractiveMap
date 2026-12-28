import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { Edit } from '../data/editsSchema';
import { EditKind } from '../enums/EditKind';
import { EditLayer } from '../enums/EditLayer';
import { TrailLook } from '../enums/TrailLook';
import {
  editedTrails,
  fewerPoints,
  readTrails,
  smoothLine,
  staleTrailEdits,
  trailNear,
  withTrails,
} from './trails';

const faint =
  'fill="none" stroke="#96603c" stroke-width="4" stroke-dasharray="15 11" stroke-linejoin="round"/>';
const worn =
  'fill="none" stroke="#5e2a16" stroke-width="5.5" stroke-dasharray="20 10" stroke-linejoin="round"/>';
const tileAt = (x: number, ...trails: string[]) =>
  [
    `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="${x} 0 100 100">`,
    '<path d="M1 1L2 2" fill="none" stroke="#2b2721" stroke-width="1"/>',
    ...trails,
    '<path d="" fill="#bfa57d" fill-rule="evenodd" stroke="#2b2721" stroke-width="2" stroke-linejoin="round"/>',
    '</svg>',
    '',
  ].join('\n');
const long = 'M10 50L90 50.5L190 60';
const short = 'M20 20L40 20';
const tiles = [
  tileAt(0, `<path d="${long}${short}" ${faint}`, `<path d="M5 5L9 9" ${worn}`),
  tileAt(100, `<path d="${long}" ${faint}`),
];
const trails = readTrails(tiles);

test('reads every trail once, with all of its points', () => {
  expect(trails.map(({ look, points }) => [look, points.length])).toEqual([
    [TrailLook.Faint, 3],
    [TrailLook.Faint, 2],
    [TrailLook.Worn, 2],
  ]);
  expect(new Set(trails.map(({ key }) => key)).size).toBe(3);
  expect(trails[0]?.points[1]).toEqual({ x: 90, y: 50.5 });
});

test('writes the same trails back as they were', () => {
  expect(tiles.map((tile) => withTrails(tile, trails))).toEqual(tiles);
});

test('a trail is written into the tiles that it crosses now, under the roads', () => {
  const [, moved] = trails;
  if (!moved) throw new Error('no trail');
  const there = {
    ...moved,
    points: [
      { x: 150, y: 20 },
      { x: 180, y: 20 },
    ],
  };
  const [left, right] = tiles.map((tile) => withTrails(tile, [there]));
  expect(left).toBe(tileAt(0));
  expect(right).toBe(tileAt(100, `<path d="M150 20L180 20" ${faint}`));
});

describe('edits', () => {
  const target = { layer: EditLayer.Trails, item: trails[0]?.key ?? '' } as const;
  const line = {
    kind: EditKind.Line,
    look: TrailLook.Worn,
    points: [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
    ],
  } as const;

  test('change, remove and add trails', () => {
    const edits: Edit[] = [
      { ...line, ...target, points: [...line.points] },
      { kind: EditKind.Removed, layer: EditLayer.Trails, item: trails[1]?.key ?? '' },
      { ...line, layer: EditLayer.Trails, item: 'new-1', isNew: true, points: [...line.points] },
    ];
    expect(editedTrails(trails, edits)).toEqual([
      { key: target.item, look: TrailLook.Worn, points: line.points, isEdited: true },
      trails[2],
      { key: 'new-1', look: TrailLook.Worn, points: line.points, isEdited: true },
    ]);
    expect(staleTrailEdits(trails, edits)).toEqual([]);
    expect(staleTrailEdits(trails.slice(1), edits)).toEqual([edits[0]]);
  });
});

test('keeps the points that a line needs', () => {
  const bend = [
    { x: 0, y: 0 },
    { x: 50, y: 1 },
    { x: 100, y: 0 },
    { x: 100, y: 50 },
    { x: 101, y: 100 },
  ];
  expect(fewerPoints(bend, 6)).toEqual([bend[0], bend[2], bend[4]]);
  // A way around that ends where it began.
  const round = [
    { x: 0, y: 0 },
    { x: 50, y: 50 },
    { x: 0, y: 0 },
  ];
  expect(fewerPoints(round, 6)).toEqual(round);
});

test('a smooth line goes through all of its points', () => {
  const points = [
    { x: 0, y: 0 },
    { x: 60, y: 40 },
    { x: 120, y: 0 },
  ];
  const line = smoothLine(points);
  expect(line.length).toBeGreaterThan(10);
  for (const point of points) expect(line).toContainEqual(point);
  expect(smoothLine(points.slice(0, 2)).every(({ x, y }) => Math.abs(y * 1.5 - x) < 0.01)).toBe(
    true,
  );
});

test('a smooth line does not shoot past points that are close together', () => {
  // A long way, and then a short piece to the end.
  const line = smoothLine([
    { x: 1000, y: 0 },
    { x: 100, y: 0 },
    { x: 70, y: 10 },
  ]);
  expect(Math.min(...line.map(({ x }) => x))).toBe(70);
  expect(Math.max(...line.map(({ y }) => y))).toBe(10);
  expect(Math.min(...line.map(({ y }) => y))).toBeGreaterThan(-15);
  line.slice(1).forEach(({ x }, index) => expect(x).toBeLessThan(line[index]?.x ?? 0));
});

test('finds the trail beside a spot', () => {
  expect(trailNear(trails, { x: 30, y: 24 }, 8)).toBe(trails[1]);
  expect(trailNear(trails, { x: 30, y: 34 }, 8)).toBeUndefined();
});

test('the trails of a real map can be written back without a change', () => {
  const folder = 'public/maps/mystery-lake';
  const files = readdirSync(folder).filter((file) => file.endsWith('.svg'));
  const real = files.map((file) => readFileSync(`${folder}/${file}`, 'utf8'));
  const known = readTrails(real);
  expect(known.length).toBeGreaterThan(10);
  // Which of the lines comes first differs from tile to tile, and the export leaves room around a tile of its own.
  const lines = (tile: string) =>
    tile
      .split('\n')
      .filter(
        (one) =>
          !one.includes('stroke-dasharray="15 11"') && !one.includes('stroke-dasharray="20 10"'),
      );
  const written = real.map((tile) => withTrails(tile, known));
  expect(written.map(lines)).toEqual(real.map(lines));
  expect(new Set(readTrails(written).map(({ key }) => key))).toEqual(
    new Set(known.map(({ key }) => key)),
  );
});
