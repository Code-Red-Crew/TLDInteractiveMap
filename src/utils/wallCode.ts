import { WALL_FACTOR, WALL_KINDS, WALL_TURNS } from '../constants/walls';
import type { RoomWall } from '../data/roomsSchema';

/**
 * What the graphics card has to know of a wall, as one number that is added to the pattern of its sides: to which side
 * it looks, its kind, and whether it goes away as a whole. 0 is for what is no wall.
 */
export const wallCode = ({
  turn,
  kind,
  hangs = false,
}: Pick<RoomWall, 'turn' | 'kind' | 'hangs'>) =>
  WALL_FACTOR * (1 + turn + WALL_TURNS * (kind + (hangs ? WALL_KINDS : 0)));
