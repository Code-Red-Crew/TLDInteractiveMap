import type { Point, Size } from '../types/geometry';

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

/** A tile file and its place in the grid, counted from the top-left. */
export interface Tile {
  src: string;
  column: number;
  row: number;
}

export function allTiles(grid: TileGrid): Tile[] {
  return Array.from({ length: grid.count * grid.count }, (_, i) => {
    const column = i % grid.count;
    const row = Math.floor(i / grid.count);
    return { src: tileSrc(grid, { x: column, y: row - grid.count }), column, row };
  });
}

/** Every tile file of a grid. */
export const allTileSrcs = (grid: TileGrid): string[] => allTiles(grid).map(({ src }) => src);

/** How far the middle of a tile is from a spot of the image, in image pixels. */
export function tileDistance(
  { column, row }: Tile,
  spot: Point,
  { count }: TileGrid,
  { width, height }: Size,
): number {
  return Math.hypot(
    ((column + 0.5) / count) * width - spot.x,
    ((row + 0.5) / count) * height - spot.y,
  );
}
