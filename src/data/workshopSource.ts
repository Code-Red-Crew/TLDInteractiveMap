import * as z from 'zod';
import { LAND_SCALE } from '../constants/terrain';
import { PLAN_PICTURE, USUAL_METRES_PER_PIXEL, WORKSHOP_PATH } from '../constants/workshop';
import { EditedFile } from '../enums/EditedFile';
import { FloorShape } from '../enums/FloorShape';
import { TrailLook } from '../enums/TrailLook';
import { WorkshopSurface } from '../enums/WorkshopSurface';
import type { Size } from '../types/geometry';
import type { Workplace } from '../types/workshop';
import {
  floorItems,
  groundOfFloor,
  itemMakers,
  regionItems,
  surroundingsOnFloor,
  surroundingsOnLand,
} from '../utils/applyEdits';
import { terrainItems } from '../utils/editItems';
import { fetchFile } from '../utils/fetchFile';
import { floorModel } from '../utils/floorModel';
import { flatLand, readLand } from '../utils/land';
import { loadImage } from '../utils/loadImage';
import { decksOf, standingShapes } from '../utils/terrainShapes';
import { paletteOf, type PaletteShape } from '../utils/shapeData';
import type { Trail } from '../utils/trails';
import { editsFileSchema, type Edit } from './editsSchema';
import { insideListSchema, type ListedInside } from './insideListSchema';
import type { Floor, Interior } from './interiorSchema';
import { interiorSchema } from './interiorSchema';
import { roomsSchema, type RoomsFile } from './roomsSchema';
import { regionSchema, type Region } from './schema';
import { terrainSchema } from './terrainSchema';
import { exportedSrc, TrailPictures } from './trailPictures';

const trailSchema: z.ZodType<Trail> = z.object({
  key: z.string(),
  look: z.enum(TrailLook),
  points: z.array(z.object({ x: z.number(), y: z.number() })),
  isEdited: z.boolean(),
});

/** The exported file of a region or building, and what was changed in the workshop. */
async function loadSource<T>(kind: EditedFile, id: string, schema: z.ZodType<T>) {
  const response = await fetchFile(`${WORKSHOP_PATH}source/${kind}/${id}`);
  return z
    .object({
      exported: schema,
      edits: editsFileSchema.shape.edits,
      trails: z.array(trailSchema).default([]),
      hasOldPictures: z.boolean().default(false),
    })
    .parse(await response.json());
}

/** A file of public/ without its edits, which the site's own address has in it. */
const loadExported = async <T>(src: string, schema: z.ZodType<T>): Promise<T> =>
  schema.parse(await (await fetchFile(exportedSrc(src))).json());

