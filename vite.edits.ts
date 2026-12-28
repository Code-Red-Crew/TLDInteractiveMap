import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { runnerImport } from 'vite';
// With the extensions: see vite.config.ts.
import type { Edit, EditsFile } from './src/data/editsSchema.ts';
import type { Interior } from './src/data/interiorSchema.ts';
import type { LootLists } from './src/data/lootSchema.ts';
import type { RoomsFile } from './src/data/roomsSchema.ts';
import type { Region } from './src/data/schema.ts';
import type { Terrain } from './src/data/terrainSchema.ts';
import type { EditedFile } from './src/enums/EditedFile.ts';

/** Vite reads this code as it does that of the site: Node alone cannot read enums or imports without an extension. */
export const { module: siteEdits } = await runnerImport<typeof import('./src/utils/siteEdits.ts')>(
  './src/utils/siteEdits.ts',
  { configFile: false, root: import.meta.dirname },
);
const { Regions, Interiors } = siteEdits.EditedFile;

export type EditedKind = `${EditedFile}`;

export interface DataFolder {
  /** Has the folders `regions`, `interiors` and `saveLinks` with the JSON files, `loot.json` and `itemNames.json`. */
  data: string;
  /** Has the images that they name. */
  images: string;
}

const readJson = <T>(file: string): T => JSON.parse(readFileSync(file, 'utf8'));

/** The file with the edits that were made by hand in the workshop. */
export const editsPath = ({ data }: DataFolder, kind: EditedKind, id: string) =>
  `${data}/edits/${kind}/${id}.json`;

/** The file as it was exported. */
export const exportedPath = ({ data }: DataFolder, kind: EditedKind, id: string) =>
  `${data}/${kind}/${id}.json`;

export function readEdits(folder: DataFolder, kind: EditedKind, id: string): Edit[] {
  const file = editsPath(folder, kind, id);
  return existsSync(file) ? readJson<EditsFile>(file).edits : [];
}

const readExported = <T>(folder: DataFolder, kind: EditedKind, id: string) =>
  readJson<T>(exportedPath(folder, kind, id));

/** The region as the site shows it. */
export const readRegion = (folder: DataFolder, id: string): Region =>
  siteEdits.editedRegion(readExported<Region>(folder, Regions, id), readEdits(folder, Regions, id));

/** The inside of a building as the site shows it. */
export const readInterior = (folder: DataFolder, id: string): Interior =>
  siteEdits.editedInterior(
    readExported<Interior>(folder, Interiors, id),
    readEdits(folder, Interiors, id),
  );

interface PublicFile {
  /** Path inside public/. */
  src: string;
  content: string | Buffer;
}

/** The file of the 3D map with its edits. Undefined when there are none: then the exported file is right. */
export function editedTerrainFile(folder: DataFolder, id: string): PublicFile | undefined {
  const edits = readEdits(folder, Regions, id);
  if (edits.length === 0) return undefined;
  const region = readExported<Region>(folder, Regions, id);
  const src = region.image.terrain?.src;
  if (src === undefined) return undefined;
  const terrain = readJson<Terrain>(`${folder.images}/${src}`);
  return { src, content: JSON.stringify(siteEdits.editedTerrain(terrain, region, edits)) };
}

/** The same for the rooms of a building in 3D. */
export function editedRoomsFile(folder: DataFolder, id: string): PublicFile | undefined {
  const edits = readEdits(folder, Interiors, id);
  if (edits.length === 0) return undefined;
  const interior = readExported<Interior>(folder, Interiors, id);
  const src = interior.rooms;
  if (src === undefined) return undefined;
  const rooms = readJson<RoomsFile>(`${folder.images}/${src}`);
  return { src, content: JSON.stringify(siteEdits.editedRooms(rooms, interior, edits)) };
}

/** The pictures of a map that were drawn again with other trails, in the browser of whoever saved them. */
export const picturesPath = ({ data }: DataFolder, id: string) => `${data}/edits/pictures/${id}`;

const pictureSrcs = ({ image }: Region) => ({
  map: image.src,
  plain: image.heights?.plainMap,
  surface: image.terrain?.surface,
});

/** Says what pictures were drawn from: the edits of the trails, and the exported pictures. */
export function pictureSource(folder: DataFolder, id: string): string {
  const hash = createHash('sha256');
  const trails = readEdits(folder, Regions, id).filter(siteEdits.isTrailEdit);
  hash.update(JSON.stringify(trails));
  for (const src of Object.values(pictureSrcs(readExported<Region>(folder, Regions, id)))) {
    if (src !== undefined) hash.update(readFileSync(`${folder.images}/${src}`));
  }
  return hash.digest('hex');
}

