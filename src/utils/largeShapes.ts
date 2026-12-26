import {
  SHAPE_COLORS as COLORS,
  SHAPE_SIDES,
  SHAPE_SIZES as SIZES,
} from '../constants/terrainShapes';
import {
  addDoor,
  addPipe,
  addRailing,
  addWindows,
  around,
  chanceOf,
  cornersOf,
  eachSide,
  snowRoof,
  type BuildingPlan,
} from './buildingParts';
import type { ShapeFrame, Side, Span } from './shapeFrame';

const lengthOf = (side: Side, { length, width }: BuildingPlan) =>
  side === 'front' || side === 'back' ? length : width;

const heightFor = (
  { length, width }: BuildingPlan,
  { wall, perWidth, most }: { wall: number; perWidth: number; most: number },
) => Math.min(wall + Math.min(length, width) * perWidth, most);

/** Of metal sheets with ribs, a row of windows high up, and large doors at the front and the back. */
export function addHall(frame: ShapeFrame, plan: BuildingPlan) {
  const { length, width, low, high, door } = plan;
  const size = [length, width] as const;
  const top = high + heightFor(plan, SIZES.hall);
  const color = chanceOf(plan, 3) > 0.4 ? COLORS.sheet : COLORS.woodRed;
  frame.box(around(length), around(width), [low - 0.2, top + 0.1], color);
  frame.box(around(length + 0.1), around(width + 0.1), [low - 0.2, high + 0.6], COLORS.stoneDark);
  for (const side of SHAPE_SIDES) {
    const long = lengthOf(side, plan);
    const ribs = Math.max(2, Math.round(long / 4));
    for (let rib = 0; rib <= ribs; rib++) {
      const at = (rib / ribs - 0.5) * (long - 0.2);
      frame.onWall(side, size, [at - 0.1, at + 0.1], [high, top], 0.1, COLORS.sheetDark);
      if (rib === ribs) continue;
      const next = ((rib + 1) / ribs - 0.5) * (long - 0.2);
      frame.onWall(side, size, [at + 0.5, next - 0.5], [top - 1.6, top - 0.7], 0.05, COLORS.glass);
    }
  }
  const gate = Math.min(4, length * 0.35);
  for (const side of ['front', 'back'] as const) {
    frame.onWall(side, size, around(gate + 0.4), [high, high + 3.7], 0.12, COLORS.frame);
    frame.onWall(side, size, around(gate), [high, high + 3.5], 0.16, COLORS.sheetDark);
  }
  if (Math.abs(door) > gate / 2 + 1) addDoor(frame, size, door, high, COLORS.doorMetal);
  frame.roof(
    size,
    [top, top + Math.min(length, width) * SIZES.hall.rise],
    SIZES.roof,
    snowRoof(color),
  );
}

/** Of concrete: a flat roof with an edge, rows of windows and boxes of machines on top. */
export function addConcrete(frame: ShapeFrame, plan: BuildingPlan) {
  const { length, width, low, high, door } = plan;
  const { storey } = SIZES.concrete;
  const size = [length, width] as const;
  const top = high + heightFor(plan, SIZES.concrete);
  frame.box(around(length), around(width), [low - 0.2, top], COLORS.stone, COLORS.snow);
  frame.box(
    around(length + 0.3),
    around(width + 0.3),
    [top - 0.4, top + 0.35],
    COLORS.stoneDark,
    COLORS.snow,
    0.12,
  );
  const middle = addDoor(frame, size, door, high + 0.05, COLORS.doorMetal);
  for (let floor = 0; floor * storey + 2.6 < top - high; floor++) {
    addWindows(frame, size, high + 0.3 + floor * storey, floor === 0 ? { door: middle } : {});
  }
  if (Math.min(length, width) < 6) return;
  frame.box(
    [-length * 0.3, -length * 0.3 + 2.4],
    [-1, 1],
    [top, top + 1.3],
    COLORS.sheet,
    COLORS.snow,
  );
  addPipe(frame, length * 0.28, -width * 0.2, [top, top + 1.8], 0.5);
}

