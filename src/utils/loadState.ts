import { LoadState } from '../enums/LoadState';

/** State of a whole whose parts load on their own. */
export function combinedState(...parts: readonly LoadState[]): LoadState {
  if (parts.includes(LoadState.Failed)) return LoadState.Failed;
  return parts.includes(LoadState.Loading) ? LoadState.Loading : LoadState.Ready;
}
