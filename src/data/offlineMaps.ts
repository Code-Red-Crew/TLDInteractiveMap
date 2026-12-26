import { OFFLINE_MAP_PREFIX } from '../constants/offline';
import { fetchFile } from '../utils/fetchFile';
import { regionFiles } from '../utils/regionFiles';
import { addressOf, deleteCaches, storeFiles } from './offlineFiles';
import { readRegionData, type RegionSummary } from './regions';

// Saved maps are in the browser's cache storage, where `public/sw.js` looks for every file of a map. Each map has
// a cache of its own, named after its version. The data file is stored last, so a cache that has it is complete,
// and one without it was interrupted.

const regionPrefix = ({ id }: RegionSummary) => `${OFFLINE_MAP_PREFIX}${id}.`;
const cacheName = (region: RegionSummary) => regionPrefix(region) + region.version;

export const hasSavedMaps = async () =>
  (await caches.keys()).some((name) => name.startsWith(OFFLINE_MAP_PREFIX));

/** `isWanted`: the player chose it. `isComplete`: all of its present version is stored. */
export async function savedMap(region: RegionSummary) {
  const names = (await caches.keys()).filter((name) => name.startsWith(regionPrefix(region)));
  const stored = names.includes(cacheName(region))
    ? await (await caches.open(cacheName(region))).match(addressOf(region.dataSrc))
    : undefined;
  return { isWanted: names.length > 0, isComplete: stored !== undefined };
}

/** Stores all files of a map, or what is missing of them. Older versions stay until `removeOldVersions`. */
export async function saveMap(region: RegionSummary, onProgress: (part: number) => void) {
  const { isWanted } = await savedMap(region);
  try {
    const cache = await caches.open(cacheName(region));
    const dataFile = await fetchFile(region.dataSrc);
    const { interiors } = await readRegionData(dataFile.clone());
    const files = regionFiles(region.image, interiors);
    if (region.saveLinksSrc !== undefined) files.push(region.saveLinksSrc);
    await storeFiles(cache, files, onProgress);
    await cache.put(addressOf(region.dataSrc), dataFile);
  } catch (error) {
    // Something saved before stays: the next visit goes on from there.
    if (!isWanted) await removeMap(region);
    throw error;
  }
}

/** To be done once the stored site uses the present version. Before that, it opens the older one. */
export const removeOldVersions = (region: RegionSummary) =>
  deleteCaches(regionPrefix(region), cacheName(region));

export const removeMap = (region: RegionSummary) => deleteCaches(regionPrefix(region));
