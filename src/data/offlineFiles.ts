import { OFFLINE_DOWNLOADS } from '../constants/offline';
import { fetchFile } from '../utils/fetchFile';

/** The address under which a file of the site is stored, which is the one that the page asks for. */
export const addressOf = (src: string) => import.meta.env.BASE_URL + src;

/** Whether a change to the file gives it another address, so that a stored copy is never out of date. */
const isVersioned = (src: string) => src.startsWith('assets/') || src.includes('?v=');

async function readFile(src: string): Promise<Response> {
  if (!isVersioned(src)) return fetchFile(src, 'no-cache');
  // An older version of the map or the site often has the same file.
  return (await caches.match(addressOf(src))) ?? fetchFile(src);
}

/** Stores files of the site. `onProgress` gets the part that is done, up to 1. */
export async function storeFiles(
  cache: Cache,
  files: readonly string[],
  onProgress?: (part: number) => void,
) {
  const waiting = files.values();
  let done = 0;
  let hasFailed = false;
  const download = async () => {
    for (const src of waiting) {
      if (hasFailed) return;
      try {
        await cache.put(addressOf(src), await readFile(src));
      } catch (error) {
        hasFailed = true;
        throw error;
      }
      done++;
      onProgress?.(done / files.length);
    }
  };
  // Waits for all of them, so that nothing is stored or reported any more once this has failed.
  const downloads = await Promise.allSettled(Array.from({ length: OFFLINE_DOWNLOADS }, download));
  const failed = downloads.find((one) => one.status === 'rejected');
  if (failed) throw failed.reason;
}

/** Deletes the caches whose names start like this, except one. */
export async function deleteCaches(prefix: string, keptName?: string) {
  const names = (await caches.keys()).filter(
    (name) => name.startsWith(prefix) && name !== keptName,
  );
  await Promise.all(names.map((name) => caches.delete(name)));
}