/** Draws a plan as a picture: the graphics card cannot read an SVG. */
async function loadPlan(src: string, { width, height }: Size): Promise<TexImageSource> {
  const image = new Image();
  image.src = import.meta.env.BASE_URL + src;
  await image.decode();
  const canvas = document.createElement('canvas');
  const scale = PLAN_PICTURE / Math.max(width, height);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser cannot draw the plan');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** What is edited together and saved in one file: a region, or a building with all of its floors. */
export interface WorkshopSource {
  edits: readonly Edit[];
  /** Empty for a region. */
  floors: readonly Pick<Floor, 'id' | 'kind'>[];
  /** Of all floors: an id is used once in a building. */
  markerIds: ReadonlySet<string>;
  /** The trails that are drawn into the exported map. */
  trails: readonly Trail[];
  /** The pictures of the map were drawn before its last export, or with other trails. */
  hasOldPictures: boolean;
  /** To draw it with others. Left out where there can be none. */
  pictures?: TrailPictures;
  /** The part that is shown at once. Always the same for a floor. */
  open: (floorId: string | undefined) => Promise<Workplace>;
}

async function openRegion({ image, markers, places }: Region): Promise<Workplace> {
  const size = { width: image.width, height: image.height };
  const [terrain, drawing] = await Promise.all([
    image.terrain && loadExported(image.terrain.src, terrainSchema),
    loadImage(exportedSrc(image.src)),
  ]);
  if (!terrain || !image.terrain) {
    return {
      items: regionItems({ markers, places }),
      make: itemMakers(undefined, []),
      size,
      land: { ...flatLand(size, 1 / USUAL_METRES_PER_PIXEL), scale: LAND_SCALE },
      models: [],
      background: () => new Float32Array(),
      plainTrees: [],
      surfaces: { [WorkshopSurface.Ground]: drawing, [WorkshopSurface.Drawing]: drawing },
      hasHaze: false,
    };
  }
  const land = readLand(terrain, size);
  const around = surroundingsOnLand(terrain, land);
  // New shapes add their models to it.
  const models = [...(terrain.models ?? [])];
  return {
    items: [...regionItems({ markers, places }, around), ...terrainItems(terrain, land)],
    make: itemMakers(around, models),
    size,
    land,
    models,
    decks: decksOf(terrain),
    background: () =>
      standingShapes(
        {
          ...terrain,
          houses: [],
          things: [],
          ropes: [],
          caves: [],
          mouths: [],
          rails: [],
          vehicles: [],
        },
        land,
      ),
    plainTrees: terrain.trees,
    surfaces: {
      [WorkshopSurface.Ground]: await loadImage(exportedSrc(image.terrain.surface)),
      [WorkshopSurface.Drawing]: drawing,
    },
    hasHaze: true,
  };
}

export async function loadRegionSource(kind: EditedFile, id: string): Promise<WorkshopSource> {
  const { exported, edits, trails, hasOldPictures } = await loadSource(kind, id, regionSchema);
  return {
    edits,
    trails,
    hasOldPictures,
    pictures: exported.image.tiles && new TrailPictures(exported.image, trails),
    floors: [],
    markerIds: new Set(exported.markers.map(({ id: markerId }) => markerId)),
    open: () => openRegion(exported),
  };
}

async function openFloor(
  { pixelsPerMetre }: Interior,
  flat: Floor,
  rooms: RoomsFile | undefined,
): Promise<Workplace> {
  const floor = rooms?.floors.find(({ id }) => id === flat.id);
  const models = [...(rooms?.models ?? [])];
  const size = { width: flat.plan.width, height: flat.plan.height };
  const land = groundOfFloor(floor, size, pixelsPerMetre);
  const around = surroundingsOnFloor(floor, land);
  const drawing = await loadPlan(flat.plan.src, size);
  const model = floor && floorModel(floor, size, pixelsPerMetre, models);
  // The things of the others are items; what we draw ourselves cannot be moved.
  const isDrawn = floor && !(floor.shape === FloorShape.Real || 'things' in floor);
  return {
    items: floorItems(flat, around, floor, models),
    make: itemMakers(around, models),
    size,
    land,
    models,
    background: (isDrawn && model?.shapes) || (() => new Float32Array()),
    plainTrees: [],
    surfaces: {
      [WorkshopSurface.Ground]: model?.surface ?? drawing,
      [WorkshopSurface.Drawing]: drawing,
    },
    hasHaze: false,
  };
}

export async function loadInteriorSource(kind: EditedFile, id: string): Promise<WorkshopSource> {
  const { exported, edits } = await loadSource(kind, id, interiorSchema);
  const rooms =
    exported.rooms === undefined ? undefined : await loadExported(exported.rooms, roomsSchema);
  return {
    edits,
    trails: [],
    hasOldPictures: false,
    floors: exported.floors.map((floor) => ({ id: floor.id, kind: floor.kind })),
    markerIds: new Set(
      exported.floors.flatMap(({ markers }) => markers.map((marker) => marker.id)),
    ),
    open: (floorId) => {
      const flat = exported.floors.find((floor) => floor.id === floorId) ?? exported.floors[0];
      if (!flat) throw new Error(`${id} has no floors`);
      return openFloor(exported, flat, rooms);
    },
  };
}

/** A map or building that shapes can be taken from. */
export interface ShapeSource {
  kind: EditedFile;
  id: string;
}

/** Every shape of another map or building. */
export async function loadShapes({ kind, id }: ShapeSource): Promise<PaletteShape[]> {
  const source = await (kind === EditedFile.Regions ? loadRegionSource : loadInteriorSource)(
    kind,
    id,
  );
  const places = await Promise.all(
    (source.floors.length > 0 ? source.floors.map((floor) => floor.id) : [undefined]).map(
      source.open,
    ),
  );
  const shapes = places.flatMap(({ items, models, land }) =>
    // The floors of a building share their models, so a shape has the same name on each.
    paletteOf(items, models, land.metresPerPixel, false),
  );
  return [...new Map(shapes.map((shape) => [shape.id, shape])).values()];
}

/** Ids of all buildings, caves and vehicles. */
export async function loadInteriorIds(): Promise<string[]> {
  const response = await fetchFile(`${WORKSHOP_PATH}interiors`);
  return z.array(z.string()).parse(await response.json());
}

/** Every inside of all maps, and where it is. */
export async function loadInsides(): Promise<ListedInside[]> {
  const response = await fetchFile(`${WORKSHOP_PATH}insides`);
  return insideListSchema.parse(await response.json());
}

/** Sends something to the development server. Throws with its answer when it refuses. */
async function put(address: string, type: string, body: string | Blob) {
  const response = await fetch(import.meta.env.BASE_URL + WORKSHOP_PATH + address, {
    method: 'PUT',
    headers: { 'Content-Type': type },
    body,
  });
  if (response.ok) return;
  const answer = z.object({ problem: z.string() }).safeParse(await response.json());
  throw new Error(answer.success ? answer.data.problem : String(response.status));
}

/** Writes the edits into the project. */
export const saveEdits = (kind: EditedFile, id: string, edits: readonly Edit[]) =>
  put(`edits/${kind}/${id}`, 'application/json', JSON.stringify({ edits }));

/** Draws the pictures of a map with its present trails and writes them into the project. After `saveEdits`. */
export async function savePictures(id: string, pictures: TrailPictures, trails: readonly Trail[]) {
  const files = await pictures.files(trails);
  for (const [name, file] of Object.entries(files)) {
    await put(`picture/${id}/${name}`, 'image/webp', file);
  }
}
