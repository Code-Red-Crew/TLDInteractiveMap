import { interiorSchema } from './interiorSchema';
import { parseFiles } from './parseFiles';

const files = import.meta.glob('./interiors/*.json', { eager: true, import: 'default' });

/** Every JSON file in ./interiors, validated, by id. */
export const interiors = new Map(
  parseFiles(files, interiorSchema).map((interior) => [interior.id, interior]),
);
