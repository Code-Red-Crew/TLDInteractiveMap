import { useEffect, useMemo, useState } from 'react';
import { useMap, useMapEvents } from 'react-leaflet';
import { TILES_AHEAD_DELAY } from '../../constants/map';
import type { Size } from '../../types/geometry';
import { fromLatLng } from '../../utils/coordinates';
import { createPausableQueue } from '../../utils/pausableQueue';
import { allTiles, tileDistance, type TileGrid } from '../../utils/tiles';

/** Puts a file in the browser's cache, where the tile layer finds it. */
async function loadIntoCache(src: string) {
  try {
    const response = await fetch(import.meta.env.BASE_URL + src, { priority: 'low' });
    // A file is kept only once it was read to its end.
    await response.arrayBuffer();
  } catch {
    // Nothing is missing yet: the tile layer loads the file itself when the player gets there.
  }
}

interface TilesAheadProps extends Size {
  grid: TileGrid;
  /** What the player looks at is there. */
  canLoad: boolean;
}

/**
 * Loads the tiles that the player does not see yet, so they are there at once later: the closest first, one at a
 * time, and only while the map stands still. Draws nothing.
 */
export function TilesAhead({ grid, width, height, canLoad }: TilesAheadProps) {
  const map = useMap();
  const [isStill, setIsStill] = useState(true);
  useMapEvents({ movestart: () => setIsStill(false), moveend: () => setIsStill(true) });
  const queue = useMemo(
    () => createPausableQueue(allTiles(grid), ({ src }) => loadIntoCache(src)),
    [grid],
  );

  useEffect(() => {
    if (!canLoad || !isStill) return;
    // The tiles in view start to load when the map stops, which is known here a moment later.
    const timer = setTimeout(() => {
      const image = { width, height };
      const middle = fromLatLng(map.getCenter(), image);
      queue.resume((tile) => tileDistance(tile, middle, grid, image));
    }, TILES_AHEAD_DELAY);
    return () => {
      clearTimeout(timer);
      queue.pause();
    };
  }, [map, queue, grid, width, height, canLoad, isStill]);

  return null;
}
