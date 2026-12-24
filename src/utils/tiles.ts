import type { Point } from '../types/geometry';

export interface TileGrid {
  /** Path with `{column}` and `{row}`, counted from the top-left. */
  src: string;
  /** Tiles per side. */
  count: number;
}

/**
 * The file of the tile that Leaflet asks for. In CRS.Simple the image lies above the origin, so Leaflet
 * numbers the tile rows from -count (top) to -1 (bottom); the files count rows from the top.
 */
export function tileSrc({ src, count }: TileGrid, leafletTile: Point): string {
  return src
    .replace('{column}', String(leafletTile.x))
    .replace('{row}', String(leafletTile.y + count));
}

/** The part of a picture of the whole map that lies behind a tile, as CSS of the tile's background. */
export function tileBackground({ count }: TileGrid, leafletTile: Point) {
  const steps = Math.max(count - 1, 1);
  const x = (leafletTile.x / steps) * 100;
  const y = ((leafletTile.y + count) / steps) * 100;
  return {
    backgroundSize: `${count * 100}% ${count * 100}%`,
    backgroundPosition: `${x}% ${y}%`,
  };
}

/** Every tile file of a grid, for checks. */
export function allTileSrcs(grid: TileGrid): string[] {
  return Array.from({ length: grid.count * grid.count }, (_, i) =>
    tileSrc(grid, { x: i % grid.count, y: Math.floor(i / grid.count) - grid.count }),
  );
}