const readTiles = (folder: DataFolder, { image }: Region) =>
  (image.tiles ? siteEdits.allTileSrcs(image.tiles) : []).map((src) => ({
    src,
    svg: readFileSync(`${folder.images}/${src}`, 'utf8'),
  }));

/** The trails that are drawn into the exported map. */
export const readExportedTrails = (folder: DataFolder, id: string) =>
  siteEdits.readTrails(
    readTiles(folder, readExported<Region>(folder, Regions, id)).map(({ svg }) => svg),
  );

const trailFiles = new Map<string, { stamp: string; files: PublicFile[] }>();

/** The tiles and pictures of a map whose trails were changed. */
export function editedTrailFiles(folder: DataFolder, id: string): readonly PublicFile[] {
  const edits = readEdits(folder, Regions, id).filter(siteEdits.isTrailEdit);
  if (edits.length === 0) return [];
  const region = readExported<Region>(folder, Regions, id);
  const pictures = Object.entries(pictureSrcs(region)).flatMap(([name, src]) => {
    const file = `${picturesPath(folder, id)}/${name}.webp`;
    return src !== undefined && existsSync(file) ? [{ src, file }] : [];
  });
  // A browser asks for a hundred tiles, one after another.
  const stamp = JSON.stringify([
    edits,
    ...[`${folder.images}/${region.image.src}`, ...pictures.map(({ file }) => file)].map(
      (file) => statSync(file).mtimeMs,
    ),
  ]);
  const known = trailFiles.get(id);
  if (known?.stamp === stamp) return known.files;
  const tiles = readTiles(folder, region);
  const trails = siteEdits.editedTrails(siteEdits.readTrails(tiles.map(({ svg }) => svg)), edits);
  const files = [
    ...tiles.map(({ src, svg }) => ({ src, content: siteEdits.withTrails(svg, trails) })),
    ...pictures.map(({ src, file }) => ({ src, content: readFileSync(file) })),
  ];
  trailFiles.set(id, { stamp, files });
  return files;
}

/** Whether the pictures of a map show other trails than its tiles, or an older map. */
export function hasOldPictures(folder: DataFolder, id: string): boolean {
  if (!readEdits(folder, Regions, id).some(siteEdits.isTrailEdit)) return false;
  const file = `${picturesPath(folder, id)}/made-from.txt`;
  return !existsSync(file) || readFileSync(file, 'utf8').trim() !== pictureSource(folder, id);
}

/** What a region or building would have wrong with these edits. The site could not be opened with them. */
export function problemsWith(
  folder: DataFolder,
  kind: EditedKind,
  id: string,
  edits: readonly Edit[],
): string[] {
  const { regionSchema, interiorSchema, interiorIdsOf, editedRegion, editedInterior } = siteEdits;
  const file =
    kind === Regions
      ? editedRegion(readExported<Region>(folder, kind, id), edits)
      : editedInterior(readExported<Interior>(folder, kind, id), edits);
  const result = (kind === Regions ? regionSchema : interiorSchema).safeParse(file);
  if (!result.success) return result.error.issues.map(({ message }) => message);
  const markers = 'markers' in file ? file.markers : file.floors.flatMap((floor) => floor.markers);
  const lists = readJson<LootLists>(`${folder.data}/loot.json`);
  return markers.flatMap((marker) => [
    ...(marker.loot !== undefined && !lists[marker.loot]
      ? [`${marker.id}: there is no loot list "${marker.loot}"`]
      : []),
    ...interiorIdsOf(marker)
      .filter((inside) => !existsSync(exportedPath(folder, Interiors, inside)))
      .map((inside) => `${marker.id}: there is no interior "${inside}"`),
  ]);
}

/** Edits that fit nothing in the exported file any more. */
export function readStaleEdits(folder: DataFolder, kind: EditedKind, id: string): Edit[] {
  const edits = readEdits(folder, kind, id);
  if (edits.length === 0) return [];
  // The thing may be gone together with its whole region or building.
  if (!existsSync(exportedPath(folder, kind, id))) return edits;
  const partOf = <T>(src: string | undefined) =>
    src === undefined ? undefined : readJson<T>(`${folder.images}/${src}`);
  if (kind === Regions) {
    const region = readExported<Region>(folder, kind, id);
    return [
      ...siteEdits.staleInRegion(region, partOf<Terrain>(region.image.terrain?.src), edits),
      ...siteEdits.staleTrailEdits(readExportedTrails(folder, id), edits),
    ];
  }
  const interior = readExported<Interior>(folder, kind, id);
  return siteEdits.staleInInterior(interior, partOf<RoomsFile>(interior.rooms), edits);
}
