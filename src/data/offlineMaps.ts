import { OFFLINE_CACHE_PREFIX, OFFLINE_DOWNLOADS } from '../constants/offline';
import { fetchFile } from '../utils/fetchFile';
import { regionFiles } from '../utils/regionFiles';
import { readRegionData, type RegionSummary } from './regions';

// Saved maps are in the browser's cache storage, where the service worker looks for every file of a map (see
// vite.config.ts). Each map has a cache of its own, named after its version. The data file is stored last, so a
// cache that has it is complete, and one without it was interrupted.

const regionPrefix = ({ id }: RegionSummary) => `${OFFLINE_CACHE_PREFIX}${id}.`;
const cacheName = (region: RegionSummary) => regionPrefix(region) + region.version;
const addressOf = (src: string) => import.meta.env.BASE_URL + src;

async function cachesOf(region: RegionSummary): Promise<string[]> {
  return (await caches.keys()).filter((name) => name.startsWith(regionPrefix(region)));
}

/** `isWanted`: the player chose it. `isComplete`: all of its present version is stored. */
export async function savedMap(region: RegionSummary) {
  const names = await cachesOf(region);
  const stored = names.includes(cacheName(region))
    ? await (await caches.open(cacheName(region))).match(addressOf(region.dataSrc))
    : undefined;
  return { isWanted: names.length > 0, isComplete: stored !== undefined };
}

/** Stores all files of a map, or what is missing of them, and removes older versions of it. */
export async function saveMap(region: RegionSummary, onProgress: (part: number) => void) {
  const { isWanted } = await savedMap(region);
  try {
    const cache = await caches.open(cacheName(region));
    const dataFile = await fetchFile(region.dataSrc);
    const { interiors } = await readRegionData(dataFile.clone());

    const files = regionFiles(region.image, interiors);
    const waiting = files.values();
    let done = 0;
    const download = async () => {
      for (const src of waiting) {
        // An older version of the map often has the same file.
        const response = (await caches.match(addressOf(src))) ?? (await fetchFile(src));
        await cache.put(addressOf(src), response);
        done++;
        onProgress(done / files.length);
      }
    };
    await Promise.all(Array.from({ length: OFFLINE_DOWNLOADS }, download));
    await cache.put(addressOf(region.dataSrc), dataFile);
  } catch (error) {
    // Something saved before stays: the next visit goes on from there.
    if (!isWanted) await removeMap(region);
    throw error;
  }
  const outdated = (await cachesOf(region)).filter((name) => name !== cacheName(region));
  await Promise.all(outdated.map((name) => caches.delete(name)));
}

export async function removeMap(region: RegionSummary) {
  await Promise.all((await cachesOf(region)).map((name) => caches.delete(name)));
}
