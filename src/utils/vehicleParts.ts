import { SHAPE_WHEELS } from '../constants/terrainShapes';
import type { ShapeFrame } from './shapeFrame';

export interface VehiclePlan {
  /** Metres. */
  length: number;
  width: number;
  /** The height that its wheels stand on. The frame it is drawn in leans as the ground does. */
  ground: number;
}

/** Wheels with tyres at these parts of the length, on both sides. They stick out a little, so that they can be seen. */
export function addWheels(
  frame: ShapeFrame,
  { length, width, ground }: VehiclePlan,
  { at, radius }: { at: readonly number[]; radius: number },
) {
  const wheel = { ...SHAPE_WHEELS.car, radius };
  for (const part of at) {
    for (const side of [-1, 1]) {
      const v = side * (width / 2 - wheel.width / 2 + 0.03);
      frame.wheel([(part * length) / 2, v], ground + radius, wheel);
    }
  }
}
