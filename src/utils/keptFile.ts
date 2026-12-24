import { KEPT_FILES_DATABASE, KEPT_FILES_STORE } from '../constants/storage';

/** A file that stays in the browser, as it was when it was kept. */
export interface KeptFile {
  content: ArrayBuffer;
}

function answerTo<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('The browser storage failed'));
  });
}

/** What is written only stays once the whole transaction is done, not already when its request is answered. */
function endOf(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    const fail = () => reject(transaction.error ?? new Error('The browser storage failed'));
    transaction.oncomplete = () => resolve();
    transaction.onerror = fail;
    transaction.onabort = fail;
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
    const transaction = database.transaction(KEPT_FILES_STORE, mode);
    const [answer] = await Promise.all([
      answerTo(ask(transaction.objectStore(KEPT_FILES_STORE))),
      endOf(transaction),
    ]);
    return answer;
  } finally {
    database.close();
  }
}

const isKeptFile = (value: unknown): value is KeptFile =>
  typeof value === 'object' &&
  value !== null &&
  'content' in value &&
  value.content instanceof ArrayBuffer;

/** Keeps files that are too large for the settings and runs in local storage. Each has a name of its own. */
export const keptFiles = {
  async read(name: string): Promise<KeptFile | undefined> {
    const value: unknown = await withStore('readonly', (store) => store.get(name));
    return isKeptFile(value) ? value : undefined;
  },
  keep: (name: string, file: KeptFile) => withStore('readwrite', (store) => store.put(file, name)),
  remove: (name: string) => withStore('readwrite', (store) => store.delete(name)),
};
