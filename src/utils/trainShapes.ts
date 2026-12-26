import {
  RAIL_GAUGE,
  SHAPE_COLORS as COLORS,
  SHAPE_SIZES as SIZES,
  SHAPE_WHEELS as WHEELS,
} from '../constants/terrainShapes';
import { around } from './buildingParts';
import type { ShapeFrame, Side, Span } from './shapeFrame';
import type { VehiclePlan } from './vehicleParts';

/** Two that lie side by side have one outline. */
const wagonWidth = ({ width }: VehiclePlan) => Math.min(width, 3.4);

/** What every railway wagon stands on: a frame with couplers, on two sets of wheels. Returns the height of its floor. */
function addUndercarriage(frame: ShapeFrame, { length, ground }: VehiclePlan, width: number) {
  const [u, v] = [length / 2, width / 2];
  const floor = ground + SIZES.wagon.lift;
  const { radius } = WHEELS.railway;
  for (const end of [-0.66, 0.66]) {
    for (const side of [-1, 1]) {
      const rail = (side * RAIL_GAUGE) / 2;
      for (const axle of [-0.9, 0.9]) {
        frame.wheel([end * u + axle, rail], ground + radius, WHEELS.railway);
      }
      // The beam that holds the wheels of one side.
      frame.box(
        [end * u - 1.35, end * u + 1.35],
        [rail + side * 0.12, rail + side * 0.24].sort((a, b) => a - b) as [number, number],
        [ground + radius - 0.08, ground + radius + 0.18],
        COLORS.rustDark,
      );
    }
  }
  frame.box([-u, u], [-v + 0.1, v - 0.1], [floor - 0.22, floor], COLORS.rustDark);
  for (const end of [-1, 1]) {
    frame.beam(
      frame.at(end * u, 0, floor - 0.12),
      frame.at(end * (u + 0.5), 0, floor - 0.12),
      0.22,
      COLORS.wheel,
    );
  }
  return floor;
}

/** Closed, for goods: ribs and slanting beams on its walls, a low roof, and one door that stands open. */
export function addWagon(frame: ShapeFrame, plan: VehiclePlan) {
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
export function addLogWagon(frame: ShapeFrame, plan: VehiclePlan) {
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

export function addFlatWagon(frame: ShapeFrame, plan: VehiclePlan) {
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

/** A rail car for people, with a raised cabin in the middle of its roof. */
export function addSpeeder(frame: ShapeFrame, plan: VehiclePlan) {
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

/** Of a steam train: a boiler with a chimney before a cab. */
export function addSteamLocomotive(frame: ShapeFrame, plan: VehiclePlan) {
  const width = wagonWidth(plan);
  const floor = addUndercarriage(frame, plan, width);
  // Its large wheels, between the small ones.
  for (const part of [-0.22, 0.02, 0.26]) {
    for (const side of [-1, 1]) {
      frame.wheel(
        [(part * plan.length) / 2, (side * RAIL_GAUGE) / 2],
        plan.ground + WHEELS.steam.radius,
        WHEELS.steam,
      );
    }
  }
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

/** Of a goods train: a long engine room with a walk around it, and a cab near one end. */
export function addLocomotive(frame: ShapeFrame, plan: VehiclePlan) {
  const width = wagonWidth(plan);
  const floor = addUndercarriage(frame, plan, width);
  const [u, v] = [plan.length / 2, width / 2];
  const { hood, cab } = SIZES.locomotive;
  frame.box([-u, u], [-v, v], [floor - 0.1, floor + 0.1], COLORS.wheel, COLORS.snow);
  frame.box(
    [-u * 0.92, u * 0.42],
    [-0.85, 0.85],
    [floor, floor + hood],
    COLORS.rust,
    COLORS.snow,
    0.06,
  );
  frame.box(
    [u * 0.72, u * 0.95],
    [-0.85, 0.85],
    [floor, floor + hood * 0.6],
    COLORS.rust,
    COLORS.snow,
    0.06,
  );
  frame.box(
    [u * 0.4, u * 0.74],
    [-v + 0.05, v - 0.05],
    [floor, floor + cab],
    COLORS.rust,
    COLORS.snow,
  );
  const size = [u * 0.34, 2 * v - 0.1] as const;
  const room = frame.moved(u * 0.57, 0);
  for (const side of ['front', 'back', 'left', 'right'] as const) {
    const long = (side === 'front' || side === 'back' ? size[0] : size[1]) / 2 - 0.25;
    room.onWall(
      side,
      size,
      [-long, long],
      [floor + cab - 1.1, floor + cab - 0.3],
      0.04,
      COLORS.glass,
    );
  }
  room.box(
    around(size[0] + 0.4),
    around(size[1] + 0.3),
    [floor + cab, floor + cab + 0.15],
    COLORS.snowEdge,
    COLORS.snow,
  );
  // Grilles of the engine, its exhaust, and rails along the walk.
  for (const part of [-0.75, -0.5, -0.25, 0]) {
    frame.box(
      [u * part, u * part + 1.2],
      [-0.89, 0.89],
      [floor + 0.7, floor + hood - 0.4],
      COLORS.rustDark,
    );
  }
  frame.box(
    [-u * 0.3, -u * 0.3 + 0.7],
    [-0.3, 0.3],
    [floor + hood, floor + hood + 0.35],
    COLORS.wheel,
  );
  for (const side of [-v + 0.08, v - 0.08]) {
    frame.beam(
      frame.at(-u, side, floor + 1),
      frame.at(u * 0.4, side, floor + 1),
      0.06,
      COLORS.metal,
    );
    for (const part of [-1, -0.65, -0.3, 0.05, 0.39]) {
      frame.beam(
        frame.at(u * part, side, floor),
        frame.at(u * part, side, floor + 1),
        0.06,
        COLORS.metal,
      );
    }
  }
}

/** Open at the top, and narrower at its bottom, where the ore falls out. */
export function addOreWagon(frame: ShapeFrame, plan: VehiclePlan) {
  const width = wagonWidth(plan);
  const floor = addUndercarriage(frame, plan, width);
  const [u, v] = [plan.length / 2 - 0.3, width / 2];
  const top = floor + SIZES.oreWagon.wall;
  frame.box([-u + 1, u - 1], [-v + 0.4, v - 0.4], [floor, floor + 0.7], COLORS.rustDark);
  frame.box([-u, u], [-v + 0.2, v - 0.2], [floor + 0.5, top], COLORS.rust, COLORS.snow);
  // Its edge, higher than what lies in it.
  for (const side of [-1, 1]) {
    const edge: Span = side < 0 ? [-v + 0.1, -v + 0.25] : [v - 0.25, v - 0.1];
    frame.box([-u, u], edge, [top - 0.2, top + 0.25], COLORS.rustDark);
    const end: Span = side < 0 ? [-u - 0.05, -u + 0.1] : [u - 0.1, u + 0.05];
    frame.box(end, [-v + 0.1, v - 0.1], [top - 0.2, top + 0.25], COLORS.rustDark);
  }
  const ribs = 8;
  for (let rib = 0; rib <= ribs; rib++) {
    const at = (rib / ribs - 0.5) * (2 * u - 0.2);
    for (const side of ['front', 'back'] as const) {
      frame.onWall(
        side,
        [2 * u, width - 0.4],
        [at - 0.06, at + 0.06],
        [floor + 0.5, top],
        0.1,
        COLORS.rustDark,
      );
    }
  }
}