/** Half a tube, with a wall and a gate at each end. */
export function addQuonset(frame: ShapeFrame, plan: BuildingPlan) {
  const isAlong = plan.length >= plan.width;
  const tube = isAlong ? frame : frame.quarterTurned();
  const [length, width] = isAlong ? [plan.length, plan.width] : [plan.width, plan.length];
  const { low, high } = plan;
  const [u, radius] = [length / 2, width / 2];
  const height = Math.min(radius, 11);
  const parts = 10;
  const at = (part: number, along: number) => {
    const angle = (part / parts) * Math.PI;
    return tube.at(along, -Math.cos(angle) * radius, high + Math.sin(angle) * height);
  };
  tube.box([-u, u], [-radius, radius], [low - 0.3, high + 0.05], COLORS.stoneDark);
  const ribs = Math.max(2, Math.round(length / 3));
  for (let part = 0; part < parts; part++) {
    // Snow stays where it is not steep.
    const color = part > 2 && part < parts - 3 ? COLORS.snow : COLORS.sheet;
    tube.mesh.quad(at(part, -u), at(part + 1, -u), at(part + 1, u), at(part, u), color);
    for (let rib = 0; rib <= ribs; rib++) {
      const along = (rib / ribs - 0.5) * length;
      tube.beam(at(part, along), at(part + 1, along), 0.16, COLORS.sheetDark);
    }
    for (const end of [-1, 1] as const) {
      const foot = tube.at(end * (u - 0.2), 0, high);
      const [a, b] = end < 0 ? [part + 1, part] : [part, part + 1];
      tube.mesh.triangle(at(a, end * (u - 0.2)), at(b, end * (u - 0.2)), foot, COLORS.sheet);
    }
  }
  const gate = Math.min(radius * 1.2, 12);
  const gateHeight = Math.min(height * 0.62, 6.5);
  for (const end of ['left', 'right'] as const) {
    tube.onWall(
      end,
      [length - 0.4, width],
      around(gate + 0.4),
      [high, high + gateHeight + 0.2],
      0.08,
      COLORS.frame,
    );
    tube.onWall(
      end,
      [length - 0.4, width],
      [-gate / 2, -0.05],
      [high, high + gateHeight],
      0.14,
      COLORS.sheetDark,
    );
    tube.onWall(
      end,
      [length - 0.4, width],
      [0.05, gate / 2],
      [high, high + gateHeight],
      0.14,
      COLORS.sheetDark,
    );
  }
}

/** Rings of eight sides on top of each other: a round tower that gets thinner. */
function addRound(
  frame: ShapeFrame,
  rings: readonly { radius: number; y: number; color: string }[],
) {
  const sides = 10;
  const at = (side: number, radius: number, y: number) => {
    const angle = (side / sides) * 2 * Math.PI;
    return frame.at(Math.cos(angle) * radius, Math.sin(angle) * radius, y);
  };
  rings.forEach((ring, index) => {
    const next = rings[index + 1];
    for (let side = 0; side < sides; side++) {
      if (next) {
        frame.mesh.quad(
          at(side, ring.radius, ring.y),
          at(side, next.radius, next.y),
          at(side + 1, next.radius, next.y),
          at(side + 1, ring.radius, ring.y),
          ring.color,
        );
      } else {
        frame.mesh.triangle(
          at(side, ring.radius, ring.y),
          frame.at(0, 0, ring.y),
          at(side + 1, ring.radius, ring.y),
          ring.color,
        );
      }
    }
  });
}

