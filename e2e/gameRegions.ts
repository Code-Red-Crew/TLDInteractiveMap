import { readdirSync, readFileSync } from 'node:fs';
import { FIRST_REGION_ID } from '../src/constants/map';
import { regionSchema } from '../src/data/schema';

const FOLDER = 'src/data/regions';

/** The regions of the game that the site has. The site of the browser tests has the sample region as well. */
export const gameRegions = readdirSync(FOLDER).map((file) =>
  regionSchema.parse(JSON.parse(readFileSync(`${FOLDER}/${file}`, 'utf8'))),
);

/** Every region but the one that the site opens first. */
export const otherRegions = gameRegions.filter(({ id }) => id !== FIRST_REGION_ID);

/** How many regions the site of the browser tests lists. */
export const REGION_COUNT = gameRegions.length + 1;
