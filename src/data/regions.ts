import { regionSchema } from './schema';

const files = import.meta.glob('./regions/*.json', { eager: true, import: 'default' });

/** Every JSON file in ./regions, validated and sorted by name. */
export const regions = Object.entries(files)
  .map(([path, data]) => {
    const result = regionSchema.safeParse(data);
    if (!result.success) throw new Error(`${path}: ${result.error.message}`);
    return result.data;
  })
  .sort((a, b) => a.name.localeCompare(b.name));
