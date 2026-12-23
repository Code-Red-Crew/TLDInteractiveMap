// The site used to store itself for use without internet. This takes the place of the worker that did so, in the
// browsers that still have it: it deletes what was stored and then removes itself. Keep it at this address, because
// a player can come back after a long time, and a browser keeps the old worker when it finds no new one here.

// Sent by the "Reload" button of the old site. Without it, this waits until all tabs of the old site are closed.
self.addEventListener('message', ({ data }) => {
  if (data?.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (event) => event.waitUntil(removeStoredSite()));

async function removeStoredSite() {
  // Other sites on the same domain share the storage, so delete only what belongs to this one.
  const names = (await caches.keys()).filter(
    (name) =>
      name.startsWith('tld-interactive-map.offline.') ||
      (name.startsWith('workbox-') && name.endsWith(self.registration.scope)),
  );
  await Promise.all(names.map((name) => caches.delete(name)));
  await self.registration.unregister();
}
