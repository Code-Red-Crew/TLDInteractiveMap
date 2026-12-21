import * as z from 'zod';
import { SHARE_VERSION } from '../constants/share';
import { areaSchema, ownMarkerSchema, routeSchema } from './progress';

/** What a shared link holds. Without ids, because the receiver gives everything a new one. */
export const shareSchema = z.object({
  version: z.literal(SHARE_VERSION),
  regionId: z.string(),
  markers: z.array(ownMarkerSchema.omit({ id: true })),
  routes: z.array(routeSchema.omit({ id: true })),
  areas: z.array(areaSchema.omit({ id: true })),
});

export type Share = Readonly<z.infer<typeof shareSchema>>;
