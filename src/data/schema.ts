import * as z from 'zod';
import { MarkerCategory } from '../enums/MarkerCategory';

const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'must be kebab-case');

const markerSchema = z.strictObject({
  id,
  category: z.enum(MarkerCategory),
  name: z.string().min(1),
  description: z.string().min(1).optional(),
  /** Image pixels from the top-left corner. */
  x: z.number().nonnegative(),
  y: z.number().nonnegative(),
});

export const regionSchema = z
  .strictObject({
    id,
    name: z.string().min(1),
    image: z.strictObject({
      /** Path inside public/, without a leading slash. */
      src: z.string().regex(/^maps\//, 'must start with maps/'),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
    }),
    markers: z.array(markerSchema),
  })
  .superRefine(({ image, markers }, ctx) => {
    const seen = new Set<string>();
    markers.forEach((marker, index) => {
      const fail = (message: string) =>
        ctx.addIssue({ code: 'custom', path: ['markers', index], message });
      if (seen.has(marker.id)) fail(`duplicate marker id "${marker.id}"`);
      if (marker.x > image.width || marker.y > image.height) fail('marker is outside the image');
      seen.add(marker.id);
    });
  });

export type Region = z.infer<typeof regionSchema>;
export type Marker = Region['markers'][number];
