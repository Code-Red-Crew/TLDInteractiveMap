import { useSyncExternalStore } from 'react';

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  return () => window.removeEventListener('popstate', onChange);
}

/** Changes the query string of the address, or removes it when empty, and adds a step to the browser history. */
export function setUrlSearch(search: string) {
  if (search === window.location.search) return;
  window.history.pushState(null, '', search || window.location.pathname);
  // The browser announces only its own back and forward steps.
  window.dispatchEvent(new PopStateEvent('popstate'));
}

/** The query string of the address, as state. */
export function useUrlSearch(): string {
  return useSyncExternalStore(subscribe, () => window.location.search);
}
