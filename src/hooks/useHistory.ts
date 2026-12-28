import { useCallback, useState } from 'react';
import { changed, historyOf, redone, undone } from '../utils/history';

/** A value with undo and redo, which also knows whether it was saved. The functions stay the same between renders. */
export function useHistory<T>(first: T) {
  const [history, setHistory] = useState(() => historyOf(first));

  const change = useCallback(
    (next: (now: T) => T) => setHistory((before) => changed(before, next(before.now))),
    [],
  );
  const undo = useCallback(() => setHistory(undone), []);
  const redo = useCallback(() => setHistory(redone), []);
  const markSaved = useCallback((saved: T) => setHistory((before) => ({ ...before, saved })), []);

  return {
    value: history.now,
    saved: history.saved,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    isChanged: history.now !== history.saved,
    change,
    undo,
    redo,
    markSaved,
  };
}
