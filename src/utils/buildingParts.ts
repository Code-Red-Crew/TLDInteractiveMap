import { SHAPE_COLORS as COLORS, SHAPE_SIZES as SIZES } from '../constants/terrainShapes';
import type { ShapeFrame, Side, Span } from './shapeFrame';

/** What a building is drawn from. Its door is in the front wall. */
export interface BuildingPlan {
  /** Metres along the front, and from the front to the back. */
  length: number;
  width: number;
  /** The lowest and the highest ground under it. */
  low: number;
  high: number;
  /** Where the door is along the front: 0 is the middle. */
  door: number;
  /** Metres from the highest ground to its top, where that is known. */
  height?: number | undefined;
}

export type Footprint = readonly [length: number, width: number];

export const within = (value: number, most: number) =>
  Math.min(Math.max(value, -Math.max(most, 0)), Math.max(most, 0));

/** Always the same number from 0 to 1 for the same building and part. */
export const chanceOf = ({ length, width, low }: BuildingPlan, part: number) =>
  Math.abs(Math.sin(length * 91.7 + width * 47.3 + low * 13.1 + part * 78.2) * 9631) % 1;

/** From one side of the middle to the other. */
export const around = (length: number): Span => [-length / 2, length / 2];

/** The corners of a footprint, one after the other. */
export const cornersOf = ([length, width]: Footprint) => {
  const [u, v] = [length / 2, width / 2];
  return [
    [-u, -v],
    [u, -v],
    [u, v],
    [-u, v],
  ] as const;
};

/** Calls `draw` for each side of a footprint, with its two corners. */
export function eachSide(
  size: Footprint,
  draw: (from: readonly [number, number], to: readonly [number, number], side: number) => void,
) {
  const corners = cornersOf(size);
  corners.forEach((from, index) => draw(from, corners[(index + 1) % 4] ?? from, index));
}

/** A door in the front wall. Returns where its middle is: not over a corner. */
export function addDoor(
  frame: ShapeFrame,
  size: Footprint,
  at: number,
  floor: number,
  color: string = COLORS.door,
): number {
  const { width, height } = SIZES.door;
  const { frame: edge } = SIZES.window;
  const middle = within(at, size[0] / 2 - width);
  const wide = (extra: number): Span => [middle - width / 2 - extra, middle + width / 2 + extra];
  frame.onWall('front', size, wide(edge), [floor, floor + height + edge], 0.05, COLORS.frame);
  frame.onWall('front', size, wide(0), [floor, floor + height], 0.09, color);
  return middle;
}

export function addWindow(
  frame: ShapeFrame,
  side: Side,
  size: Footprint,
  at: number,
  sill: number,
) {
  const { width, height, frame: edge } = SIZES.window;
  const wide = (extra: number): Span => [at - width / 2 - extra, at + width / 2 + extra];
  frame.onWall(side, size, wide(edge), [sill - edge, sill + height + edge], 0.05, COLORS.frame);
  frame.onWall(side, size, wide(0), [sill, sill + height], 0.08, COLORS.glass);
}

/** Colours of a roof under snow, over walls of one colour. */
export const snowRoof = (wall: string) => ({
  top: COLORS.snow,
  edge: COLORS.snowEdge,
  wall,
});

/** Posts with two rails from one point to another. */
export function addRailing(
  frame: ShapeFrame,
  [fromU, fromV]: readonly [number, number],
  [toU, toV]: readonly [number, number],
  floor: number,
  color: string = COLORS.woodDark,
) {
  const { height, gap } = SIZES.railing;
  const at = (part: number, y: number) =>
    frame.at(fromU + (toU - fromU) * part, fromV + (toV - fromV) * part, floor + y);
  const length = Math.hypot(toU - fromU, toV - fromV);
  if (length < 0.4) return;
  frame.beam(at(0, height), at(1, height), 0.1, color);
  frame.beam(at(0, height / 2), at(1, height / 2), 0.07, color);
  const posts = Math.max(1, Math.round(length / gap));
  for (let post = 0; post <= posts; post++) {
    frame.beam(at(post / posts, 0), at(post / posts, height), 0.1, color);
  }
}

/** Steps down from a floor to the ground, away from the front at `v`. */
export function addSteps(
  frame: ShapeFrame,
  {
    at,
    v,
    floor,
    ground,
    width = 1.2,
  }: { at: number; v: number; floor: number; ground: number; width?: number },
) {
  const count = Math.min(Math.max(1, Math.round((floor - ground) / 0.28)), 8);
  for (let step = 0; step < count; step++) {
    const top = floor - ((floor - ground) * (step + 0.5)) / count;
    frame.box(
      [at - width / 2, at + width / 2],
      [v + step * 0.3, v + (step + 1) * 0.3],
      [ground - 0.4, top],
      COLORS.deck,
      COLORS.snow,
    );
  }
}
