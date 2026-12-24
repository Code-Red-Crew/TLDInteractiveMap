import regionList from 'virtual:regions';
import * as z from 'zod';
import { interiorSchema } from './interiorSchema';
import { lootListsSchema } from './lootSchema';
import type { RegionExit } from '../utils/connections';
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
}

const regionDataSchema = z.strictObject({
  region: regionSchema,
  interiors: z.array(interiorSchema),
  /** What the containers of the region and its buildings can hold. */
  loot: lootListsSchema,
});

export type RegionData = z.infer<typeof regionDataSchema>;

/** Every region, sorted by name. */
export const regions = regionList;

async function readFile<T>(response: Response, schema: z.ZodType<T>): Promise<T> {
  const result = schema.safeParse(await response.json());
  if (!result.success) throw new Error(`${response.url}: ${result.error.message}`);
  return result.data;
}

/** Reads a region's data file. Throws when it does not fit. */
export const readRegionData = (response: Response): Promise<RegionData> =>
  readFile(response, regionDataSchema);

/** Reads the file that `saveLinksSrc` names. Throws when it does not fit. */
export const readSaveLinks = (response: Response): Promise<SaveLinks> =>
  readFile(response, saveLinksSchema);
