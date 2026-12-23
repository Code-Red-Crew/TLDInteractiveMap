import { Point, TileLayer, type Coords, type DoneCallback, type TileLayerOptions } from 'leaflet';
import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { TILES_MIN_ZOOM } from '../../constants/map';
import type { Size } from '../../types/geometry';
import { imageBounds } from '../../utils/coordinates';
import { tileBackground, tileSrc, type TileGrid } from '../../utils/tiles';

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

  override createTile(coords: Coords, done: DoneCallback): HTMLElement {
    const tile = super.createTile(coords, done);
    Object.assign(tile.style, tileBackground(this.grid, coords));
    return tile;
  }
}

interface RegionTilesProps extends Size {
  grid: TileGrid;
  // Keep this the same between renders, or the tiles load again.
  onLoadingChange: (isLoading: boolean) => void;
}

/**
 * The map as tiles. They exist at one size only (zoom 0); Leaflet scales them for other zooms, and the
 * browser redraws each SVG tile sharply at its new size.
 */
export function RegionTiles({ grid, width, height, onLoadingChange }: RegionTilesProps) {
  const map = useMap();

  useEffect(() => {
    const layer = new GridTileLayer(grid, import.meta.env.BASE_URL, {
      // A map that is wider than high has tiles of that shape.
      tileSize: new Point(width / grid.count, height / grid.count),
      // Zoomed further out the whole image is sharp enough; Leaflet then hides the tiles but keeps the layer.
      minZoom: TILES_MIN_ZOOM,
      minNativeZoom: 0,
      maxNativeZoom: 0,
      // Redraw the tiles when a zoom ends, not at every step of it: each redraw rasterizes the SVG again.
      updateWhenZooming: false,
      // Above the whole image, which shares the tile pane, also when that is replaced while the tiles are there.
      zIndex: 2,
      bounds: imageBounds({ width, height }),
      noWrap: true,
      // Styled like the whole image, so the map brightness setting dims the tiles too.
      className: 'region-tiles',
    });
    // Leaflet never reports the end of loading for tiles that were dropped by zooming out past them.
    const report = () => {
      const areShown = Math.round(map.getZoom()) >= TILES_MIN_ZOOM;
      onLoadingChange(areShown && layer.isLoading());
    };
    layer.on('loading load', report);
    map.on('zoomend', report);
    layer.addTo(map);
    return () => {
      map.off('zoomend', report);
      onLoadingChange(false);
      // In this order: removing it needs Leaflet's own listeners.
      layer.remove();
      layer.off();
    };
  }, [map, grid, width, height, onLoadingChange]);

  return null;
}