/** White with a red band, a walk around its lamp, and a pointed roof. */
export function addLighthouse(frame: ShapeFrame, plan: BuildingPlan) {
  const { low, high, length, width, door } = plan;
  const { height, lamp } = SIZES.lighthouse;
  const radius = Math.max(Math.min(length, width) / 2, 2.2);
  const top = high + height;
  const thin = radius * 0.62;
  addRound(frame, [
    { radius: radius + 0.2, y: low - 0.4, color: COLORS.stoneDark },
    { radius: radius + 0.2, y: high + 0.8, color: COLORS.siding },
    { radius: radius * 0.86, y: high + height * 0.4, color: COLORS.mast },
    { radius: radius * 0.74, y: high + height * 0.65, color: COLORS.siding },
    { radius: thin, y: top, color: COLORS.stoneDark },
    { radius: thin + 0.9, y: top + 0.1, color: COLORS.stoneDark },
    { radius: thin + 0.9, y: top + 0.35, color: COLORS.snow },
  ]);
  addRound(frame, [
    { radius: thin * 0.7, y: top + 0.35, color: COLORS.glass },
    { radius: thin * 0.7, y: top + 0.35 + lamp, color: COLORS.mast },
    { radius: thin * 0.9, y: top + 0.4 + lamp, color: COLORS.mast },
    { radius: 0.05, y: top + lamp + 1.8, color: COLORS.mast },
  ]);
  frame.box([-0.35, 0.35], [-0.35, 0.35], [top + 0.4, top + lamp], COLORS.lamp);
  eachSide([(thin + 0.8) * 1.5, (thin + 0.8) * 1.5], (from, to) =>
    addRailing(frame, from, to, top + 0.35, COLORS.metal),
  );
  addDoor(frame, [radius * 1.5, radius * 2 + 0.2], door, high + 0.1);
}

/** The same, broken off: its foot stands, and the rest lies beside it. */
export function addFallenLighthouse(frame: ShapeFrame, { length, width, low, high }: BuildingPlan) {
  const isAlong = length >= width;
  const lying = isAlong ? frame : frame.quarterTurned();
  const [long, wide] = isAlong ? [length, width] : [width, length];
  const radius = wide / 2.4;
  const parts = 8;
  const at = (part: number, along: number, size: number) => {
    const angle = (part / parts) * 2 * Math.PI;
    return lying.at(along, Math.cos(angle) * size, high + size * 0.8 + Math.sin(angle) * size);
  };
  const cuts = [-0.5, -0.2, 0.1, 0.35, 0.5].map((part) => part * long);
  cuts.slice(1).forEach((to, index) => {
    const from = cuts[index] ?? to;
    const color = index % 2 ? COLORS.mast : COLORS.siding;
    const [a, b] = [radius * (1 - index * 0.11), radius * (1 - (index + 1) * 0.11)];
    for (let part = 0; part < parts; part++) {
      lying.mesh.quad(
        at(part, from, a),
        at(part, to, b),
        at(part + 1, to, b),
        at(part + 1, from, a),
        color,
      );
    }
  });
  lying.box(
    [-long / 2 - 0.4, -long / 2 + 1],
    around(wide),
    [low - 0.3, high + 1.3],
    COLORS.stoneDark,
    COLORS.snow,
    0.3,
  );
}

/** Stranded: a hull with a pointed bow, a deck with hatches, and the bridge at the stern. */
export function addShip(frame: ShapeFrame, plan: BuildingPlan) {
  const isAlong = plan.length >= plan.width;
  const ship = isAlong ? frame : frame.quarterTurned();
  const [length, width] = isAlong ? [plan.length, plan.width] : [plan.width, plan.length];
  const { low, high } = plan;
  const { hull, bow } = SIZES.ship;
  const deck = Math.min(high, low + 3) + Math.min(hull, width * 0.55);
  const [u, v] = [length / 2, width / 2];
  const outline = [
    [-u, -v * 0.7],
    [-u * 0.9, -v],
    [u * (1 - 2 * bow), -v],
    [u * 0.88, -v * 0.45],
    [u, 0],
    [u * 0.88, v * 0.45],
    [u * (1 - 2 * bow), v],
    [-u * 0.9, v],
    [-u, v * 0.7],
  ] as const;
  ship.prism(outline, [low - 0.5, deck - 2.2], COLORS.shipDark, COLORS.shipDark);
  ship.prism(
    outline.map(([a, b]) => [a * 1.01, b * 1.02] as const),
    [deck - 2.2, deck],
    COLORS.ship,
    COLORS.snow,
  );
  for (const part of [-0.12, 0.16, 0.42]) {
    ship.box(
      [u * part - length * 0.05, u * part + length * 0.05],
      around(width * 0.5),
      [deck, deck + 0.9],
      COLORS.rust,
      COLORS.snow,
    );
  }
  const house: Span = [-u * 0.86, -u * 0.42];
  ship.box(house, around(width * 0.78), [deck, deck + 3], COLORS.shipHouse, COLORS.snow);
  ship.box(
    [house[0] + 1, house[1] - 1],
    around(width * 0.66),
    [deck + 3, deck + 5.8],
    COLORS.shipHouse,
    COLORS.snow,
  );
  ship.box(
    [house[1] - 1.04, house[1] - 0.96],
    around(width * 0.6),
    [deck + 4.2, deck + 5.2],
    COLORS.glass,
  );
  const funnel = (house[0] + house[1]) / 2 - 1;
  ship.box(
    [funnel - 1, funnel + 1],
    [-0.8, 0.8],
    [deck + 5.8, deck + 8.6],
    COLORS.mast,
    COLORS.hollow,
    0.15,
  );
  for (const part of [0.02, 0.62]) {
    ship.beam(ship.at(u * part, 0, deck), ship.at(u * part, 0, deck + 8.5), 0.3, COLORS.metal);
    ship.beam(
      ship.at(u * part, 0, deck + 2),
      ship.at(u * (part + 0.13), 0, deck + 7),
      0.2,
      COLORS.metal,
    );
  }
}

