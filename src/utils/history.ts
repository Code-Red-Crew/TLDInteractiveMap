import { HISTORY_STEPS } from '../constants/workshop';

/** A value that is changed step by step, with the steps back and forth. */
export interface History<T> {
  past: readonly T[];
  now: T;
  future: readonly T[];
  /** As it was saved last. */
  saved: T;
}

export const historyOf = <T>(value: T): History<T> => ({
  past: [],
  now: value,
  future: [],
  saved: value,
});

export const changed = <T>(history: History<T>, now: T): History<T> =>
  Object.is(now, history.now)
    ? history
    : { ...history, past: [...history.past, history.now].slice(-HISTORY_STEPS), now, future: [] };

/** One step back. The first value has none before it: then nothing changes. */
export function undone<T>(history: History<T>): History<T> {
  const { past, now, future } = history;
  return past.slice(-1).reduce<History<T>>(
    (_, before) => ({
      ...history,
      past: past.slice(0, -1),
      now: before,
      future: [now, ...future],
    }),
    history,
  );
}

export function redone<T>(history: History<T>): History<T> {
  const { past, now, future } = history;
  return future
    .slice(0, 1)
    .reduce<History<T>>(
      (_, next) => ({ ...history, past: [...past, now], now: next, future: future.slice(1) }),
      history,
    );
}
