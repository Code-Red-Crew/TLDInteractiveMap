import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
// With the extensions: see vite.config.ts.
import type { Interior } from './src/data/interiorSchema.ts';
import type { LootLists } from './src/data/lootSchema.ts';
import type { RegionSummary } from './src/data/regions.ts';
import type { SaveLinks } from './src/data/saveLinksSchema.ts';
import type { Marker, Region } from './src/data/schema.ts';
import type { IndexedMarker, SearchIndex } from './src/data/searchIndex.ts';
import { interiorIdsOf, regionFiles } from './src/utils/regionFiles.ts';
import { allTileSrcs } from './src/utils/tiles.ts';
import {
  editedRoomsFile,
  editedTerrainFile,
  editedTrailFiles,
  editsPath,
  exportedPath,
  hasOldPictures,
  readInterior,
  readRegion,
  readStaleEdits,
  siteEdits,
  type DataFolder,
  type EditedKind,
} from './vite.edits.ts';

interface BuiltRegion {
  summary: RegionSummary;
  /** Content of the region's data file. */
  json: string;
  /** Content of the file that connects it with a save. */
  saveLinks: string | undefined;
  region: Region;
  interiors: Interior[];
  loot: LootLists;
  /** Files of public/ that are not as they were exported, by their paths. */
  editedFiles: ReadonlyMap<string, Buffer | string>;
}