/** Storeys on top of each other with a wider room above, windows all around it. */
export function addTower(frame: ShapeFrame, plan: BuildingPlan) {
  const { length, width, low, high, door } = plan;
  const { height, top: room } = SIZES.tower;
  const size = [length * 0.8, width * 0.8] as const;
  const top = high + height;
  frame.box(around(size[0]), around(size[1]), [low - 0.3, top], COLORS.stone);
  for (const [u, v] of cornersOf(size)) {
    frame.box([u - 0.25, u + 0.25], [v - 0.25, v + 0.25], [low - 0.3, top], COLORS.stoneDark);
  }
  for (let floor = 0; floor < 4; floor++) {
    addWindows(frame, size, high + 0.6 + floor * 4, floor === 0 ? { door } : {});
  }
  addDoor(frame, size, door, high + 0.05, COLORS.doorMetal);
  frame.box(around(length), around(width), [top, top + 0.4], COLORS.stoneDark, COLORS.snow);
  frame.box(around(length * 0.92), around(width * 0.92), [top + 0.4, top + room], COLORS.siding);
  const upper = [length * 0.92, width * 0.92] as const;
  for (const side of SHAPE_SIDES) {
    const long = (side === 'front' || side === 'back' ? upper[0] : upper[1]) - 0.5;
    frame.onWall(side, upper, around(long), [top + 1.2, top + 2.7], 0.06, COLORS.glass);
  }
  frame.box(
    around(length + 0.4),
    around(width + 0.4),
    [top + room, top + room + 0.4],
    COLORS.snowEdge,
    COLORS.snow,
    0.15,
  );
  frame.beam(
    frame.at(length * 0.3, 0, top + room),
    frame.at(length * 0.3, 0, top + room + 4),
    0.12,
    COLORS.metal,
  );
}

/** Its size is that of the thinner side of its outline: what lies around it is part of that too. */
const radiusOf = ({ length, width }: BuildingPlan) => Math.min(length, width) / 2;

/** Round, with a pointed roof. */
export function addSilo(frame: ShapeFrame, plan: BuildingPlan) {
  const radius = Math.min(radiusOf(plan), 3.2);
  const top = plan.high + SIZES.silo.height;
  addRound(frame, [
    { radius: radius + 0.15, y: plan.low - 0.3, color: COLORS.stoneDark },
    { radius: radius + 0.15, y: plan.high + 0.6, color: COLORS.sheet },
    { radius, y: top * 0.55 + plan.high * 0.45, color: COLORS.metal },
    { radius, y: top, color: COLORS.snowEdge },
    { radius: 0.4, y: top + radius * 0.6, color: COLORS.sheetDark },
    { radius: 0.4, y: top + radius * 0.6 + 0.4, color: COLORS.snow },
  ]);
}

/** Round and wide, with a flat roof. */
export function addTank(frame: ShapeFrame, plan: BuildingPlan) {
  const radius = radiusOf(plan);
  const top = plan.high + radius * SIZES.tank.perRadius;
  addRound(frame, [
    { radius, y: plan.low - 0.3, color: COLORS.rustDark },
    { radius, y: plan.high + 0.7, color: COLORS.rust },
    { radius, y: top - 0.4, color: COLORS.rustDark },
    { radius: radius + 0.12, y: top, color: COLORS.snow },
    { radius: radius * 0.3, y: top + 0.5, color: COLORS.snow },
  ]);
}

