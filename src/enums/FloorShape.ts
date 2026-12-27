/** How a floor is drawn in 3D. The files of the rooms have these values. */
export enum FloorShape {
  Rooms = 'rooms',
  Cave = 'cave',
  Vehicle = 'vehicle',
  /** Made of the walls and things of the building itself, without a drawing of ours. */
  Real = 'real',
}
