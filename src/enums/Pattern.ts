/** What a side of a shape is made of. The files of the 3D maps and the program that draws them have these numbers. */
export enum Pattern {
  Plain = 0,
  /** Boards or logs that lie, or stand. */
  BoardsAcross = 1,
  BoardsUp = 2,
  Shingles = 3,
  Bricks = 4,
  Concrete = 5,
  Corrugated = 6,
  Snow = 7,
  Glass = 8,
}
