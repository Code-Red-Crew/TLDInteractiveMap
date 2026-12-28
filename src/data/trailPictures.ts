import { WORKSHOP_PATH } from '../constants/workshop';
import {
  ERASED_MARGIN,
  PAPER_COLOR,
  PICTURE_QUALITY,
  TRAIL_GROUND_OPACITY,
  TRAIL_STYLES,
  type TRAIL_PICTURES,
} from '../constants/trails';
import { TrailLook } from '../enums/TrailLook';
import { WorkshopSurface } from '../enums/WorkshopSurface';
import type { Size } from '../types/geometry';
import { fetchFile } from '../utils/fetchFile';
import { fillIn } from '../utils/fillIn';
import { loadImage } from '../utils/loadImage';
import { allTiles, type Tile } from '../utils/tiles';
import { withTrails, type Trail } from '../utils/trails';
import type { Region } from './schema';

/** A picture of a map that shows its trails. */
export type TrailPicture = (typeof TRAIL_PICTURES)[number];

/** The address of a file of public/ as it was exported. */
export const exportedSrc = (src: string) => `${WORKSHOP_PATH}file/${src}`;

function canvasOf({ width, height }: Size) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('This browser cannot draw the map');
  return { canvas, context };
}

async function loadSvg(svg: string): Promise<HTMLImageElement> {
  const address = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = address;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(address);
  }
}

const toWebp = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        // A browser that cannot make this kind gives another one.
        if (blob?.type === 'image/webp') resolve(blob);
        else
          reject(
            new Error('This browser cannot make WebP pictures. Use another one to save trails.'),
          );
      },
      'image/webp',
      PICTURE_QUALITY,
    );
  });

/** Draws trails of one look as one shape, so that they do not get darker where they meet. */
function strokeTrails(
  context: CanvasRenderingContext2D,
  trails: readonly Trail[],
  widthOf: (look: TrailLook) => number,
  colorOf: (look: TrailLook) => string,
  hasGaps = false,
) {
  for (const look of Object.values(TrailLook)) {
    const path = new Path2D();
    for (const { points } of trails.filter((trail) => trail.look === look)) {
      points.forEach(({ x, y }, index) => (index === 0 ? path.moveTo(x, y) : path.lineTo(x, y)));
    }
    context.lineJoin = 'round';
    context.lineWidth = widthOf(look);
    context.strokeStyle = colorOf(look);
    context.setLineDash(hasGaps ? TRAIL_STYLES[look].dashes.split(' ').map(Number) : []);
    context.stroke(path);
  }
}

/** Draws the pictures of a map again with other trails, as the export would. */
export class TrailPictures {
  private readonly image: Region['image'];
  private readonly trails: readonly Trail[];
  private tiles: Promise<(Tile & { svg: string })[]> | undefined;

  /** `trails` are the exported ones. */
  constructor(image: Region['image'], trails: readonly Trail[]) {
    this.image = image;
    this.trails = trails;
  }

  /** Whether these are other trails than the exported ones. */
  areChanged(trails: readonly Trail[]): boolean {
    return trails.length !== this.trails.length || trails.some(({ isEdited }) => isEdited);
  }

  /**
   * A quick look at how the map becomes: trails over a picture of it that has none. In the saved pictures they go under
   * roads and bridges.
   */
  drawOver(
    bare: HTMLCanvasElement,
    trails: readonly Trail[],
    surface: WorkshopSurface,
  ): HTMLCanvasElement {
    const { canvas, context } = canvasOf(bare);
    context.drawImage(bare, 0, 0);
    const scale = bare.width / this.image.width;
    context.scale(scale, scale);
    const isFlat = surface === WorkshopSurface.Drawing;
    context.globalAlpha = isFlat ? 1 : TRAIL_GROUND_OPACITY;
    const styleOf = (look: TrailLook) => (isFlat ? TRAIL_STYLES[look] : TRAIL_STYLES[look].ground);
    strokeTrails(
      context,
      trails,
      (look) => styleOf(look).width,
      (look) => styleOf(look).color,
      isFlat,
    );
    return canvas;
  }

