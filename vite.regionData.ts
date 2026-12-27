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

export interface DataFolder {
  /** Has the folders `regions`, `interiors` and `saveLinks` with the JSON files, `loot.json` and `itemNames.json`. */
  data: string;
  /** Has the images that they name. */
  images: string;
}

interface BuiltRegion {
  summary: RegionSummary;
  /** Content of the region's data file. */
  json: string;
  /** Content of the file that connects it with a save. */
  saveLinks: string | undefined;
  region: Region;
  interiors: Interior[];
  loot: LootLists;
}

const VIRTUAL_REGIONS = 'virtual:regions';
const VIRTUAL_SEARCH_INDEX = 'virtual:search-index';
const VERSION_LENGTH = 10;
const SAVE_LINKS_ENDING = '.save.json';

export const versionOf = (...contents: (Buffer | string)[]) => {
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
        .map((file) => {
          const region: Region = JSON.parse(readFileSync(`${folder.data}/regions/${file}`, 'utf8'));
          return { folder, region };
        }),
    )
    .sort((a, b) => a.region.name.localeCompare(b.region.name));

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
  const interiors = [...interiorIds].map((id): Interior =>
    JSON.parse(readFileSync(`${data}/interiors/${id}.json`, 'utf8')),
  );

  const contents = new Map(
    regionFiles(region.image, interiors).map((src) => [src, readFileSync(`${images}/${src}`)]),
  );
  // A changed file gets a new address, so an old stored copy is never mistaken for it.
  const versioned = (src: string, files = [src]) =>
    `${src}?v=${versionOf(...files.map((name) => contents.get(name) ?? ''))}`;

  const { src, heights, tiles, ...size } = region.image;
  const image = {
    src: versioned(src),
    ...size,
    ...(heights && {
      heights: { src: versioned(heights.src), plainMap: versioned(heights.plainMap) },
    }),
    ...(tiles && {
      tiles: { ...tiles, src: versioned(tiles.src, allTileSrcs(tiles)) },
    }),
  };
  const versionedInteriors = interiors.map((interior) => ({
    ...interior,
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
  const files = [json, ...(saveLinks === undefined ? [] : [saveLinks])];
  const bytes = [...contents.values(), ...files].reduce(
    (sum, content) => sum + Buffer.byteLength(content),
    0,
  );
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
      version: versionOf(...files),
      bytes,
    },
    json,
    saveLinks,
    region,
    interiors,
    loot,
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
    generateBundle() {
      for (const { region, json, saveLinks } of build()) {
        this.emitFile({ type: 'asset', fileName: `data/${region.id}.json`, source: json });
        if (saveLinks !== undefined) {
          const fileName = `data/${region.id}${SAVE_LINKS_ENDING}`;
          this.emitFile({ type: 'asset', fileName, source: saveLinks });
        }
      }
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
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
