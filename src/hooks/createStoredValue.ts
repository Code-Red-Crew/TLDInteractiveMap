import { useSyncExternalStore } from 'react';
import type { ZodType } from 'zod';

/**
 * A value that is saved in the browser and shared by all components and open tabs.
 * Without usable storage it still works, but lasts only until the page is closed.
 */
export function createStoredValue<T>(key: string, schema: ZodType<T>, fallback: T) {
  const listeners = new Set<() => void>();
  let value = read();
  let isSaved = true;

  function read(): T {
    try {
      const result = schema.safeParse(JSON.parse(window.localStorage.getItem(key) ?? 'null'));
      return result.success ? result.data : fallback;
    } catch {
      // Storage is blocked, or what is saved is damaged.
      return fallback;
    }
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
    update(change: (current: T) => T) {
      value = change(value);
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        isSaved = true;
      } catch {
        isSaved = false;
      }
      notify();
    },
    useValue: () => useSyncExternalStore(subscribe, () => value),
    /** False when the last change could not be saved. */
    useIsSaved: () => useSyncExternalStore(subscribe, () => isSaved),
  };
}
