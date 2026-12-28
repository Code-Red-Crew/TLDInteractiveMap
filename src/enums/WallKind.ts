/** What a wall of the rooms in 3D has on its two sides. The files of the rooms and the program that draws them have these numbers. */
export enum WallKind {
  /** A room on one side only. */
  Outer = 0,
  /** Rooms on both sides. */
  Between = 1,
  /** A pillar, which hides little. */
  Post = 2,
  /** What closes a vehicle or a ruin from above. */
  Roof = 3,
}
