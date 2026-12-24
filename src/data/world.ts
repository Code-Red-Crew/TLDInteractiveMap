import worldFile from './world.json' with { type: 'json' };
import { worldSchema } from './worldSchema';

/** Where the regions are on the world map, and the ways between them. */
export const world = worldSchema.parse(worldFile);
