import * as z from 'zod';
import { MarkerType } from '../enums/MarkerType';
import { SurvivalMode } from '../enums/SurvivalMode';

const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'must be kebab-case');

const markerSchema = z.strictObject({
  id,
  type: z.enum(MarkerType),
  name: z.string().min(1),
  description: z.string().min(1).optional(),
  /** Modes the marker exists in. Leave out when it exists in all of them. */
  modes: z
    .array(z.enum(SurvivalMode))
    .min(1)
    .refine((modes) => new Set(modes).size === modes.length, 'modes must not repeat')
    .optional(),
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
      /**
       * The same map cut into a square grid of tiles, shown when zoomed in: a large SVG is slow to redraw.
       * `src` has `{column}` and `{row}`, counted from the top-left; `count` is tiles per side.
       */
      tiles: z
        .strictObject({
          src: z
            .string()
            .regex(/^maps\//, 'must start with maps/')
            .regex(/\{column\}.*\{row\}/, 'must contain {column} and then {row}'),
          count: z.number().int().positive(),
        })
        .optional(),
    }),
    markers: z.array(markerSchema),
  })
  .superRefine(({ image, markers }, ctx) => {
    if (
      image.tiles &&
      (image.width % image.tiles.count !== 0 || image.height % image.tiles.count !== 0)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['image', 'tiles'],
        message: 'tiles must divide the image exactly',
      });
    }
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
