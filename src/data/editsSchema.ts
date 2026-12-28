import * as z from 'zod';
import { EditKind } from '../enums/EditKind';
import { EditLayer } from '../enums/EditLayer';
import { TrailLook } from '../enums/TrailLook';
import { idSchema, markerDataSchema, markerSchema } from './schema';
import { modelSchema, thingSchema } from './terrainSchema';

/** Where something stands. */
export const placementSchema = z.strictObject({
  /** Pixels of the map or plan, from its top-left corner. */
  x: z.number().nonnegative(),
  y: z.number().nonnegative(),
  /** Metres, as in the file of the 3D map. Left out for what has none. */
  height: z.number().optional(),
  /** Degrees, clockwise. */
  turn: z.number().optional(),
  /** Times the size that it was exported with. */
  scale: z.number().positive().optional(),
});

/** Data of a marker that differs from the exported one, by its fields. The rest can still change with an export. */
const markerChangeSchema = z.strictObject({
  set: markerDataSchema.strict().partial().optional(),
  /** Fields that it does not have any more. */
  unset: z.array(z.string()).min(1).optional(),
});

/** A shape by itself, so that it stays when the map that it is from changes. */
export const shapeDataSchema = z
  .strictObject({
    models: z.array(modelSchema).min(1),
    /** As in `thingSchema`, from the middle of the shape. `of` counts the `models` here. */
    places: z.array(thingSchema).min(1),
  })
  .refine(
    ({ models, places }) => places.every(({ of }) => of < models.length),
    'each place needs a model of the shape',
  );

/** Which thing it is about. */
const target = {
  layer: z.enum(EditLayer),
  /** `key` of an `EditItem`: an id, or the exported position of what has none. For something new, a key of its own. */
  item: z.string().min(1),
  /** Of a building. */
  floor: idSchema.optional(),
};

export const editSchema = z.discriminatedUnion('kind', [
  z.strictObject({
    kind: z.literal(EditKind.Changed),
    ...target,
    to: placementSchema,
    /** Of a marker. */
    change: markerChangeSchema.optional(),
  }),
  z.strictObject({ kind: z.literal(EditKind.Removed), ...target }),
  z.strictObject({
    kind: z.literal(EditKind.Copied),
    ...target,
    /** The `item` that it looks like. It has to be an exported one. */
    copyOf: z.string().min(1),
    to: placementSchema,
    change: markerChangeSchema.optional(),
  }),
  z.strictObject({
    kind: z.literal(EditKind.NewMarker),
    ...target,
    layer: z.literal(EditLayer.Markers),
    /** Its position is that of `to`. */
    marker: markerSchema,
    to: placementSchema,
  }),
  z.strictObject({
    kind: z.literal(EditKind.NewShape),
    ...target,
    layer: z.literal(EditLayer.Things),
    name: z.string().min(1).optional(),
    shape: shapeDataSchema,
    to: placementSchema,
  }),
  z.strictObject({
    kind: z.literal(EditKind.Line),
    ...target,
    layer: z.literal(EditLayer.Trails),
    look: z.enum(TrailLook),
    /** The trail goes through these, in map pixels. */
    points: z.array(z.strictObject({ x: z.number(), y: z.number() })).min(2),
    /** The export has no trail with this key. */
    isNew: z.literal(true).optional(),
  }),
]);

/**
 * Corrections made by hand in the workshop. They are kept apart from the exported files and applied to them while the
 * site is built, so an export does not lose them.
 */
export const editsFileSchema = z
  .strictObject({ edits: z.array(editSchema) })
  .refine(
    ({ edits }) =>
      new Set(edits.map(({ floor, layer, item }) => JSON.stringify([floor, layer, item]))).size ===
      edits.length,
    'there can be one edit for each thing',
  );

export type Placement = z.infer<typeof placementSchema>;
export type ShapeData = z.infer<typeof shapeDataSchema>;
export type MarkerChange = z.infer<typeof markerChangeSchema>;
export type Edit = z.infer<typeof editSchema>;
export type EditsFile = z.infer<typeof editsFileSchema>;
