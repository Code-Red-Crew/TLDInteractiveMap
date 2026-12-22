import type { ZodType } from 'zod';

/** Validates JSON files found by `import.meta.glob`. A file that does not fit stops the site, naming the file. */
export function parseFiles<T>(files: Record<string, unknown>, schema: ZodType<T>): T[] {
  return Object.entries(files).map(([path, data]) => {
    const result = schema.safeParse(data);
    if (!result.success) throw new Error(`${path}: ${result.error.message}`);
    return result.data;
  });
}
