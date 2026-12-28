import { SHAPE_COLORS as COLORS, SHAPE_SIZES as SIZES } from '../constants/terrainShapes';
import type { ShapeFrame } from './shapeFrame';

/** Rocks around a dark opening, whose front is the way out. */
export function addCaveMouth(frame: ShapeFrame, ground: number) {
  const { width, height } = SIZES.cave;
  const half = width / 2;
  frame.box([-half, half], [-1.5, 0], [ground - 2, ground + height], COLORS.hollow);
  frame.box(
    [-half - 2.2, -half + 0.2],
    [-2.6, 0.9],
    [ground - 2, ground + height + 0.3],
    COLORS.rock,
    COLORS.snow,
    0.45,
  );
  frame.box(
    [half - 0.2, half + 1.8],
    [-2.4, 0.7],
    [ground - 2, ground + height - 0.4],
    COLORS.rockDark,
    COLORS.snow,
    0.4,
  );
  frame.box(
    [-half - 1.4, half + 1.1],
    [-2.8, 0.5],
    [ground + height - 0.5, ground + height + 1.3],
    COLORS.rock,
    COLORS.snow,
    0.6,
  );
}
