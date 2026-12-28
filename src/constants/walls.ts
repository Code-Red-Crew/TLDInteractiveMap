import { WallView } from '../enums/WallView';

/** The button goes through these in turn. */
export const WALL_VIEWS = [WallView.Auto, WallView.Full, WallView.Low] as const;

/** Steps of a full turn in which the files say to which side a wall looks. 0 is east, and a quarter of them south. */
export const WALL_TURNS = 64;
/** Kinds of walls that a number for the graphics card can hold. */
export const WALL_KINDS = 4;
/** In that number, what tells of the wall is this many times larger than the pattern. */
export const WALL_FACTOR = 100;
/** Metres over the floor that are left of a low wall. The files have the top of low walls at this height. */
export const LOW_WALL = 1.1;
/** A wall goes down when the view looks at it from outside at least this much: 0 is along it, 1 straight at it. */
export const WALL_SLANT = 0.1;

/** As the program of the shapes knows them: no low walls, those in the way, all. */
export const LOW_WALLS: Record<WallView, number> = {
  [WallView.Full]: 0,
  [WallView.Auto]: 1,
  [WallView.Low]: 2,
};