  /** The flat map, on the colours for its heights or on plain paper. */
  async drawMap(trails: readonly Trail[], hasHeights: boolean): Promise<HTMLCanvasElement> {
    const { width, height, heights, tiles: grid } = this.image;
    if (!grid) throw new Error('Only a map with tiles can be drawn again');
    // Half of its size, as the export makes it.
    const size = { width: Math.round(width / 2), height: Math.round(height / 2) };
    const { canvas, context } = canvasOf(size);
    context.fillStyle = PAPER_COLOR;
    context.fillRect(0, 0, size.width, size.height);
    if (hasHeights && heights) {
      context.drawImage(await loadImage(exportedSrc(heights.src)), 0, 0, size.width, size.height);
    }
    this.tiles ??= Promise.all(
      allTiles(grid).map(async (tile) => ({
        ...tile,
        svg: await (await fetchFile(exportedSrc(tile.src))).text(),
      })),
    );
    const [across, down] = [size.width / grid.count, size.height / grid.count];
    const pictures = await Promise.all(
      (await this.tiles).map(async ({ svg, column, row }) => ({
        column,
        row,
        picture: await loadSvg(withTrails(svg, trails)),
      })),
    );
    for (const { picture, column, row } of pictures) {
      context.drawImage(picture, column * across, row * down, across, down);
    }
    return canvas;
  }

  /** The ground of the 3D map. What is not changed stays as it was exported. Undefined for a region without one. */
  async drawGround(trails: readonly Trail[]): Promise<HTMLCanvasElement | undefined> {
    const { terrain, width } = this.image;
    if (!terrain) return undefined;
    const picture = await loadImage(exportedSrc(terrain.surface));
    const { canvas, context } = canvasOf(picture);
    context.drawImage(picture, 0, 0);
    const scale = picture.width / width;
    const kept = new Set(trails.filter(({ isEdited }) => !isEdited).map(({ key }) => key));
    const gone = this.trails.filter(({ key }) => !kept.has(key));

    const cover = canvasOf(picture);
    cover.context.scale(scale, scale);
    const wide = (look: TrailLook) => TRAIL_STYLES[look].ground.width + 2 * ERASED_MARGIN;
    strokeTrails(cover.context, gone, wide, () => '#000');
    if (gone.length > 0) {
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      const covers = cover.context.getImageData(0, 0, canvas.width, canvas.height).data;
      const covered = new Uint8Array(canvas.width * canvas.height);
      for (let i = 0; i < covered.length; i++) covered[i] = Number((covers[4 * i + 3] ?? 0) > 0);
      fillIn(pixels.data, covered, canvas);
      context.putImageData(pixels, 0, 0);
    }

    const layer = canvasOf(picture);
    layer.context.scale(scale, scale);
    const widthOf = (look: TrailLook) => TRAIL_STYLES[look].ground.width;
    const colorOf = (look: TrailLook) => TRAIL_STYLES[look].ground.color;
    // Where an old trail went over one that stays, that one was painted over too.
    strokeTrails(
      layer.context,
      trails.filter(({ isEdited }) => !isEdited),
      widthOf,
      colorOf,
    );
    layer.context.globalCompositeOperation = 'destination-in';
    layer.context.setTransform(1, 0, 0, 1, 0, 0);
    layer.context.drawImage(cover.canvas, 0, 0);
    layer.context.globalCompositeOperation = 'source-over';
    layer.context.scale(scale, scale);
    strokeTrails(
      layer.context,
      trails.filter(({ isEdited }) => isEdited),
      widthOf,
      colorOf,
    );
    context.globalAlpha = TRAIL_GROUND_OPACITY;
    context.drawImage(layer.canvas, 0, 0);
    return canvas;
  }

  /** Every picture that shows trails, as a file. */
  async files(trails: readonly Trail[]): Promise<Partial<Record<TrailPicture, Blob>>> {
    const map = await toWebp(await this.drawMap(trails, true));
    const plain = this.image.heights && (await toWebp(await this.drawMap(trails, false)));
    const ground = await this.drawGround(trails);
    return { map, ...(plain && { plain }), ...(ground && { surface: await toWebp(ground) }) };
  }
}
