import * as z from 'zod';
import { FloorShape } from '../enums/FloorShape';
import { FurnitureKind } from '../enums/FurnitureKind';
import { VehicleInside } from '../enums/VehicleInside';
import { idSchema } from './schema';

const four = z.tuple([z.number(), z.number(), z.number(), z.number()]);
/** From a spot to another, and the thickness. */
const wall = z.tuple([z.number(), z.number(), z.number(), z.number(), z.number().positive()]);
const spot = z.tuple([z.number(), z.number()]);

const furnitureSchema = z.strictObject({
  kind: z.enum(FurnitureKind),
  /** The middle, the size along the front and from the front to the back, and how far it is turned, in degrees. */
  box: z.tuple([z.number(), z.number(), z.number(), z.number(), z.number()]),
  /** Metres over the floor. */
  bottom: z.number(),
  top: z.number(),
});

const roomSchema = z.strictObject({
  shape: z.literal(FloorShape.Rooms),
  /** That of the floor. */
  id: idSchema,
  /** Rectangles that the floor is made of, from corner to corner. */
  boards: z.array(four),
  /**
   * The middle lines of the walls and their thickness, under the height of windows and at that height. Where only the
   * first has one is a window.
   */
  low: z.array(wall),
  high: z.array(wall),
  /** Of railings and pillars: the spot, how thick it is, and whether it is as high as the walls (1) or a railing (0). */
  posts: z.array(z.tuple([z.number(), z.number(), z.number(), z.literal([0, 1])])),
  furniture: z.array(furnitureSchema),
  /** Staircases to other floors: where they start on this floor, where they end, and how many metres they go up, or down. */
  stairs: z.array(z.strictObject({ from: spot, to: spot, rise: z.number() })),
});

const caveSchema = z
  .strictObject({
    shape: z.literal(FloorShape.Cave),
    id: idSchema,
    /** Points of the grid of heights, which reaches from edge to edge of the plan. */
    columns: z.number().int().min(2),
    rows: z.number().int().min(2),
    /** Metres that one step of `heights` stands for. */
    heightStep: z.number().positive(),
    /** Over the lowest ground, written as in `terrainSchema`. */
    heights: z.array(z.number().int().nullable()),
    /** Lines around the ground and around pillars. Walking along one, the ground is on the left. */
    rims: z.array(z.array(spot).min(3)),
    /** Where the cave can be left: there is no rock there. */
    ways: z.array(spot),
  })
  .refine(
    ({ columns, rows, heights }) => heights.length === columns * rows,
    'the grid needs a height for each of its points',
  );

const vehicleInsideSchema = z.strictObject({
  shape: z.literal(FloorShape.Vehicle),
  id: idSchema,
  vehicle: z.enum(VehicleInside),
  /** Where the point 0, 0 of our drawing is, and how far it is turned clockwise, in degrees. */
  middle: spot,
  turn: z.number(),
});

/** The floors of a building, cave or vehicle in 3D. Positions are pixels of the plans. */
export const roomsSchema = z.strictObject({
  floors: z
    .array(z.discriminatedUnion('shape', [roomSchema, caveSchema, vehicleInsideSchema]))
    .min(1),
});

export type Room = z.infer<typeof roomSchema>;
export type Cave = z.infer<typeof caveSchema>;
export type InsideVehicle = z.infer<typeof vehicleInsideSchema>;
export type FloorIn3D = z.infer<typeof roomsSchema>['floors'][number];
export type Furniture = z.infer<typeof furnitureSchema>;
