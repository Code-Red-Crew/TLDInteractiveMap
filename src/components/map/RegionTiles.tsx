import { TileLayer, type Coords, type TileLayerOptions } from 'leaflet';
import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { MIN_ZOOM } from '../../constants/map';
import type { Size } from '../../types/geometry';
import { imageBounds } from '../../utils/coordinates';
import { tileSrc, type TileGrid } from '../../utils/tiles';

/** Leaflet's tile layer, with the tile files named by column and row from the top-left. */
class GridTileLayer extends TileLayer {
  private readonly grid: TileGrid;
  private readonly baseUrl: string;

  constructor(grid: TileGrid, baseUrl: string, options: TileLayerOptions) {
    super('', options);
    this.grid = grid;
    this.baseUrl = baseUrl;
  }

  override getTileUrl(coords: Coords): string {
    return this.baseUrl + tileSrc(this.grid, coords);
  }
}

interface RegionTilesProps extends Size {
  grid: TileGrid;
}

/**
 * The map as tiles. They exist at one size only (zoom 0); Leaflet scales them for other zooms, and the
 * browser redraws each SVG tile sharply at its new size.
 */
export function RegionTiles({ grid, width, height }: RegionTilesProps) {
  const map = useMap();

  useEffect(() => {
    const layer = new GridTileLayer(grid, import.meta.env.BASE_URL, {
      tileSize: width / grid.count,
      // Leaflet hides a tile layer below its minZoom, 0 unless set; this map zooms out past 0.
      minZoom: MIN_ZOOM,
      minNativeZoom: 0,
      maxNativeZoom: 0,
      bounds: imageBounds({ width, height }),
      noWrap: true,
      // Styled like the whole image, so the map brightness setting dims the tiles too.
      className: 'region-tiles',
    });
    layer.addTo(map);
    return () => {
      layer.remove();
    };
  }, [map, grid, width, height]);

  return null;
}
