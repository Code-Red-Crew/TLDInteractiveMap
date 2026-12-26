import {
  SHAPE_COLORS as COLORS,
  SHAPE_SIDES,
  SHAPE_SIZES as SIZES,
} from '../constants/terrainShapes';
import { VehicleKind } from '../enums/VehicleKind';
import type { ShapeFrame, Side } from './shapeFrame';

export interface VehiclePlan {
  /** Metres. */
  length: number;
  width: number;
  /** The lowest and the highest ground under it. */
  low: number;
  high: number;
  /** The ground under its middle. */
  middle: number;
}

/** Wheels at these parts of the length, on both sides. */
function addWheels(
  frame: ShapeFrame,
  { length, width, low }: VehiclePlan,
  { at, size, top }: { at: readonly number[]; size: number; top: number },
) {
  for (const part of at) {
    for (const side of [-1, 1]) {
      const [u, v] = [(part * length) / 2, side * (width / 2 - 0.12)];
      frame.box(
        [u - size / 2, u + size / 2],
        [v - 0.14, v + 0.14],
        [low - 0.1, top],
        COLORS.wheel,
        COLORS.wheel,
        0.06,
      );
    }
  }
}

function addCar(frame: ShapeFrame, plan: VehiclePlan) {
  const { wheel, body, cabin } = SIZES.car;
  const { length, width, high } = plan;
  const [u, v] = [length / 2, width / 2];
  const floor = high + wheel / 2;
  const top = floor + body;
  addWheels(frame, plan, { at: [-0.62, 0.62], size: wheel, top: floor + 0.2 });
  frame.box([-u, u], [-v, v], [floor, top], COLORS.rust);
  frame.box(
    [-u * 0.55, u * 0.35],
    [-v + 0.1, v - 0.1],
    [top, top + cabin],
    COLORS.glass,
    COLORS.snow,
    0.15,
  );
}

function addTruck(frame: ShapeFrame, plan: VehiclePlan) {
  const { wheel, bed, cab } = SIZES.truck;
  const { length, width, high } = plan;
  const [u, v] = [length / 2, width / 2];
  const floor = high + wheel / 2;
  addWheels(frame, plan, { at: [-0.65, 0.6], size: wheel, top: floor + 0.3 });
  frame.box([-u, u], [-v, v], [floor, floor + bed], COLORS.rustDark, COLORS.snow);
  const size = [length * 0.3, width] as const;
  const start = length * 0.05;
  frame.box(
    [start, start + size[0]],
    [-v, v],
    [floor + bed, floor + cab],
    COLORS.rust,
    COLORS.snow,
    0.1,
  );
  frame.box(
    [start - 0.04, start + size[0] + 0.04],
    [-v + 0.2, v - 0.2],
    [floor + bed + 0.5, floor + cab - 0.15],
    COLORS.glass,
  );
  frame.box(
    [start + size[0], u],
    [-v + 0.1, v - 0.1],
    [floor + bed, floor + bed + 0.35],
    COLORS.rust,
    COLORS.snow,
  );
}

/** Of a railway: a closed one for goods. */
function addWagon(frame: ShapeFrame, plan: VehiclePlan) {
  const { lift, wall } = SIZES.wagon;
  const { length, low, high } = plan;
  // Two that lie side by side have one outline.
  const width = Math.min(plan.width, 4.2);
  const [u, v] = [length / 2, width / 2];
  const floor = high + lift;
  const top = floor + wall;
  for (const end of [-0.62, 0.62]) {
    frame.box(
      [end * u - 1.1, end * u + 1.1],
      [-v + 0.35, v - 0.35],
      [low - 0.1, floor],
      COLORS.wheel,
    );
  }
  frame.box([-u, u], [-v, v], [floor, top], COLORS.rust);
  const size = [length, width] as const;
  const sides: readonly Side[] = ['front', 'back'];
  for (const side of sides) {
    for (let rib = -u + 0.1; rib <= u; rib += (length - 0.2) / 8) {
      frame.onWall(side, size, [rib - 0.07, rib + 0.07], [floor, top], 0.08, COLORS.rustDark);
    }
    frame.onWall(side, size, [-1.2, 1.2], [floor + 0.15, top - 0.2], 0.14, COLORS.rustDark);
  }
  frame.box(
    [-u - 0.1, u + 0.1],
    [-v - 0.1, v + 0.1],
    [top, top + 0.35],
    COLORS.metal,
    COLORS.snow,
    0.3,
  );
}