/** A round tank on four legs. */
export function addWaterTower(frame: ShapeFrame, plan: BuildingPlan) {
  const { legs, tank } = SIZES.waterTower;
  const radius = Math.min(Math.max(radiusOf(plan), 2), 3.4);
  const top = plan.high + legs;
  const foot = radius * 0.85;
  for (const [u, v] of cornersOf([2 * foot, 2 * foot])) {
    frame.beam(
      frame.at(u, v, plan.low - 0.2),
      frame.at(u * 0.8, v * 0.8, top),
      0.32,
      COLORS.woodDark,
    );
    frame.beam(
      frame.at(u, v, plan.high + 0.8),
      frame.at(-u * 0.85, v * 0.85, top - 1),
      0.14,
      COLORS.metal,
    );
    frame.beam(
      frame.at(u, v, plan.high + 0.8),
      frame.at(u * 0.85, -v * 0.85, top - 1),
      0.14,
      COLORS.metal,
    );
  }
  frame.box(around(2 * radius), around(2 * radius), [top, top + 0.25], COLORS.woodDark);
  addRound(frame, [
    { radius, y: top + 0.25, color: COLORS.woodRed },
    { radius, y: top + tank * 0.5, color: COLORS.woodDark },
    { radius: radius + 0.05, y: top + tank * 0.56, color: COLORS.woodRed },
    { radius, y: top + tank, color: COLORS.snow },
    { radius: 0.1, y: top + tank + radius * 0.55, color: COLORS.snow },
  ]);
}

/** Of a prison: a narrow tower with a room that has windows all around. */
export function addWatchTower(frame: ShapeFrame, plan: BuildingPlan) {
  const { height, top: room } = SIZES.watchTower;
  const side = Math.min(2 * radiusOf(plan), 5);
  const top = plan.high + height;
  frame.box(around(side * 0.7), around(side * 0.7), [plan.low - 0.3, top], COLORS.stone);
  addDoor(frame, [side * 0.7, side * 0.7], 0, plan.high + 0.05, COLORS.doorMetal);
  frame.box(
    around(side + 1.4),
    around(side + 1.4),
    [top, top + 0.25],
    COLORS.stoneDark,
    COLORS.snow,
  );
  frame.box(around(side), around(side), [top + 0.25, top + room], COLORS.siding);
  for (const wall of SHAPE_SIDES) {
    frame.onWall(
      wall,
      [side, side],
      around(side - 0.4),
      [top + 1.1, top + 2.3],
      0.06,
      COLORS.glass,
    );
  }
  frame.box(
    around(side + 0.7),
    around(side + 0.7),
    [top + room, top + room + 0.35],
    COLORS.snowEdge,
    COLORS.snow,
    0.15,
  );
  eachSide([side + 1.3, side + 1.3], (from, to) =>
    addRailing(frame, from, to, top + 0.25, COLORS.metal),
  );
}

/** Beams around a dark opening, whose front is the way out. */
export function addMineEntrance(frame: ShapeFrame, { length, width, low, high }: BuildingPlan) {
  const [u, v] = [Math.min(length, 5) / 2, width / 2];
  const top = high + 3.4;
  frame.box([-u, u], [-v, v - 0.5], [low - 0.5, top], COLORS.hollow, COLORS.snow);
  for (const side of [-1, 1]) {
    frame.box(
      [side * u - 0.25, side * u + 0.25],
      [-v, v],
      [low - 0.5, top + 0.1],
      COLORS.woodDark,
      COLORS.snow,
    );
  }
  frame.box(
    [-u - 0.7, u + 0.7],
    [v - 0.6, v - 0.1],
    [top - 0.5, top + 0.15],
    COLORS.woodNatural,
    COLORS.snow,
  );
  frame.box([-u - 0.4, u + 0.4], [-v, v], [top, top + 0.3], COLORS.woodDark, COLORS.snow);
}
