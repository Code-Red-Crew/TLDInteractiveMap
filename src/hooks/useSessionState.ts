import { useState } from 'react';
import type * as z from 'zod';

/** State that stays while the browser tab is open, also when the page is loaded again. */
export function useSessionState<T>(key: string, schema: z.ZodType<T>, start: T) {
  const [state, setState] = useState<T>(() => {
    const kept = sessionStorage.getItem(key);
    if (kept === null) return start;
    const read = schema.safeParse(JSON.parse(kept));
    return read.success ? read.data : start;
  });
  const change = (next: T) => {
    sessionStorage.setItem(key, JSON.stringify(next));
    setState(next);
  };
  return [state, change] as const;
}
