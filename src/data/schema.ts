import * as z from 'zod';
import { Expansion } from '../enums/Expansion';
import { MarkerType } from '../enums/MarkerType';
import { RandomKind } from '../enums/RandomKind';
import { SurvivalMode } from '../enums/SurvivalMode';
import { factSchema } from './factSchema';

export const idSchema = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'must be kebab-case');

/**
 * How many of a random group the game turns on in each mode. A mode left out is not known
 * from the game data: it does not mean the marker is missing there.
 */
const randomCounts = z.partialRecord(z.enum(SurvivalMode), z.number().int().min(1));

/**
 * Id that the markers of one random group share, also when some of them are inside a building. It can change with a
 * game update: do not save it. Left out when the group is not known.
 */
const randomGroup = idSchema.optional();

/** The game turns this marker on by chance. */
const randomSchema = z
  .discriminatedUnion('kind', [
    /** One of `of` spots like it, of which the game turns on `counts`. */
    z.strictObject({
      kind: z.literal(RandomKind.Spots),
      group: randomGroup,
      of: z.number().int().min(2),
      counts: randomCounts,
    }),
    /** The game builds `counts` of `of` layouts of this place; the marker is in `in` of them. */
    z.strictObject({
      kind: z.literal(RandomKind.Layouts),
      group: randomGroup,
      of: z.number().int().min(2),
      counts: randomCounts,
      in: z.number().int().min(1),
    }),
  ])
  .refine(({ of, counts }) => Object.values(counts).every((count) => count <= of), {
    message: 'a count cannot be more than `of`',
  });

const percent = z.number().int().min(1).max(100);

/** Image pixels from the top-left corner. */
export const pointSchema = z.strictObject({
  x: z.number().nonnegative(),
  y: z.number().nonnegative(),
});

/** A rope climb: the marker is its top. */
const climbSchema = z.strictObject({
  bottom: pointSchema,
  /** Ledges partway down where the player can step off. */
  ledges: z.number().int().min(1).optional(),
  /** Metres from the top to the bottom. */
  height: z.number().int().positive(),
  /** A rope hangs there when the game starts. Otherwise the player brings one for the anchor. */
  hasRope: z.boolean(),
});

/** Another region that an exit leads to. */
const connectionSchema = z.strictObject({
  /** Id that the region has, or will have, on this site. */
  region: idSchema,
  name: z.string().min(1),
  /** Names of the caves, mines and passes between the two, in the order that the player comes through. */
  through: z.array(z.string().min(1)),
});

/** Where a door comes out, on a map or in a building. */
const doorTargetSchema = z
  .strictObject({
    /** Of the region or building behind it. Left out when it leads outside, or to another part of the same place. */
    name: z.string().min(1).optional(),
    /** A marker of a region. Left out when the door leads to the same building. */
    place: z.strictObject({ region: idSchema, marker: idSchema }).optional(),
    /** A door on the plan of that marker's building. Left out when it leads to the map. */
    spot: z.strictObject({ floorId: idSchema, itemId: idSchema }).optional(),
  })
  .refine(({ place, spot }) => place || spot, 'a door must lead somewhere');

/** One of the insides that a building can have. The game picks one of them at random for each run. */
const layoutSchema = z.strictObject({
  /** From ./interiors. */
  interior: idSchema,
  name: z.string().min(1),
  /** Percent chance of it in each mode. A mode left out never has it. */
  chance: z.partialRecord(z.enum(SurvivalMode), percent),
});

