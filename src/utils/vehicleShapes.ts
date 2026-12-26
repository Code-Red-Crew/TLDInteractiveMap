import {
  SHAPE_COLORS as COLORS,
  SHAPE_SIZES as SIZES,
  SHAPE_WHEELS as WHEELS,
} from '../constants/terrainShapes';
import { VehicleKind } from '../enums/VehicleKind';
import { around } from './buildingParts';
import type { ShapeFrame } from './shapeFrame';
import {
  addFlatWagon,
  addLocomotive,
  addLogWagon,
  addOreWagon,
  addSpeeder,
  addSteamLocomotive,
  addWagon,
} from './trainShapes';
import { addWheels, type VehiclePlan } from './vehicleParts';

function addCar(frame: ShapeFrame, plan: VehiclePlan) {
  const { wheel, body, cabin } = SIZES.car;
  const { length, width, ground } = plan;
  const [u, v] = [length / 2, width / 2];
  const floor = ground + wheel;
  const top = floor + body;
  addWheels(frame, plan, { at: [-0.62, 0.62], radius: wheel });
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

/** A pickup that runs on rails, with a rack over its bed. */
function addTruck(frame: ShapeFrame, plan: VehiclePlan) {
  const { wheel, bed, cab, rack } = SIZES.truck;
  const { length, ground } = plan;
  const width = Math.max(plan.width, 2);
  const [u, v] = [length / 2, width / 2];
  const floor = ground + wheel * 1.3;
  const side = floor + bed;
  addWheels(frame, { ...plan, width }, { at: [-0.62, 0.62], radius: wheel });
  // The bed is open: a floor and three low walls.
  frame.box([-u, 0], [-v, v], [floor, floor + 0.25], COLORS.truck, COLORS.snow);
  frame.box([-u, 0], [-v, -v + 0.1], [floor, side], COLORS.truck);
  frame.box([-u, 0], [v - 0.1, v], [floor, side], COLORS.truck);
  frame.box([-u, -u + 0.1], [-v, v], [floor, side], COLORS.truck);
  frame.box([0, u], [-v, v], [floor, side], COLORS.truck);
  frame.box(
    [u * 0.55, u * 0.98],
    [-v + 0.08, v - 0.08],
    [side, side + 0.16],
    COLORS.snowEdge,
    COLORS.snow,
    0.06,
  );
  frame.box(
    [0, u * 0.55],
    [-v + 0.05, v - 0.05],
    [side, floor + cab],
    COLORS.glass,
    COLORS.snow,
    0.16,
  );
  frame.box(
    [0.1, u * 0.48],
    [-v + 0.12, v - 0.12],
    [floor + cab, floor + cab + 0.14],
    COLORS.snowEdge,
    COLORS.snow,
    0.06,
  );
  const height = floor + rack;
  for (const edge of [-v + 0.05, v - 0.05]) {
    frame.beam(
      frame.at(-u + 0.05, edge, side),
      frame.at(-u + 0.05, edge, height),
      0.07,
      COLORS.wheel,
    );
    frame.beam(frame.at(0, edge, side), frame.at(0, edge, height), 0.07, COLORS.wheel);
    frame.beam(
      frame.at(-u + 0.05, edge, height),
      frame.at(u * 0.5, edge, height),
      0.07,
      COLORS.wheel,
    );
  }
  frame.beam(frame.at(-u + 0.05, -v, height), frame.at(-u + 0.05, v, height), 0.07, COLORS.wheel);
  frame.box([u, u + 0.12], [-v + 0.1, v - 0.1], [floor, floor + 0.3], COLORS.wheel);
}

/** A small one that crashed: its tail and one wing broke off. */
function addPlane(frame: ShapeFrame, plan: VehiclePlan) {
  const { height, span } = SIZES.plane;
  const { length, ground } = plan;
  // On a mountain: it hangs over the slope instead of reaching down to it.
  const floor = ground + 0.15;
  const top = floor + height;
  const u = length / 2;
  const v = 0.72;
  const color = COLORS.plane;
  frame.box([-u * 0.45, u * 0.62], [-v, v], [floor, top], color, COLORS.snow, 0.12);
  // Thinner to the back, where it is torn open, and to the engine.
  frame.box(
    [-u * 1.1, -u * 0.4],
    [-v * 0.72, v * 0.72],
    [floor + 0.3, top - 0.3],
    color,
    COLORS.snow,
    0.1,
  );
  frame.box(
    [-u * 1.12, -u * 1.05],
    [-v * 0.55, v * 0.55],
    [floor + 0.45, top - 0.5],
    COLORS.hollow,
  );
  frame.box(
    [u * 0.6, u * 1.05],
    [-v * 0.85, v * 0.85],
    [floor + 0.12, top - 0.45],
    COLORS.metal,
    COLORS.snow,
    0.12,
  );
  frame.box(
    [-u * 0.1, u * 0.56],
    [-v - 0.03, v + 0.03],
    [top - 0.8, top - 0.22],
    COLORS.glass,
    COLORS.glass,
    0.08,
  );
  frame.box([u * 0.5, u * 0.64], [-v + 0.12, v - 0.12], [top - 0.72, top - 0.18], COLORS.glass);
  // The wing on one side, and the stub of the other.
  frame.box(
    [-u * 0.2, u * 0.42],
    [-v - 0.4, span * 0.52],
    [top - 0.02, top + 0.16],
    color,
    COLORS.snow,
  );
  frame.beam(
    frame.at(u * 0.1, v, floor + 0.3),
    frame.at(u * 0.1, span * 0.27, top),
    0.09,
    COLORS.metal,
  );
  const nose = u * 1.05 + 0.12;
  const hub = floor + 0.62;
  frame.beam(frame.at(nose, -0.25, hub - 1), frame.at(nose, 0.25, hub + 1), 0.12, COLORS.wheel);
  frame.beam(frame.at(nose, 0.95, hub - 0.3), frame.at(nose, -0.95, hub + 0.3), 0.12, COLORS.wheel);
}

/** A cab with a box for goods behind it. */
function addLorry(frame: ShapeFrame, plan: VehiclePlan) {
  const { ground } = plan;
  const length = Math.min(plan.length, 9);
  const width = Math.min(Math.max(plan.width, 2.2), 2.8);
  const [u, v] = [length / 2, width / 2];
  const floor = ground + 0.8;
  const top = floor + SIZES.lorry.box;
  addWheels(frame, { ground, length, width }, { at: [-0.72, -0.45, 0.68], radius: 0.5 });
  frame.box([-u, u], [-v + 0.1, v - 0.1], [floor - 0.25, floor], COLORS.wheel);
  frame.box([-u, u - 2.3], [-v, v], [floor, top], COLORS.siding, COLORS.snow, 0.03);
  frame.box(
    [u - 2.1, u],
    [-v + 0.05, v - 0.05],
    [floor - 0.2, floor + 1.7],
    COLORS.woodRed,
    COLORS.snow,
    0.08,
  );
  frame.box([u - 1.4, u + 0.02], [-v + 0.15, v - 0.15], [floor + 0.75, floor + 1.45], COLORS.glass);
}

/** Of a mine: a tipper that is as high as a house, on wheels as high as a person. */
function addDumpTruck(frame: ShapeFrame, plan: VehiclePlan) {
  const { length, ground } = plan;
  const [u, v] = [length / 2, Math.min(plan.width, 5) / 2];
  const { radius } = WHEELS.dumpTruck;
  const floor = ground + radius * 1.5;
  for (const side of [-1, 1]) {
    for (const part of [-0.5, 0.55]) {
      frame.wheel([u * part, side * (v - 0.4)], ground + radius, WHEELS.dumpTruck);
    }
  }
  frame.box([-u * 0.9, u * 0.95], [-v * 0.5, v * 0.5], [floor - 0.5, floor], COLORS.wheel);
  // The bed is wider at its top, and its front reaches over the cab.
  frame.box(
    [-u, u * 0.3],
    [-v * 0.92, v * 0.92],
    [floor, floor + 1.8],
    COLORS.speeder,
    COLORS.snow,
    -0.15,
  );
  frame.box(
    [u * 0.2, u * 0.8],
    [-v * 0.92, v * 0.92],
    [floor + 1.75, floor + 2],
    COLORS.speeder,
    COLORS.snow,
  );
  frame.box(
    [u * 0.45, u],
    [-v * 0.75, v * 0.75],
    [floor - 0.4, floor + 0.7],
    COLORS.speeder,
    COLORS.snow,
  );
  frame.box(
    [u * 0.42, u * 0.75],
    [0, v * 0.85],
    [floor + 0.7, floor + 1.75],
    COLORS.glass,
    COLORS.snow,
  );
}

function addTractor(frame: ShapeFrame, plan: VehiclePlan) {
  const { length, ground } = plan;
  const [u, v] = [length / 2, Math.min(plan.width / 2, 1.4)];
  const base = ground + 0.7;
  for (const side of [-1, 1]) {
    frame.wheel([-u * 0.5, side * (v - 0.25)], ground + 0.82, WHEELS.tractorBack);
    frame.wheel([u * 0.7, side * (v - 0.5)], ground + 0.52, WHEELS.tractorFront);
  }
  frame.box(
    [-u * 0.2, u],
    [-0.36, 0.36],
    [base - 0.2, base + 0.95],
    COLORS.tractor,
    COLORS.snow,
    0.04,
  );
  frame.box([-u * 0.85, -u * 0.05], [-0.78, 0.78], [base, base + 0.7], COLORS.tractor);
  frame.box([-u * 0.8, -u * 0.1], [-0.74, 0.74], [base + 0.7, base + 1.75], COLORS.glass);
  frame.box([-u * 0.9, 0], [-0.85, 0.85], [base + 1.75, base + 1.92], COLORS.tractor, COLORS.snow);
  frame.box([u * 0.45, u * 0.45 + 0.12], [0.4, 0.52], [base + 0.5, base + 1.9], COLORS.pipe);
}

/** In one piece, on its wheels or skis. */
function addBushPlane(frame: ShapeFrame, plan: VehiclePlan) {
  const { ground } = plan;
  const long = Math.max(plan.length, plan.width) >= 6 ? 9.5 : 7;
  const isAlong = plan.length >= plan.width;
  // The wings are longer than the body, so its outline lies across it.
  const plane = isAlong ? frame.quarterTurned() : frame;
  const [floor, u] = [ground + 0.9, long / 2];
  const color = COLORS.plane;
  plane.box([-u * 0.15, u * 0.55], [-0.72, 0.72], [floor, floor + 1.5], color, COLORS.snow, 0.1);
  plane.box([-u, -u * 0.12], [-0.4, 0.4], [floor + 0.45, floor + 1.15], color, COLORS.snow, 0.15);
  plane.box(
    [u * 0.52, u * 0.88],
    [-0.58, 0.58],
    [floor + 0.12, floor + 1],
    COLORS.metal,
    COLORS.snow,
    0.1,
  );
  plane.box(
    [u * 0.12, u * 0.52],
    [-0.74, 0.74],
    [floor + 0.85, floor + 1.35],
    COLORS.glass,
    COLORS.glass,
    0.05,
  );
  plane.box([-u * 0.02, u * 0.36], [-7.3, 7.3], [floor + 1.5, floor + 1.66], color, COLORS.snow);
  plane.box([-u, -u * 0.8], [-2.3, 2.3], [floor + 0.95, floor + 1.07], color, COLORS.snow);
  plane.box([-u, -u * 0.8], [-0.06, 0.06], [floor + 1, floor + 2.3], color);
  plane.beam(
    plane.at(u * 0.9, -0.9, floor + 0.3),
    plane.at(u * 0.9, 0.9, floor + 0.85),
    0.12,
    COLORS.wheel,
  );
  for (const side of [-1, 1]) {
    plane.beam(
      plane.at(u * 0.3, side * 0.7, floor + 0.2),
      plane.at(u * 0.17, side * 3.6, floor + 1.5),
      0.09,
      COLORS.metal,
    );
    plane.beam(
      plane.at(u * 0.3, side * 0.5, floor),
      plane.at(u * 0.36, side * 1.1, ground + 0.3),
      0.12,
      COLORS.metal,
    );
    plane.wheel([u * 0.37, side * 1.1], ground + 0.3, WHEELS.plane);
  }
}

function addHelicopter(frame: ShapeFrame, { ground }: VehiclePlan) {
  const floor = ground + 0.7;
  const color = COLORS.helicopter;
  frame.box([-1.6, 2], [-0.9, 0.9], [floor, floor + 1.7], color, COLORS.snow, 0.2);
  frame.box(
    [1.1, 2.6],
    [-0.75, 0.75],
    [floor + 0.1, floor + 1.35],
    COLORS.glass,
    COLORS.glass,
    0.3,
  );
  frame.box([-0.6, 0.9], [-0.93, 0.93], [floor + 0.75, floor + 1.35], COLORS.glass);
  frame.box([-1.8, 0.4], [-0.5, 0.5], [floor + 1.7, floor + 2.25], color, COLORS.snow, 0.15);
  frame.beam(frame.at(-1.5, 0, floor + 1.2), frame.at(-8, 0, floor + 1.5), 0.4, color);
  frame.box([-8.3, -7.3], [-0.06, 0.06], [floor + 1.3, floor + 2.9], color);
  frame.box([-6.4, -5.8], [-1.3, 1.3], [floor + 1.4, floor + 1.5], color);
  for (const [u, v] of [
    [5.6, 2.2],
    [-2.2, 5.6],
    [-5.6, -2.2],
    [2.2, -5.6],
  ] as const) {
    frame.beam(
      frame.at(-0.6, 0, floor + 2.5),
      frame.at(u - 0.6, v, floor + 2.35),
      0.13,
      COLORS.wheel,
    );
  }
  for (const side of [-1.2, 1.2]) {
    frame.beam(
      frame.at(-1.9, side, ground + 0.12),
      frame.at(2.3, side, ground + 0.12),
      0.12,
      COLORS.wheel,
    );
    for (const u of [-1, 1.2])
      frame.beam(
        frame.at(u, side, ground + 0.12),
        frame.at(u, side * 0.6, floor + 0.1),
        0.09,
        COLORS.wheel,
      );
  }
}

/** A tube with windows. The front of one has its nose at one end. */
function addTube(frame: ShapeFrame, plan: VehiclePlan, hasNose: boolean) {
  const isAlong = plan.length >= plan.width;
  const tube = isAlong ? frame : frame.quarterTurned();
  const length = isAlong ? plan.length : plan.width;
  const { ground } = plan;
  const radius = 1.75;
  const parts = 10;
  const u = length / 2;
  const at = (part: number, along: number, size = radius) => {
    const angle = (part / parts) * 2 * Math.PI;
    return tube.at(
      along,
      Math.cos(angle) * size,
      ground + SIZES.airliner.height * 0.4 + Math.sin(angle) * size,
    );
  };
  const cuts = hasNose
    ? ([
        [-u, radius],
        [u * 0.7, radius],
        [u * 0.88, radius * 0.75],
        [u, radius * 0.25],
      ] as const)
    : ([
        [-u, radius],
        [u, radius],
      ] as const);
  cuts.slice(1).forEach(([to, sizeTo], index) => {
    const [from, sizeFrom] = cuts[index] ?? [to, sizeTo];
    for (let part = 0; part < parts; part++) {
      const color = part > 0 && part < 4 ? COLORS.snow : COLORS.airliner;
      tube.mesh.quad(
        at(part, from, sizeFrom),
        at(part, to, sizeTo),
        at(part + 1, to, sizeTo),
        at(part + 1, from, sizeFrom),
        color,
      );
    }
  });
  // Torn open.
  tube.box(
    [-u - 0.02, -u + 0.05],
    [-radius * 0.8, radius * 0.8],
    [ground, ground + 2.6],
    COLORS.hollow,
  );
  for (const side of [-1, 1]) {
    for (let along = -u + 1; along < u * (hasNose ? 0.65 : 0.95); along += 1.1) {
      const out = side * (radius + 0.02);
      tube.box(
        [along, along + 0.4],
        [out - 0.04, out + 0.04],
        [ground + 1.45, ground + 1.95],
        COLORS.glass,
      );
    }
  }
}

/** Flat on the ground. */
function addWreck(frame: ShapeFrame, { length, width, ground }: VehiclePlan) {
  frame.box(
    [-length / 2, length / 2],
    [-width / 2, width / 2],
    [ground - 0.6, ground + 0.4],
    COLORS.plane,
    COLORS.metal,
    0.1,
  );
}

function addContainer(frame: ShapeFrame, { length, width, ground }: VehiclePlan) {
  const size = [length, Math.min(width, 2.8)] as const;
  const top = ground + SIZES.container.height;
  frame.box(around(size[0]), around(size[1]), [ground - 0.1, top], COLORS.woodRed, COLORS.snow);
  const ribs = Math.round(length / 0.8);
  for (const side of ['front', 'back'] as const) {
    for (let rib = 0; rib <= ribs; rib++) {
      const at = (rib / ribs - 0.5) * (length - 0.2);
      frame.onWall(
        side,
        size,
        [at - 0.12, at + 0.12],
        [ground + 0.1, top - 0.1],
        0.07,
        COLORS.rust,
      );
    }
  }
  frame.onWall('right', size, [-0.04, 0.04], [ground + 0.1, top - 0.1], 0.06, COLORS.rustDark);
}

function addBoat(frame: ShapeFrame, { length, width, ground }: VehiclePlan) {
  const [u, v] = [length / 2, Math.min(width / 2, 0.85)];
  const top = ground + SIZES.boat.height;
  const outline = (size: number) =>
    [
      [-u * size, -v * 0.75 * size],
      [u * 0.4 * size, -v * size],
      [u * size, 0],
      [u * 0.4 * size, v * size],
      [-u * size, v * 0.75 * size],
    ] as const;
  frame.prism(outline(1), [ground - 0.2, top - 0.2], COLORS.woodGreen, COLORS.woodDark);
  frame.prism(outline(0.8), [top - 0.2, top], COLORS.woodGreen, COLORS.snow);
  frame.box([-u * 0.8, u * 0.8], [-0.06, 0.06], [top, top + 0.1], COLORS.woodDark);
}

/** Something of metal that is not known. */
function addJunk(frame: ShapeFrame, { length, width, ground }: VehiclePlan) {
  const top = ground + SIZES.junk.height;
  frame.box(
    around(length),
    around(width * 0.8),
    [ground - 0.4, top],
    COLORS.rust,
    COLORS.rustDark,
    0.15,
  );
  frame.box(
    [-length * 0.3, length * 0.2],
    around(width * 0.4),
    [top, top + 0.3],
    COLORS.rustDark,
    COLORS.snow,
    0.1,
  );
}

const vehicles: Record<VehicleKind, (frame: ShapeFrame, plan: VehiclePlan) => void> = {
  [VehicleKind.Car]: addCar,
  [VehicleKind.Truck]: addTruck,
  [VehicleKind.Lorry]: addLorry,
  [VehicleKind.DumpTruck]: addDumpTruck,
  [VehicleKind.Tractor]: addTractor,
  [VehicleKind.BushPlane]: addBushPlane,
  [VehicleKind.Helicopter]: addHelicopter,
  [VehicleKind.Airliner]: (frame, plan) => addTube(frame, plan, true),
  [VehicleKind.AirlinerPart]: (frame, plan) => addTube(frame, plan, false),
  [VehicleKind.Wagon]: addWagon,
  [VehicleKind.LogWagon]: addLogWagon,
  [VehicleKind.FlatWagon]: addFlatWagon,
  [VehicleKind.OreWagon]: addOreWagon,
  [VehicleKind.Locomotive]: addLocomotive,
  [VehicleKind.SteamLocomotive]: addSteamLocomotive,
  [VehicleKind.Container]: addContainer,
  [VehicleKind.Boat]: addBoat,
  [VehicleKind.Speeder]: addSpeeder,
  [VehicleKind.Plane]: addPlane,
  [VehicleKind.Wreck]: addWreck,
};

export function addVehicle(frame: ShapeFrame, kind: VehicleKind | undefined, plan: VehiclePlan) {
  if (kind === undefined) addJunk(frame, plan);
  else vehicles[kind](frame, plan);
}
