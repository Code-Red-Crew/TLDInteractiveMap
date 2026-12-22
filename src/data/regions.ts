import regionList from 'virtual:regions';
import * as z from 'zod';
import { interiorSchema } from './interiorSchema';
import { lootListsSchema } from './lootSchema';
import type { RegionExit } from '../utils/connections';
import { regionSchema, type Region } from './schema';

/** What is known of a region before it is opened. */
export interface RegionSummary extends Pick<Region, 'id' | 'name' | 'image'> {
  /** Path of the file with its markers, interiors and loot. */
  dataSrc: string;
  /** Changes with anything in the region. */
  version: string;
  /** Size of all its files together. */
  bytes: number;
  exits: readonly RegionExit[];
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

/** Reads a region's data file. Throws when it does not fit. */
export async function readRegionData(response: Response): Promise<RegionData> {
  const result = regionDataSchema.safeParse(await response.json());
  if (!result.success) throw new Error(`${response.url}: ${result.error.message}`);
  return result.data;
}
