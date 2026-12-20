import { MARKER_PARAM } from '../constants/url';
import type { Region } from '../data/schema';
import { findSelection, selectionSearch } from '../utils/selection';
import { setUrlSearch, useUrlSearch } from './useUrlSearch';

function select(regionId: string, markerId?: string) {
  setUrlSearch(selectionSearch(regionId, markerId));
}

function clearMarker() {
  const params = new URLSearchParams(window.location.search);
  // Without this, closing nothing would still add a step to the browser history.
  if (!params.has(MARKER_PARAM)) return;
  params.delete(MARKER_PARAM);
  setUrlSearch(`?${params}`);
}

/**
 * The region and marker that the address points to, and functions to change them.
 * The functions stay the same between renders.
 */
export function useSelection(regions: readonly Region[]) {
  const selection = findSelection(useUrlSearch(), regions);
  return { selection, select, clearMarker };
}