/** A small rail car that carries people. */
function addSpeeder(frame: ShapeFrame, plan: VehiclePlan) {
  const { lift, wall } = SIZES.speeder;
  const { length, width, high } = plan;
  const floor = high + lift;
  const top = floor + wall;
  // Its outline has what lies around it too.
  const size = [length * 0.8, Math.min(width, 3)] as const;
  const [u, v] = [size[0] / 2, size[1] / 2];
  addWheels(frame, { ...plan, width: size[1] }, { at: [-0.5, 0.5], size: 0.8, top: floor });
  frame.box([-u - 0.4, u + 0.4], [-v, v], [floor - 0.25, floor], COLORS.wheel);
  frame.box([-u, u], [-v, v], [floor, top], COLORS.plane);
  for (const side of SHAPE_SIDES) {
    const half = (side === 'front' || side === 'back' ? u : v) - 0.3;
    const count = side === 'front' || side === 'back' ? 4 : 1;
    for (let i = 0; i < count; i++) {
      const [from, to] = [i, i + 1].map((n) => (n / count) * 2 * half - half);
      if (from === undefined || to === undefined) continue;
      frame.onWall(
        side,
        size,
        [from + 0.12, to - 0.12],
        [floor + 0.85, top - 0.3],
        0.05,
        COLORS.glass,
      );
    }
  }
  frame.box(
    [-u - 0.15, u + 0.15],
    [-v - 0.1, v + 0.1],
    [top, top + 0.2],
    COLORS.metal,
    COLORS.snow,
    0.12,
  );
}

/** A small one that crashed: a body with a window, a tail and one wing. */
function addPlane(frame: ShapeFrame, plan: VehiclePlan) {
  const { height, span } = SIZES.plane;
  const { length, middle } = plan;
  const [u, v] = [length / 2, 0.75];
  // On a mountain: it hangs over the slope instead of reaching down to it.
  const floor = middle + 0.1;
  const top = floor + height;
  frame.box([-u, u], [-v, v], [floor - 0.5, top], COLORS.plane, COLORS.metal, 0.15);
  frame.box(
    [u - 0.1, u + 1.1],
    [-v + 0.15, v - 0.15],
    [floor + 0.2, top - 0.5],
    COLORS.wheel,
    COLORS.wheel,
    0.2,
  );
  frame.box(
    [u * 0.25, u * 0.85],
    [-v - 0.03, v + 0.03],
    [top - 0.7, top - 0.15],
    COLORS.glass,
    COLORS.metal,
    0.1,
  );
  frame.box(
    [-u - 2.4, -u + 0.1],
    [-0.35, 0.35],
    [floor + 0.4, top - 0.35],
    COLORS.plane,
    COLORS.metal,
  );
  frame.box([-u - 2.4, -u - 1.4], [-0.08, 0.08], [top - 0.4, top + 1], COLORS.plane);
  frame.box([-0.2, 1.2], [-v, span / 2], [top, top + 0.16], COLORS.plane, COLORS.snow);
}

/** Flat on the ground. */
function addWreck(frame: ShapeFrame, { length, width, middle }: VehiclePlan) {
  frame.box(
    [-length / 2, length / 2],
    [-width / 2, width / 2],
    [middle - 0.6, middle + 0.4],
    COLORS.plane,
    COLORS.metal,
    0.1,
  );
}

const vehicles: Record<VehicleKind, (frame: ShapeFrame, plan: VehiclePlan) => void> = {
  [VehicleKind.Car]: addCar,
  [VehicleKind.Truck]: addTruck,
  [VehicleKind.Wagon]: addWagon,
  [VehicleKind.Speeder]: addSpeeder,
  [VehicleKind.Plane]: addPlane,
  [VehicleKind.Wreck]: addWreck,
};

export function addVehicle(frame: ShapeFrame, kind: VehicleKind | undefined, plan: VehiclePlan) {
  const byLength = plan.length >= SIZES.wagon.from ? VehicleKind.Wagon : VehicleKind.Car;
  vehicles[kind ?? byLength](frame, plan);
}
