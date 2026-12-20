import { useSyncExternalStore } from 'react';
import type { ZodType } from 'zod';
import { UNREADABLE_SUFFIX } from '../constants/storage';

/**
 * A value that is saved in the browser and shared by all components and open tabs.
 * Without usable storage it still works, but lasts only until the page is closed.
 */
export function createStoredValue<T>(key: string, schema: ZodType<T>, createFirst: () => T) {
  const listeners = new Set<() => void>();
  let value = read();
  let isSaved = true;

  function read(): T {
    try {
      const saved = window.localStorage.getItem(key);
      if (saved === null) return createFirst();
      const result = schema.safeParse(parseJson(saved));
      if (result.success) return result.data;
      // It may come from a newer version of the site, so keep it.
      window.localStorage.setItem(key + UNREADABLE_SUFFIX, saved);
    } catch {
      // Storage is blocked or full.
    }
    return createFirst();
  }

  function notify() {
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  // Sent when another tab changes the value. The key is null when everything was cleared.
  window.addEventListener('storage', (event) => {
    if (event.key !== key && event.key !== null) return;
    value = read();
    notify();
  });

  return {
    get: () => value,
    /** Changes the value and returns whether it could be saved. */
    update(change: (current: T) => T): boolean {
      value = change(value);
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        isSaved = true;
      } catch {
        isSaved = false;
      }
      notify();
      return isSaved;
    },
    useValue: () => useSyncExternalStore(subscribe, () => value),
    /** False when the last change could not be saved. */
    useIsSaved: () => useSyncExternalStore(subscribe, () => isSaved),
  };
}

function parseJson(json: string): unknown {
  try {
    return JSON.parse(json);
  } catch {
    return undefined;
  }
}
