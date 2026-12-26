import regionList from 'virtual:regions';
import * as z from 'zod';
import { interiorSchema } from './interiorSchema';
import { lootListsSchema } from './lootSchema';
import { locale, nameOf } from '../text_resources';
import type { RegionExit } from '../utils/connections';
import { translateRegionData, translateSaveLinks, translateSummary } from '../utils/translateNames';
import { saveLinksSchema, type SaveLinks } from './saveLinksSchema';
import { regionSchema, type Region } from './schema';

/** What is known of a region before it is opened. */
export interface RegionSummary extends Pick<Region, 'id' | 'name' | 'image'> {
  /** Path of the file with its markers, interiors and loot. */
  dataSrc: string;
  /** Path of the file that connects its markers with a save of the game. Left out when that is not known. */
  saveLinksSrc?: string;
  exits: readonly RegionExit[];
  markerCount: number;
  /** Changes with anything in the region. */
  version: string;
  /** Size of all its files together. */
  bytes: number;
}

const regionDataSchema = z.strictObject({
  region: regionSchema,
  interiors: z.array(interiorSchema),
  /** What the containers of the region and its buildings can hold. */
  loot: lootListsSchema,
});

export type RegionData = z.infer<typeof regionDataSchema>;

/** Every region, sorted by its name in the player's language. */
export const regions: readonly RegionSummary[] = regionList
  .map((summary) => translateSummary(summary, nameOf))
  .sort((a, b) => a.name.localeCompare(b.name, locale));

async function readFile<T>(response: Response, schema: z.ZodType<T>): Promise<T> {
  const result = schema.safeParse(await response.json());
  if (!result.success) throw new Error(`${response.url}: ${result.error.message}`);
  return result.data;
}

/** Reads a region's data file. Throws when it does not fit. */
export const readRegionData = async (response: Response): Promise<RegionData> =>
  translateRegionData(await readFile(response, regionDataSchema), nameOf);

/** Reads the file that `saveLinksSrc` names. Throws when it does not fit. */
export const readSaveLinks = async (response: Response): Promise<SaveLinks> =>
  translateSaveLinks(await readFile(response, saveLinksSchema), nameOf);
