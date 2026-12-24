import { interiorSchema } from './interiorSchema';
import lootFile from './loot.json';
import { lootListsSchema } from './lootSchema';
import { parseFiles } from './parseFiles';
import { saveLinksFileSchema } from './saveLinksSchema';
import { regionSchema } from './schema';

// Only for tests: the site loads one region at a time, see `regions.ts`.

export const allRegions = parseFiles(
  import.meta.glob('./regions/*.json', { eager: true, import: 'default' }),
  regionSchema,
);

export const allInteriors = parseFiles(
  import.meta.glob('./interiors/*.json', { eager: true, import: 'default' }),
  interiorSchema,
);

export const allLoot = lootListsSchema.parse(lootFile);

export const allSaveLinks = parseFiles(
  import.meta.glob('./saveLinks/*.json', { eager: true, import: 'default' }),
  saveLinksFileSchema,
);
