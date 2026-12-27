import { useSyncExternalStore } from 'react';
import { MAX_MOVED_BYTES, MOVED_PREFIX } from '../constants/move';
import { PROGRESS_KEY, SETTINGS_KEY } from '../constants/storage';
import { movedDataSchema } from '../data/movedData';
import type { Progress } from '../data/progress';
import { MoveResult } from '../enums/MoveResult';
import { unpackText } from '../utils/packedText';
import { changeSettings } from './useSettings';
import { markWelcomeSeen } from './useWelcome';

type Moved =
  | { result: MoveResult.Taken; hasSave: boolean }
  | { result: MoveResult.Undecided; hasSave: boolean; progress: Progress }
  | { result: MoveResult.Failed };

let moved: Moved | undefined;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function dismissMoved() {
  moved = undefined;
  listeners.forEach((listener) => listener());
}

/**
 * Takes over what the old address of the site sent along, if anything. Must be done before the progress is
 * read, and before the visit counter could see the address.
 */
export async function receiveMovedData(): Promise<void> {
  const { hash, pathname, search } = window.location;
  if (!hash.startsWith(MOVED_PREFIX)) return;
  window.history.replaceState(null, '', pathname + search);
  try {
    moved = await takeOver(hash.slice(MOVED_PREFIX.length));
  } catch (error) {
    console.warn('What came from the old address could not be used', error);
    moved = { result: MoveResult.Failed };
  }
}

/** Anybody can write such a link, so what is already here is never replaced. */
async function takeOver(code: string): Promise<Moved | undefined> {
  const data: unknown = JSON.parse(await unpackText(code, MAX_MOVED_BYTES));
  const { progress, settings, isWelcomeSeen, hasSave } = movedDataSchema.parse(data);
  const storage = window.localStorage;

  if (settings && storage.getItem(SETTINGS_KEY) === null) changeSettings(settings);
  if (isWelcomeSeen) markWelcomeSeen();
  if (!progress) return undefined;
  if (storage.getItem(PROGRESS_KEY) !== null) {
    return { result: MoveResult.Undecided, hasSave, progress };
  }
  storage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  return { result: MoveResult.Taken, hasSave };
}

/** What came from the old address, until the player has closed the message about it. */
export function useMovedData() {
  return { moved: useSyncExternalStore(subscribe, () => moved), dismissMoved };
}
