import { KEPT_FILES_DATABASE, KEPT_FILES_STORE } from '../constants/storage';

/** A file that stays in the browser, as it was when it was kept. */
export interface KeptFile {
  content: ArrayBuffer;
  /** When it was changed last, in milliseconds. */
  changedAt: number;
}

function answerTo<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('The browser storage failed'));
  });
}

async function withStore<T>(
  mode: IDBTransactionMode,
  ask: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const opening = indexedDB.open(KEPT_FILES_DATABASE);
  opening.onupgradeneeded = () => opening.result.createObjectStore(KEPT_FILES_STORE);
  const database = await answerTo(opening);
  try {
    return await answerTo(
      ask(database.transaction(KEPT_FILES_STORE, mode).objectStore(KEPT_FILES_STORE)),
    );
  } finally {
    database.close();
  }
}

const isKeptFile = (value: unknown): value is KeptFile =>
  typeof value === 'object' &&
  value !== null &&
  'content' in value &&
  value.content instanceof ArrayBuffer &&
  'changedAt' in value &&
  typeof value.changedAt === 'number';

/** Keeps files that are too large for the settings and runs in local storage. Each has a name of its own. */
export const keptFiles = {
  async read(name: string): Promise<KeptFile | undefined> {
    const value: unknown = await withStore('readonly', (store) => store.get(name));
    return isKeptFile(value) ? value : undefined;
  },
  keep: (name: string, file: KeptFile) => withStore('readwrite', (store) => store.put(file, name)),
  remove: (name: string) => withStore('readwrite', (store) => store.delete(name)),
};