const contentTypes = { '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const VIRTUAL_REGIONS = 'virtual:regions';
const VIRTUAL_SEARCH_INDEX = 'virtual:search-index';
const VERSION_LENGTH = 10;
const SAVE_LINKS_ENDING = '.save.json';

const versionOf = (...contents: (Buffer | string)[]) => {
  const hash = createHash('sha256');
  contents.forEach((content) => hash.update(content));
  return hash.digest('hex').slice(0, VERSION_LENGTH);
};

/** Every region, sorted by name, with the folder it is from. */
export const readRegions = (folders: readonly DataFolder[]) =>
  folders
    .flatMap((folder) =>
      readdirSync(`${folder.data}/regions`)
        .filter((file) => file.endsWith('.json'))
        .map((file) => ({ folder, region: readRegion(folder, file.slice(0, -'.json'.length)) })),
    )
    .sort((a, b) => a.region.name.localeCompare(b.region.name));

const editFiles = ({ data }: DataFolder, kind: EditedKind): string[] => {
  const folder = `${data}/edits/${kind}`;
  return existsSync(folder) ? readdirSync(folder).filter((file) => file.endsWith('.json')) : [];
};

const readLoot = ({ data }: DataFolder): LootLists =>
  JSON.parse(readFileSync(`${data}/loot.json`, 'utf8'));

/** The file that connects the markers with a save of the game, for the regions that have it. */
function readSaveLinks({ data }: DataFolder, regionId: string): string | undefined {
  const file = `${data}/saveLinks/${regionId}.json`;
  if (!existsSync(file)) return undefined;
  const links: Omit<SaveLinks, 'itemNames'> = JSON.parse(readFileSync(file, 'utf8'));
  const itemNames: SaveLinks['itemNames'] = JSON.parse(
    readFileSync(`${data}/itemNames.json`, 'utf8'),
  );
  return JSON.stringify({ ...links, itemNames });
}

/** The loot lists that the markers of a region and its buildings name. */
function usedLoot(
  folder: string,
  all: LootLists,
  region: Region,
  interiors: readonly Interior[],
): LootLists {
  const markers = [
    ...region.markers,
    ...interiors.flatMap(({ floors }) => floors.flatMap((floor) => floor.markers)),
  ];
  const used = new Set(markers.flatMap(({ loot }) => loot ?? []));
  return Object.fromEntries(
    [...used].map((id) => {
      const list = all[id];
      if (!list) throw new Error(`${folder}/loot.json has no list "${id}"`);
      return [id, list];
    }),
  );
}

function buildRegion(folder: DataFolder, region: Region, allLoot: LootLists): BuiltRegion {
  const { data, images } = folder;
  const interiorIds = new Set(region.markers.flatMap(interiorIdsOf));
  const interiors = [...interiorIds].map((id) => readInterior(folder, id));
  const editedFiles = new Map(
    [
      ...editedTrailFiles(folder, region.id),
      editedTerrainFile(folder, region.id),
      ...interiors.map(({ id }) => editedRoomsFile(folder, id)),
    ]
      .filter((file) => file !== undefined)
      .map(({ src, content }) => [src, content]),
  );

  const contents = new Map(
    regionFiles(region.image, interiors).map((src): [string, Buffer | string] => [
      src,
      editedFiles.get(src) ?? readFileSync(`${images}/${src}`),
    ]),
  );
  // A changed file gets a new address, so an old stored copy is never mistaken for it.
  const versioned = (src: string, files = [src]) =>
    `${src}?v=${versionOf(...files.map((name) => contents.get(name) ?? ''))}`;

  const { src, heights, tiles, terrain, ...size } = region.image;
  const image = {
    src: versioned(src),
    ...size,
    ...(heights && {
      heights: { src: versioned(heights.src), plainMap: versioned(heights.plainMap) },
    }),
    ...(tiles && {
      tiles: { ...tiles, src: versioned(tiles.src, allTileSrcs(tiles)) },
    }),
    ...(terrain && {
      terrain: { src: versioned(terrain.src), surface: versioned(terrain.surface) },
    }),
  };
  const versionedInteriors = interiors.map((interior) => ({
    ...interior,
    ...(interior.rooms !== undefined && { rooms: versioned(interior.rooms) }),
    floors: interior.floors.map((floor) => ({
      ...floor,
      plan: { ...floor.plan, src: versioned(floor.plan.src) },
    })),
  }));

  const loot = usedLoot(data, allLoot, region, interiors);
  const json = JSON.stringify({
    region: { ...region, image },
    interiors: versionedInteriors,
    loot,
  });
  const saveLinks = readSaveLinks(folder, region.id);
  return {
    summary: {
      id: region.id,
      name: region.name,
      image,
      dataSrc: `data/${region.id}.json?v=${versionOf(json)}`,
      ...(saveLinks !== undefined && {
        saveLinksSrc: `data/${region.id}${SAVE_LINKS_ENDING}?v=${versionOf(saveLinks)}`,
      }),
      exits: region.markers.flatMap(({ id, name, leadsTo }) =>
        leadsTo ? [{ id, name, leadsTo }] : [],
      ),
      markerCount: region.markers.length,
    },
    json,
    saveLinks,
    region,
    interiors,
    loot,
    editedFiles,
  };
}

const indexed = ({
  id,
  type,
  name,
  description,
  facts,
  interior,
  loot,
  modes,
  expansion,
  expansionName,
  random,
  chance,
}: Marker): IndexedMarker => ({
  id,
  type,
  name,
  description,
  facts,
  interior,
  loot,
  modes,
  expansion,
  expansionName,
  random,
  chance,
});

function searchIndex(built: readonly BuiltRegion[]): SearchIndex {
  const interiors = new Map(built.flatMap((one) => one.interiors.map((i) => [i.id, i] as const)));
  return {
    regions: built.map(({ region: { id, name, places, markers } }) => ({
      id,
      name,
      places,
      markers: markers.map(indexed),
    })),
    interiors: [...interiors.values()].map(({ id, floors }) => ({
      id,
      floors: floors.map((floor) => ({ id: floor.id, markers: floor.markers.map(indexed) })),
    })),
    loot: Object.fromEntries(
      built.flatMap((one) => Object.entries(one.loot)).map(([id, { items }]) => [id, { items }]),
    ),
  };
}

/**
 * Splits the map data, so that a player only downloads what they open:
 * - `virtual:regions` lists the regions, without their markers
 * - `data/<region>.json` has the markers of one region, the insides of its buildings and what the containers hold
 * - `data/<region>.save.json` connects them with a save of the game
 * - `virtual:search-index` has what the search needs of all of them
 */
export function regionData(folders: readonly DataFolder[]): Plugin {
  /** Builds the regions, or only the one with the id: it takes a while to read the images of all. */
  const build = (wantedId?: string) => {
    const loot = new Map(folders.map((folder) => [folder, readLoot(folder)]));
    return readRegions(folders)
      .filter(({ region }) => wantedId === undefined || region.id === wantedId)
      .map(({ folder, region }) => buildRegion(folder, region, loot.get(folder) ?? {}));
  };

  const modules: Record<string, () => unknown> = {
    [`\0${VIRTUAL_REGIONS}`]: () => build().map(({ summary }) => summary),
    [`\0${VIRTUAL_SEARCH_INDEX}`]: () => searchIndex(build()),
  };

  /** The file of public/ that an address names, when it is not as it was exported. */
  const editedFile = (address: string): Buffer | string | undefined => {
    const [, src, mapId] =
      /^\/(maps\/([a-z0-9-]+)(?:\/[a-z0-9_]+)?\.(?:svg|webp))(?:\?|$)/.exec(address) ?? [];
    if (src && mapId) {
      return folders
        .filter((folder) => existsSync(exportedPath(folder, 'regions', mapId)))
        .flatMap((folder) => editedTrailFiles(folder, mapId))
        .find((file) => file.src === src)?.content;
    }
    const [, id] = /^\/maps\/([a-z0-9-]+)\/terrain\.json(?:\?|$)/.exec(address) ?? [];
    const [, interiorId] = /^\/interiors\/([a-z0-9-]+)\/rooms\.json(?:\?|$)/.exec(address) ?? [];
    for (const folder of folders) {
      const file =
        (id && editedTerrainFile(folder, id)) ||
        (interiorId && editedRoomsFile(folder, interiorId));
      if (file) return file.content;
    }
    return undefined;
  };

  return {
    name: 'region-data',
    resolveId: (id) =>
      id === VIRTUAL_REGIONS || id === VIRTUAL_SEARCH_INDEX ? `\0${id}` : undefined,
    load(id) {
      const content = modules[id];
      if (!content) return undefined;
      for (const { data } of folders) {
        for (const file of ['loot.json', 'itemNames.json']) {
          this.addWatchFile(`${process.cwd()}/${data}/${file}`);
        }
        for (const kind of ['regions', 'interiors', 'saveLinks']) {
          for (const file of readdirSync(`${data}/${kind}`)) {
            this.addWatchFile(`${process.cwd()}/${data}/${kind}/${file}`);
          }
        }
      }
      // Browsers read a long JSON text faster than the same data as code.
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(content()))});`;
    },
    buildStart() {
      // The development server goes on: the workshop shows these edits, and removes them.
      if (this.meta.watchMode) return;
      for (const folder of folders) {
        for (const kind of Object.values(siteEdits.EditedFile)) {
          for (const file of editFiles(folder, kind)) {
            const id = file.slice(0, -'.json'.length);
            if (kind === 'regions' && hasOldPictures(folder, id)) {
              this.error(
                `The pictures of ${id} are not drawn from its present map and trails. Open the workshop there, go to "Trails" and save them again.`,
              );
            }
            const stale = readStaleEdits(folder, kind, id).map(
              ({ layer, item }) => `${layer} ${item}`,
            );
            if (stale.length === 0) continue;
            this.error(
              `${editsPath(folder, kind, id)} changes what is not in the map any more: ${stale.join('; ')}. Open the workshop there and remove these edits.`,
            );
          }
        }
      }
    },
    generateBundle() {
      for (const { region, json, saveLinks, editedFiles } of build()) {
        // They take the place of the files that are copied from public/.
        for (const [fileName, source] of editedFiles) {
          this.emitFile({ type: 'asset', fileName, source });
        }
        this.emitFile({ type: 'asset', fileName: `data/${region.id}.json`, source: json });
        if (saveLinks !== undefined) {
          const fileName = `data/${region.id}${SAVE_LINKS_ENDING}`;
          this.emitFile({ type: 'asset', fileName, source: saveLinks });
        }
      }
    },
    configureServer(server) {
      // Not a reload: the workshop is still open when it has saved.
      server.watcher.on('all', (_, file) => {
        if (!/[\\/]edits[\\/](regions|interiors)[\\/]/.test(file)) return;
        for (const id of Object.keys(modules)) {
          const module = server.moduleGraph.getModuleById(id);
          if (module) server.moduleGraph.invalidateModule(module);
        }
      });
      server.middlewares.use((request, response, next) => {
        const edited = editedFile(request.url ?? '');
        if (edited !== undefined) {
          const type = Object.entries(contentTypes).find(([ending]) =>
            request.url?.split('?')[0]?.endsWith(ending),
          )?.[1];
          response.setHeader('Content-Type', type ?? 'application/json');
          response.end(edited);
          return;
        }
        const [, id, ending] =
          /^\/data\/([a-z0-9-]+)(\.save)?\.json(?:\?|$)/.exec(request.url ?? '') ?? [];
        const [built] = id ? build(id) : [];
        const content = ending ? built?.saveLinks : built?.json;
        if (content === undefined) return next();
        response.setHeader('Content-Type', 'application/json');
        response.end(content);
      });
    },
  };
}
