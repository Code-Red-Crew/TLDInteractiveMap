import * as z from 'zod';
import { OFFLINE_SITE_PREFIX, SITE_FILES_PATH, START_PAGE } from '../constants/offline';
import { fetchFile } from '../utils/fetchFile';
import { addressOf, deleteCaches, storeFiles } from './offlineFiles';

// A saved map is of no use when the site cannot open. So the site is stored along with the first one, and
// `public/sw.js` answers with it when there is no internet. Players without saved maps have neither.

const siteFilesSchema = z.strictObject({ version: z.string(), files: z.array(z.string()) });

export type SiteFiles = z.infer<typeof siteFilesSchema>;

/** Whether this browser can open the site without internet. The development server has no list of its files. */
export const canStoreSite = () =>
  import.meta.env.PROD && 'caches' in window && 'serviceWorker' in navigator;

/** Stores the newest version of the site, unless it is there, and sees to it that it opens without internet. */
export async function storeSite() {
  const list = await fetchFile(SITE_FILES_PATH, 'no-cache');
  const { version, files } = siteFilesSchema.parse(await list.json());
  const name = OFFLINE_SITE_PREFIX + version;
  const cache = await caches.open(name);
  if (!(await cache.match(addressOf(START_PAGE)))) {
    await storeFiles(
      cache,
      files.filter((file) => file !== START_PAGE),
    );
    await storeFiles(cache, [START_PAGE]);
  }
  await deleteCaches(OFFLINE_SITE_PREFIX, name);

  await navigator.serviceWorker.register(addressOf('sw.js'));
  await navigator.serviceWorker.ready;
}

export async function removeSite() {
  await deleteCaches(OFFLINE_SITE_PREFIX);
  const worker = await navigator.serviceWorker.getRegistration(import.meta.env.BASE_URL);
  await worker?.unregister();
}
