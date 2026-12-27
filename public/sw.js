// Opens the site without internet, for players who saved maps. `src/data/offlineSite.ts` stores the files and
// starts this worker. With internet, the pages always come from the server, so nobody is left with an old site.
//
// Until December 2026 another worker at this address stored the site for everyone. Browsers that still have it get
// this one instead, which deletes that copy. Never move or remove this file: a player can come back after a long
// time, and a browser keeps the old worker when it finds no new one here.

const MAP_PREFIX = 'tld-interactive-map.offline.';

// Sent by the "Reload" button of the old site. Without it, this waits until all tabs of the old site are closed.
self.addEventListener('message', ({ data }) => {
  if (data?.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (event) => event.waitUntil(removeOldSite()));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(request.mode === 'navigate' ? openPage(request) : readFile(request));
});

async function removeOldSite() {
  // Other sites on the same domain share the storage, so delete only what belongs to this one.
  const names = await caches.keys();
  const old = names.filter(
    (name) => name.startsWith('workbox-') && name.endsWith(self.registration.scope),
  );
  await Promise.all(old.map((name) => caches.delete(name)));
  // Maps saved on the old site are kept, and the page brings them up to date. Without maps, this is not needed.
  if (!names.some((name) => name.startsWith(MAP_PREFIX))) await self.registration.unregister();
}

async function openPage(request) {
  try {
    return await fetch(request);
  } catch (error) {
    // The pages of the regions are not stored: the start page opens the region that the address names.
    const page = new URL('index.html', request.url).pathname;
    const stored = (await findStored(page)) ?? (await findStored('index.html'));
    if (stored) return stored;
    throw error;
  }
}

async function readFile(request) {
  // A change to one of these gives it another address, so the stored copy is never out of date.
  const { pathname, search } = new URL(request.url);
  if (pathname.includes('/assets/') || search.startsWith('?v=')) {
    return (await findStored(request)) ?? fetch(request);
  }
  try {
    return await fetch(request);
  } catch (error) {
    const stored = await findStored(request);
    if (stored) return stored;
    throw error;
  }
}

const findStored = (file) => caches.match(file, { ignoreVary: true });
