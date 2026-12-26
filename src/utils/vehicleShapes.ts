import { SHAPE_COLORS as COLORS, SHAPE_SIZES as SIZES } from '../constants/terrainShapes';
import { VehicleKind } from '../enums/VehicleKind';
import { around } from './buildingParts';
import type { ShapeFrame, Side, Span } from './shapeFrame';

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

/** A pickup that runs on rails, with a rack over its bed. */
function addTruck(frame: ShapeFrame, plan: VehiclePlan) {
  const { wheel, bed, cab, rack } = SIZES.truck;
  const { length, high } = plan;
  const width = Math.max(plan.width, 2);
  const [u, v] = [length / 2, width / 2];
  const floor = high + wheel * 0.7;
  const side = floor + bed;
  addWheels(frame, { ...plan, width }, { at: [-0.62, 0.62], size: wheel, top: floor + 0.25 });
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

/** What every railway wagon stands on: a frame with buffers, on two sets of wheels. Returns the height of its floor. */
function addUndercarriage(frame: ShapeFrame, { length, low, high }: VehiclePlan, width: number) {
  const { lift } = SIZES.wagon;
  const [u, v] = [length / 2, width / 2];
  const floor = high + lift;
  for (const end of [-0.66, 0.66]) {
    for (const axle of [-0.75, 0.75]) {
      for (const side of [-1, 1]) {
        const [x, z] = [end * u + axle, side * (v - 0.55)];
        frame.box(
          [x - 0.42, x + 0.42],
          [z - 0.1, z + 0.1],
          [low - 0.05, floor - 0.25],
          COLORS.wheel,
          COLORS.wheel,
          0.05,
        );
      }
    }
  }
  frame.box([-u, u], [-v + 0.1, v - 0.1], [floor - 0.35, floor], COLORS.rustDark);
  for (const end of [-1, 1]) {
    frame.beam(
      frame.at(end * u, 0, floor - 0.2),
      frame.at(end * (u + 0.5), 0, floor - 0.2),
      0.25,
      COLORS.wheel,
    );
  }
  return floor;
}

/** Two that lie side by side have one outline. */
const wagonWidth = ({ width }: VehiclePlan) => Math.min(width, 4);

/** Closed, for goods: ribs and slanting beams on its walls, a low roof, and one door that stands open. */
function addWagon(frame: ShapeFrame, plan: VehiclePlan) {
  const width = wagonWidth(plan);
  const { length } = plan;
  const size = [length, width] as const;
  const [u, v] = [length / 2, width / 2];
  const floor = addUndercarriage(frame, plan, width);
  const top = floor + SIZES.wagon.wall;
  frame.box([-u, u], [-v, v], [floor, top], COLORS.rust);
  const sides: readonly Side[] = ['front', 'back'];
  const panels = 6;
  const door = 1.25;
  for (const side of sides) {
    const out = side === 'front' ? v + 0.06 : -v - 0.06;
    for (let rib = 0; rib <= panels; rib++) {
      const at = (rib / panels - 0.5) * (length - 0.1);
      frame.onWall(side, size, [at - 0.06, at + 0.06], [floor, top], 0.09, COLORS.rustDark);
      // One slanting beam in the panels beside the doors.
      if (rib !== 1 && rib !== 4) continue;
      const next = at + length / panels;
      const [low, high] = rib === 1 ? [at, next] : [next, at];
      frame.beam(
        frame.at(low, out, floor + 0.1),
        frame.at(high, out, top - 0.1),
        0.1,
        COLORS.rustDark,
      );
    }
    for (const y of [floor + 0.05, top - 0.12]) {
      frame.onWall(side, size, [-u, u], [y, y + 0.12], 0.1, COLORS.rustDark);
    }
    frame.onWall(side, size, [-door, door], [floor + 0.1, top - 0.2], 0.05, COLORS.hollow);
    // The door slid half aside.
    frame.onWall(side, size, [-0.1, 2 * door], [floor + 0.1, top - 0.2], 0.13, COLORS.rustDark);
    for (const bar of [0.35, 0.65]) {
      const y = floor + bar * (top - floor);
      frame.onWall(side, size, [-0.1, 2 * door], [y, y + 0.08], 0.17, COLORS.rust);
    }
  }
  frame.roof(
    size,
    [top, top + 0.55],
    { overhang: 0.12, thickness: 0.16 },
    { top: COLORS.snow, edge: COLORS.snowEdge, wall: COLORS.rust },
  );
}

/** Flat, with stakes that hold a load of logs. */
function addLogWagon(frame: ShapeFrame, plan: VehiclePlan) {
  const width = Math.min(wagonWidth(plan), 3.2);
  const [u, v] = [plan.length / 2, width / 2];
  const floor = addUndercarriage(frame, plan, width);
  const thick = 0.62;
  const across = Math.floor((width - 0.3) / thick);
  for (let row = 0; row < 3; row++) {
    const count = across - row;
    for (let log = 0; log < count; log++) {
      const at = (log - (count - 1) / 2) * thick;
      const y = floor + thick / 2 + row * thick * 0.86;
      const color = (log + row) % 2 ? COLORS.logPale : COLORS.log;
      const reach = u - 0.35 - ((log * 7 + row * 3) % 4) * 0.12;
      frame.beam(frame.at(-reach, at, y), frame.at(reach, at, y), thick * 0.94, color);
      for (const end of [-1, 1]) {
        frame.beam(
          frame.at(end * reach, at, y),
          frame.at(end * (reach + 0.03), at, y),
          thick * 0.8,
          COLORS.logEnd,
        );
      }
    }
    if (row === 2)
      frame.box(
        [-u + 0.8, u - 0.8],
        around(count * thick * 0.9),
        [floor + 0.05 + (row + 1) * thick * 0.88, floor + 0.2 + (row + 1) * thick * 0.88],
        COLORS.snowEdge,
        COLORS.snow,
        0.12,
      );
  }
  for (const part of [-0.85, -0.3, 0.3, 0.85]) {
    for (const side of [-v, v]) {
      frame.beam(
        frame.at(part * u, side, floor - 0.2),
        frame.at(part * u, side, floor + 1.7),
        0.12,
        COLORS.rustDark,
      );
    }
  }
}

/** A rail car for people, with a raised cabin in the middle of its roof. */
function addSpeeder(frame: ShapeFrame, plan: VehiclePlan) {
  const { wall, cupola } = SIZES.speeder;
  // Its outline has what lies around it too.
  const size = [plan.length * 0.92, Math.min(plan.width, 3.4)] as const;
  const [u, v] = [size[0] / 2, size[1] / 2];
  const floor = addUndercarriage(frame, { ...plan, length: size[0] }, size[1]);
  const top = floor + wall;
  const color = COLORS.speeder;
  frame.box([-u, u], [-v, v], [floor - 0.2, top], color);
  frame.box(
    [-u - 0.02, u + 0.02],
    [-v - 0.02, v + 0.02],
    [floor + 0.35, floor + 0.55],
    COLORS.rustDark,
  );
  const glass = (
    length: number,
    count: number,
    side: Side,
    on: readonly [number, number],
    heights: Span,
  ) => {
    for (let i = 0; i < count; i++) {
      const at = ((i + 0.5) / count - 0.5) * length;
      const half = length / count / 2 - 0.16;
      frame.onWall(side, on, [at - half, at + half], heights, 0.05, COLORS.glass);
    }
  };
  const row: Span = [floor + 1.15, floor + 2.05];
  for (const side of ['front', 'back'] as const) glass(size[0] - 0.6, 5, side, size, row);
  for (const side of ['left', 'right'] as const) glass(size[1] - 0.3, 2, side, size, row);
  frame.onWall(
    'front',
    size,
    [-u * 0.62, -u * 0.62 + 0.9],
    [floor, floor + 2.1],
    0.08,
    COLORS.hollow,
  );
  frame.box([-u, u], [-v, v], [top, top + 0.3], color, COLORS.snow, 0.35);

  const raised = [3.4, size[1] - 0.5] as const;
  const roof = top + 0.2 + cupola;
  frame.box(around(raised[0]), around(raised[1]), [top, roof], color);
  for (const side of ['front', 'back'] as const)
    glass(raised[0] - 0.2, 2, side, raised, [top + 0.45, roof - 0.2]);
  for (const side of ['left', 'right'] as const)
    glass(raised[1] - 0.2, 2, side, raised, [top + 0.45, roof - 0.2]);
  frame.box(
    around(raised[0] + 0.3),
    around(raised[1] + 0.3),
    [roof, roof + 0.2],
    COLORS.snowEdge,
    COLORS.snow,
    0.1,
  );
  // A ladder at one end.
  for (const side of [0.55, 1.05]) {
    frame.beam(
      frame.at(u + 0.08, side, floor),
      frame.at(u + 0.08, side, top + 0.9),
      0.06,
      COLORS.wheel,
    );
  }
  for (let rung = 0.4; rung < wall; rung += 0.45) {
    frame.beam(
      frame.at(u + 0.08, 0.55, floor + rung),
      frame.at(u + 0.08, 1.05, floor + rung),
      0.05,
      COLORS.wheel,
    );
  }
}

/** A small one that crashed: its tail and one wing broke off. */
function addPlane(frame: ShapeFrame, plan: VehiclePlan) {
  const { height, span } = SIZES.plane;
  const { length, middle } = plan;
  // On a mountain: it hangs over the slope instead of reaching down to it.
  const floor = middle + 0.15;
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
  const { length, high } = plan;
  const width = Math.min(Math.max(plan.width, 2.2), 2.8);
  const [u, v] = [length / 2, width / 2];
  const floor = high + 0.8;
  const top = floor + SIZES.lorry.box;
  addWheels(frame, { ...plan, width }, { at: [-0.72, -0.5, 0.68], size: 1, top: floor + 0.1 });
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

function addTractor(frame: ShapeFrame, plan: VehiclePlan) {
  const { length, high, low } = plan;
  const [u, v] = [length / 2, Math.min(plan.width / 2, 1.4)];
  const base = high + 0.7;
  for (const side of [-1, 1]) {
    const back = side * (v - 0.25);
    frame.box(
      [-u * 0.9, -u * 0.1],
      [back - 0.25, back + 0.25],
      [low - 0.05, high + 1.7],
      COLORS.wheel,
      COLORS.wheel,
      0.2,
    );
    const front = side * (v - 0.55);
    frame.box(
      [u * 0.45, u * 0.95],
      [front - 0.16, front + 0.16],
      [low - 0.05, high + 0.95],
      COLORS.wheel,
      COLORS.wheel,
      0.12,
    );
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
  const { middle } = plan;
  const long = Math.max(plan.length, plan.width) >= 6 ? 9.5 : 7;
  const isAlong = plan.length >= plan.width;
  // The wings are longer than the body, so its outline lies across it.
  const plane = isAlong ? frame.quarterTurned() : frame;
  const [floor, u] = [middle + 0.9, long / 2];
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
      plane.at(u * 0.36, side * 1.1, middle + 0.3),
      0.12,
      COLORS.metal,
    );
    plane.box(
      [u * 0.28, u * 0.46],
      [side * 1.1 - 0.12, side * 1.1 + 0.12],
      [middle - 0.05, middle + 0.55],
      COLORS.wheel,
      COLORS.wheel,
      0.08,
    );
  }
}

function addHelicopter(frame: ShapeFrame, { middle }: VehiclePlan) {
  const floor = middle + 0.7;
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
      frame.at(-1.9, side, middle + 0.12),
      frame.at(2.3, side, middle + 0.12),
      0.12,
      COLORS.wheel,
    );
    for (const u of [-1, 1.2])
      frame.beam(
        frame.at(u, side, middle + 0.12),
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
  const { middle } = plan;
  const radius = 1.75;
  const parts = 10;
  const u = length / 2;
  const at = (part: number, along: number, size = radius) => {
    const angle = (part / parts) * 2 * Math.PI;
    return tube.at(
      along,
      Math.cos(angle) * size,
      middle + SIZES.airliner.height * 0.4 + Math.sin(angle) * size,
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
    [middle, middle + 2.6],
    COLORS.hollow,
  );
  for (const side of [-1, 1]) {
    for (let along = -u + 1; along < u * (hasNose ? 0.65 : 0.95); along += 1.1) {
      const out = side * (radius + 0.02);
      tube.box(
        [along, along + 0.4],
        [out - 0.04, out + 0.04],
        [middle + 1.45, middle + 1.95],
        COLORS.glass,
      );
    }
  }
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

function addFlatWagon(frame: ShapeFrame, plan: VehiclePlan) {
  const width = wagonWidth(plan);
  const floor = addUndercarriage(frame, plan, width);
  frame.box(
    around(plan.length),
    around(width),
    [floor - 0.1, floor + 0.1],
    COLORS.rustDark,
    COLORS.deck,
  );
  const posts = 5;
  for (let post = 0; post <= posts; post++) {
    const u = (post / posts - 0.5) * (plan.length - 0.3);
    for (const v of [-width / 2, width / 2]) {
      frame.box([u - 0.06, u + 0.06], [v - 0.06, v + 0.06], [floor, floor + 0.7], COLORS.rust);
    }
  }
}

/** Of a steam train: a boiler with a chimney before a cab. */
function addLocomotive(frame: ShapeFrame, plan: VehiclePlan) {
  const width = wagonWidth(plan);
  const floor = addUndercarriage(frame, plan, width);
  const [u, v] = [plan.length / 2, width / 2];
  const thick = Math.min(width * 0.72, 2.1);
  const middle = floor + thick / 2 + 0.25;
  frame.box([-u, u], [-v, v], [floor - 0.1, floor + 0.12], COLORS.wheel, COLORS.snow);
  frame.beam(frame.at(-u * 0.35, 0, middle), frame.at(u * 0.92, 0, middle), thick, COLORS.wheel);
  for (const part of [-0.1, 0.25, 0.6, 0.9]) {
    frame.beam(
      frame.at(u * part, 0, middle),
      frame.at(u * part + 0.14, 0, middle),
      thick + 0.12,
      COLORS.metal,
    );
  }
  frame.box(
    [u * 0.68, u * 0.68 + 0.6],
    [-0.3, 0.3],
    [middle + thick / 2 - 0.1, middle + thick / 2 + 1.1],
    COLORS.wheel,
  );
  frame.box(
    [u * 0.15, u * 0.15 + 0.9],
    [-0.4, 0.4],
    [middle + thick / 2 - 0.1, middle + thick / 2 + 0.6],
    COLORS.wheel,
    COLORS.snow,
    0.1,
  );
  frame.box([-u * 0.85, -u * 0.32], [-v, v], [floor, floor + 2.6], COLORS.rustDark);
  frame.box(
    [-u * 0.75, -u * 0.42],
    [-v - 0.03, v + 0.03],
    [floor + 1.3, floor + 2.1],
    COLORS.glass,
  );
  frame.box(
    [-u * 0.95, -u * 0.26],
    [-v - 0.15, v + 0.15],
    [floor + 2.6, floor + 2.8],
    COLORS.snowEdge,
    COLORS.snow,
    0.06,
  );
}

function addContainer(frame: ShapeFrame, { length, width, low, high }: VehiclePlan) {
  const size = [length, Math.min(width, 2.8)] as const;
  const top = high + SIZES.container.height;
  frame.box(around(size[0]), around(size[1]), [low - 0.1, top], COLORS.woodRed, COLORS.snow);
  const ribs = Math.round(length / 0.8);
  for (const side of ['front', 'back'] as const) {
    for (let rib = 0; rib <= ribs; rib++) {
      const at = (rib / ribs - 0.5) * (length - 0.2);
      frame.onWall(side, size, [at - 0.12, at + 0.12], [high + 0.1, top - 0.1], 0.07, COLORS.rust);
    }
  }
  frame.onWall('right', size, [-0.04, 0.04], [high + 0.1, top - 0.1], 0.06, COLORS.rustDark);
}

function addBoat(frame: ShapeFrame, { length, width, middle }: VehiclePlan) {
  const [u, v] = [length / 2, Math.min(width / 2, 0.85)];
  const top = middle + SIZES.boat.height;
  const outline = (size: number) =>
    [
      [-u * size, -v * 0.75 * size],
      [u * 0.4 * size, -v * size],
      [u * size, 0],
      [u * 0.4 * size, v * size],
      [-u * size, v * 0.75 * size],
    ] as const;
  frame.prism(outline(1), [middle - 0.2, top - 0.2], COLORS.woodGreen, COLORS.woodDark);
  frame.prism(outline(0.8), [top - 0.2, top], COLORS.woodGreen, COLORS.snow);
  frame.box([-u * 0.8, u * 0.8], [-0.06, 0.06], [top, top + 0.1], COLORS.woodDark);
}

/** Something of metal that is not known. */
function addJunk(frame: ShapeFrame, { length, width, middle }: VehiclePlan) {
  const top = middle + SIZES.junk.height;
  frame.box(
    around(length),
    around(width * 0.8),
    [middle - 0.4, top],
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
  [VehicleKind.Tractor]: addTractor,
  [VehicleKind.BushPlane]: addBushPlane,
  [VehicleKind.Helicopter]: addHelicopter,
  [VehicleKind.Airliner]: (frame, plan) => addTube(frame, plan, true),
  [VehicleKind.AirlinerPart]: (frame, plan) => addTube(frame, plan, false),
  [VehicleKind.Wagon]: addWagon,
  [VehicleKind.LogWagon]: addLogWagon,
  [VehicleKind.FlatWagon]: addFlatWagon,
  [VehicleKind.Locomotive]: addLocomotive,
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
