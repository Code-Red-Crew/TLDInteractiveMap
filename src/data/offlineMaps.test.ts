import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { hasSavedMaps, removeMap, removeOldVersions, savedMap, saveMap } from './offlineMaps';
import type { RegionSummary } from './regions';

const image = { src: 'maps/lake.webp?v=1', width: 10, height: 10 };
const data = {
  region: { id: 'lake', name: 'Lake', image, places: [], markers: [] },
  interiors: [],
  loot: {},
};
const summary = (version: string): RegionSummary => ({
  id: 'lake',
  name: 'Lake',
  image,
  dataSrc: `data/lake.json?v=${version}`,
  saveLinksSrc: 'data/lake.save.json?v=1',
  version,
  bytes: 1,
  exits: [],
  markerCount: 0,
});
const ignore = () => {};

/** The part of the browser's cache storage that is used here. */
function createCaches() {
  const stored = new Map<string, Map<string, Response>>();
  return {
    keys: async () => [...stored.keys()],
    delete: async (name: string) => stored.delete(name),
    match: async (url: string) =>
      [...stored.values()].flatMap((cache) => cache.get(url) ?? [])[0]?.clone(),
    open: async (name: string) => {
      const files = stored.get(name) ?? new Map<string, Response>();
      stored.set(name, files);
      return {
        match: async (url: string) => files.get(url)?.clone(),
        put: async (url: string, response: Response) => void files.set(url, response),
      };
    },
  };
}

let fetched: string[];
let broken: string | undefined;
let slow: string | undefined;

beforeEach(() => {
  fetched = [];
  broken = undefined;
  slow = undefined;
  vi.stubGlobal('caches', createCaches());
  vi.stubGlobal('fetch', async (url: string) => {
    fetched.push(url);
    if (slow && url.includes(slow)) await new Promise((resolve) => setTimeout(resolve, 20));
    if (broken && url.includes(broken)) return new Response(null, { status: 404 });
    return new Response(url.includes('.json') ? JSON.stringify(data) : 'image');
  });
});
afterEach(() => vi.unstubAllGlobals());

test('saves a map with all its files and removes it again', async () => {
  const parts: number[] = [];
  await saveMap(summary('a'), (part) => parts.push(part));
  expect(parts).toEqual([0.5, 1]);
  expect(fetched).toEqual([
    '/data/lake.json?v=a',
    '/maps/lake.webp?v=1',
    '/data/lake.save.json?v=1',
  ]);
  expect(await savedMap(summary('a'))).toEqual({ isWanted: true, isComplete: true });
  expect(await hasSavedMaps()).toBe(true);
  await removeMap(summary('a'));
  expect(await savedMap(summary('a'))).toEqual({ isWanted: false, isComplete: false });
  expect(await hasSavedMaps()).toBe(false);
});

test('leaves nothing behind when saving fails', async () => {
  broken = 'lake.webp';
  await expect(saveMap(summary('a'), ignore)).rejects.toThrow('404');
  expect(await savedMap(summary('a'))).toEqual({ isWanted: false, isComplete: false });
});

test('reports no progress any more once saving has failed', async () => {
  broken = 'lake.webp';
  slow = 'lake.save.json';
  let hasFailed = false;
  const lateParts: number[] = [];
  const onProgress = (part: number) => {
    if (hasFailed) lateParts.push(part);
  };
  await saveMap(summary('a'), onProgress).catch(() => {
    hasFailed = true;
  });
  await new Promise((resolve) => setTimeout(resolve, 40));
  expect(hasFailed).toBe(true);
  expect(lateParts).toEqual([]);
});

test('a new version downloads only what changed, and the old one stays until it is removed', async () => {
  await saveMap(summary('a'), ignore);
  expect(await savedMap(summary('b'))).toEqual({ isWanted: true, isComplete: false });
  fetched = [];
  await saveMap(summary('b'), ignore);
  expect(fetched).toEqual(['/data/lake.json?v=b']);
  expect(await savedMap(summary('b'))).toEqual({ isWanted: true, isComplete: true });
  expect(await savedMap(summary('a'))).toEqual({ isWanted: true, isComplete: true });
  await removeOldVersions(summary('b'));
  expect(await savedMap(summary('b'))).toEqual({ isWanted: true, isComplete: true });
  expect(await savedMap(summary('a'))).toEqual({ isWanted: true, isComplete: false });
});

test('keeps the old version when a new one cannot be saved', async () => {
  await saveMap(summary('a'), ignore);
  broken = 'v=b';
  await expect(saveMap(summary('b'), ignore)).rejects.toThrow('404');
  expect(await savedMap(summary('a'))).toEqual({ isWanted: true, isComplete: true });
});

test('does not touch other maps', async () => {
  await saveMap(summary('a'), ignore);
  await removeMap({ ...summary('a'), id: 'lake-2' });
  expect((await savedMap(summary('a'))).isComplete).toBe(true);
});
