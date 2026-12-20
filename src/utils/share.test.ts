import { expect, test } from 'vitest';
import { ALL_MODES } from '../constants/modes';
import { MAX_SHARE_BYTES, MAX_SHARE_LENGTH, SHARE_VERSION } from '../constants/share';
import { createRun, firstProgress, progressSchema } from '../data/progress';
import type { Share } from '../data/share';
import { DrawingColor } from '../enums/DrawingColor';
import { MarkerType } from '../enums/MarkerType';
import { ShareProblem } from '../enums/ShareProblem';
import { ownAreas, ownRoutes } from './drawings';
import { ownMarkers } from './ownMarkers';
import { decodeShare, encodeShare } from './shareCode';
import { withShare } from './withShare';

const point = { x: 12, y: 34 };
const share: Share = {
  version: SHARE_VERSION,
  regionId: 'lake',
  markers: [{ type: MarkerType.Cave, name: 'Печера ❄', description: 'Dry', ...point }],
  routes: [{ name: 'Home', color: DrawingColor.Red, points: [point, { x: 5, y: 6 }] }],
  areas: [{ name: 'Bears', color: DrawingColor.Blue, ...point, radius: 50 }],
};

/** Packs any text the way a link is packed, to test links that the site would never create. */
async function pack(text: string) {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  return Buffer.from(await new Response(stream).arrayBuffer()).toString('base64url');
}

test('reads back what it packs, in any language', async () => {
  const code = await encodeShare(share);
  expect(code).toMatch(/^[\w-]+$/);
  expect(await decodeShare(code)).toEqual(share);
});

test('packs a collection that is far too large for a link, so that its length can be checked', async () => {
  const points = Array.from({ length: 500 }, () => ({
    x: Math.round(Math.random() * 9999),
    y: Math.round(Math.random() * 9999),
  }));
  const routes = Array.from({ length: 200 }, (_, i) => ({
    name: `Route ${i}`,
    color: DrawingColor.Red,
    points,
  }));
  const varied = routes.map((route, i) => ({
    ...route,
    points: points.map(({ x, y }) => ({ x: x + i * 7, y: y + i * 13 })),
  }));
  const code = await encodeShare({ ...share, routes: varied });
  expect(code.length).toBeGreaterThan(MAX_SHARE_LENGTH);
});

test('leaves out ids', async () => {
  const withIds = {
    ...share,
    markers: share.markers.map((marker) => ({ ...marker, id: 'own:1' })),
  };
  expect(await decodeShare(await encodeShare(withIds))).toEqual(share);
});

test.each([
  ['text that is not packed', 'hello'],
  ['characters that cannot be in a link', '%%%'],
  ['nothing', ''],
])('refuses %s', async (_, code) => {
  expect(await decodeShare(code)).toBe(ShareProblem.Damaged);
});

test.each([
  ['a newer version', { ...share, version: SHARE_VERSION + 1 }, ShareProblem.Newer],
  [
    'an unknown type',
    { ...share, markers: [{ ...share.markers[0], type: '?' }] },
    ShareProblem.Damaged,
  ],
  [
    'a route of one point',
    { ...share, routes: [{ ...share.routes[0], points: [point] }] },
    ShareProblem.Damaged,
  ],
])('refuses %s', async (_, data, problem) => {
  expect(await decodeShare(await pack(JSON.stringify(data)))).toBe(problem);
});

test('refuses a small link that unpacks to something huge', async () => {
  const code = await pack(JSON.stringify({ ...share, more: ' '.repeat(MAX_SHARE_BYTES * 4) }));
  expect(code.length).toBeLessThan(5000);
  expect(await decodeShare(code)).toBe(ShareProblem.Damaged);
});

test.each([true, false])('adds everything next to what is there (all runs: %s)', (inAllRuns) => {
  const start = firstProgress(createRun('Run', ALL_MODES));
  const once = withShare(start, share, inAllRuns);
  const twice = withShare(once, share, inAllRuns);

  expect(ownMarkers.inRegion(once, 'lake')).toEqual([expect.objectContaining(share.markers[0])]);
  expect(ownRoutes.inRegion(once, 'lake')).toEqual([expect.objectContaining(share.routes[0])]);
  expect(ownAreas.inRegion(once, 'lake')).toEqual([expect.objectContaining(share.areas[0])]);
  expect(Object.keys(once.sharedMarkers)).toEqual(inAllRuns ? ['lake'] : expect.anything());
  expect(ownMarkers.inRegion(twice, 'lake')).toHaveLength(2);
  expect(progressSchema.safeParse(twice).success).toBe(true);
});
