import { parseFiles } from './parseFiles';
import { regionSchema } from './schema';

const files = import.meta.glob('./regions/*.json', { eager: true, import: 'default' });

/** Every JSON file in ./regions, validated and sorted by name. */
export const regions = parseFiles(files, regionSchema).sort((a, b) => a.name.localeCompare(b.name));