export const markerSchema = z.strictObject({
  id: idSchema,
  type: z.enum(MarkerType),
  name: z.string().min(1),
  /** What the player wrote about a marker of their own. */
  description: z.string().min(1).optional(),
  /** What the map tells about it. */
  facts: z.array(factSchema).min(1).optional(),
  /** Modes the marker exists in. Leave out when it exists in all of them. */
  modes: z
    .array(z.enum(SurvivalMode))
    .min(1)
    .refine((modes) => new Set(modes).size === modes.length, 'modes must not repeat')
    .optional(),
  /** Only a player with this expansion has it, in a region or building of the base game. */
  expansion: z.enum(Expansion).optional(),
  /** What a player with Far Territory finds here instead of `name`: a special rifle for a plain one. */
  expansionName: z.string().min(1).optional(),
  random: randomSchema.optional(),
  /**
   * Percent chance that it is there in a run, or one for each mode it is in. Leave out when it always is
   * there.
   */
  chance: z.union([percent.max(99), z.partialRecord(z.enum(SurvivalMode), percent)]).optional(),
  climb: climbSchema.optional(),
  leadsTo: z.array(connectionSchema).min(1).optional(),
  /** Only for doors on a plan. Without it, the door leads out of the building that the player came in by. */
  opens: doorTargetSchema.optional(),
  /** What it can hold by chance: a list of `lootListsSchema`. */
  loot: idSchema.optional(),
  /** The building's inside, from ./interiors. Several buildings can have the same one. */
  interior: idSchema.optional(),
  /** Instead of `interior`, when the inside is another one in each run. */
  layouts: z.array(layoutSchema).min(1).optional(),
  /** Image pixels from the top-left corner. */
  x: z.number().nonnegative(),
  y: z.number().nonnegative(),
});

/** What a marker says, without its id and where it is. Reads that out of a whole marker. */
export const markerDataSchema = markerSchema.omit({ id: true, x: true, y: true }).strip();

/** The name of a place, written on the map around this point. */
const placeSchema = pointSchema.extend({ name: z.string().min(1) });

export const regionSchema = z
  .strictObject({
    id: idSchema,
    name: z.string().min(1),
    image: z.strictObject({
      /**
       * Path inside public/, without a leading slash. The file may be smaller than `width` by `height`,
       * which is the size that positions are measured in: a map with tiles only needs half of it.
       */
      src: z.string().regex(/^maps\//, 'must start with maps/'),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
      /**
       * The image has colours for the height of the land. `src` is only those colours: the tiles are see-through
       * where there is only land, and it lies behind them. `plainMap` is the image without them.
       */
      heights: z
        .strictObject({
          src: z.string().regex(/^maps\//, 'must start with maps/'),
          plainMap: z.string().regex(/^maps\//, 'must start with maps/'),
        })
        .optional(),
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

      /** For the 3D map. Left out when the region has none. */
      terrain: z
        .strictObject({
          /** The land and what stands on it, as in `terrainSchema`. */
          src: z.string().regex(/^maps\//, 'must start with maps/'),
          /** A picture of the whole map that lies on the land: without symbols, as things have shapes there. */
          surface: z.string().regex(/^maps\//, 'must start with maps/'),
        })
        .optional(),
    }),
    /** The largest first: its name stays where two have no room. */
    places: z.array(placeSchema).default([]),
    markers: z.array(markerSchema),
  })
  .superRefine(({ image, places, markers }, ctx) => {
    places.forEach(({ name, x, y }, index) => {
      if (x <= image.width && y <= image.height) return;
      ctx.addIssue({
        code: 'custom',
        path: ['places', index],
        message: `"${name}" is outside the image`,
      });
    });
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
      const bottom = marker.climb?.bottom;
      if (bottom && (bottom.x > image.width || bottom.y > image.height)) {
        fail('the bottom of the climb is outside the image');
      }
      seen.add(marker.id);
    });
  });

export type Region = z.infer<typeof regionSchema>;
export type Marker = Region['markers'][number];
export type Place = Region['places'][number];
export type MarkerRandom = NonNullable<Marker['random']>;
export type MarkerChance = NonNullable<Marker['chance']>;
export type Connection = z.infer<typeof connectionSchema>;
export type MarkerLayout = NonNullable<Marker['layouts']>[number];
export type MarkerClimb = NonNullable<Marker['climb']>;
