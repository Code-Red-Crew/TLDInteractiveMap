/** What is on top of a block of a building. The files of the 3D maps have these values. */
export enum BlockRoof {
  Flat = 'flat',
  /** Two slopes, with the ridge along the block. */
  Gable = 'gable',
  /** Round, as half a tube, along the block. */
  Arch = 'arch',
  /** One slope, highest at the back. */
  Shed = 'shed',
  /** Slopes on all sides. */
  Hip = 'hip',
}
