import { SHAPE_COLORS as COLORS, SHAPE_SIZES as SIZES } from '../constants/terrainShapes';
import { BuildingKind } from '../enums/BuildingKind';
import {
  addRailing,
  around,
  chanceOf,
  cornersOf,
  eachSide,
  snowRoof,
  type BuildingPlan,
  type Footprint,
} from './buildingParts';
import { addFallenLighthouse, addLighthouse, addSilo, addTank, addWaterTower } from './largeShapes';
import type { ShapeFrame, Span } from './shapeFrame';

/** The ridge of a roof over a footprint whose walls end at `top`. */
const ridgeOver = (size: Footprint, top: number, part: number = SIZES.roof.part) =>
  top + Math.min(...size) * part;

/** Legs that go on as the posts of a cabin with low walls, and stairs at one end. */
function addBlind(frame: ShapeFrame, plan: BuildingPlan) {
  // A measured one has its front where the stairs are.
  const isAlong = !plan.height && plan.length >= plan.width;
  const turned = isAlong ? frame.quarterTurned() : frame;
  const [length, width] = isAlong ? [plan.width, plan.length] : [plan.length, plan.width];
  const { low, high } = plan;
  const { wall, half, leg, stairs } = SIZES.blind;
  const floor = plan.height ? plan.height - wall - 0.7 : SIZES.blind.floor;
  // An outline of the drawn map has the stairs too, which are at the front here. A measured one does not.
  const long = plan.height ? width : Math.max(width - stairs, 2.6);
  const blind = turned.moved(0, (long - width) / 2);
  const size = [length - 0.3, long - 0.3] as const;
  const [u, v] = [size[0] / 2, size[1] / 2];
  const base = high + floor;
  const top = base + wall;
  eachSide(size, (from, to) => {
    blind.beam(blind.at(...from, low - 0.2), blind.at(...from, top), leg, COLORS.woodOld);
    blind.beam(
      blind.at(...from, low + 0.2),
      blind.at(...to, base - 0.2),
      leg * 0.7,
      COLORS.woodOld,
    );
    blind.beam(
      blind.at(...to, low + 0.2),
      blind.at(...from, base - 0.2),
      leg * 0.7,
      COLORS.woodOld,
    );
  });
  blind.box(around(length), around(long), [base - 0.15, base], COLORS.woodOld, COLORS.snow);
  blind.onWall('back', size, [-u, u], [base, top], 0.05, COLORS.woodOld);
  blind.onWall('left', size, [-v, v], [base, base + half], 0.05, COLORS.woodOld);
  blind.onWall('right', size, [-v, v], [base, base + half], 0.05, COLORS.woodOld);
  // The front is open where the stairs come up.
  blind.onWall('front', size, [-u, -0.4], [base, base + half], 0.05, COLORS.woodOld);
  blind.onWall('front', size, [0.6, u], [base, top], 0.05, COLORS.woodOld);
  blind.roof(size, [top, top + 0.5], { ...SIZES.roof, overhang: 0.4 }, snowRoof(COLORS.woodOld));
  addStairs(
    blind,
    { u: 0.1, from: v + stairs, to: v, low, high: base, width: 0.95 },
    COLORS.woodOld,
  );
}

/** Open stairs along v: two beams with treads. */
function addStairs(
  frame: ShapeFrame,
  {
    u,
    from,
    to,
    low,
    high,
    width,
  }: { u: number; from: number; to: number; low: number; high: number; width: number },
  color: string,
) {
  for (const side of [-width / 2, width / 2]) {
    frame.beam(frame.at(u + side, from, low), frame.at(u + side, to, high), 0.14, color);
  }
  const treads = Math.max(3, Math.round((high - low) / 0.33));
  for (let tread = 1; tread < treads; tread++) {
    const part = tread / treads;
    const v = from + (to - from) * part;
    const y = low + (high - low) * part;
    frame.box(
      [u - width / 2, u + width / 2],
      [v - 0.14, v + 0.14],
      [y - 0.05, y + 0.03],
      color,
      COLORS.snow,
    );
  }
}

/** A cabin high up on posts, with stairs that go back and forth in a tower of their own beside it. */
function addLookout(frame: ShapeFrame, plan: BuildingPlan) {
  const isAlong = plan.length >= plan.width;
  // The stairs are at one end of the longer side, here at the back.
  const tower = isAlong ? frame.quarterTurned() : frame;
  const size = isAlong
    ? ([plan.width, plan.length] as const)
    : ([plan.length, plan.width] as const);
  const { low, high } = plan;
  const { wall, leg, stairs, levels, cabin } = SIZES.lookout;
  const floor = plan.height ? plan.height - wall - 2 : SIZES.lookout.floor;
  const wood = COLORS.woodRed;
  const [u, v] = [size[0] / 2 - 0.2, size[1] / 2 - 0.2];
  const base = high + floor;
  const split = -v + stairs;
  const ground = low - 0.3;
  for (const post of [-v, split, v]) {
    for (const side of [-u, u])
      tower.beam(tower.at(side, post, ground), tower.at(side, post, base), leg, wood);
  }
  for (const height of [0.62, 0.97]) {
    const y = high + floor * height;
    tower.beam(tower.at(-u, v, y), tower.at(u, v, y), 0.2, wood);
    for (const side of [-u, u])
      tower.beam(tower.at(side, split, y), tower.at(side, v, y), 0.2, wood);
  }
  // Short beams from the posts up to the deck.
  for (const side of [-1, 1]) {
    tower.beam(tower.at(side * u, v, base - 2.6), tower.at(side * (u - 2.4), v, base), 0.18, wood);
    tower.beam(tower.at(side * u, v, base - 2.6), tower.at(side * u, v - 2.4, base), 0.18, wood);
    tower.beam(
      tower.at(side * u, split, base - 2.6),
      tower.at(side * u, split + 2.4, base),
      0.18,
      wood,
    );
  }

  const climb = (base - high) / levels;
  const landing = 1.3;
  for (let level = 0; level < levels; level++) {
    const way = level % 2 ? -1 : 1;
    const lane = -v + (level % 2 ? stairs * 0.72 : stairs * 0.28);
    const [bottom, top] = [high + level * climb, high + (level + 1) * climb];
    // Along u, so in a frame that is turned.
    const flight = tower.moved(0, lane).quarterTurned();
    addStairs(
      flight,
      {
        u: 0,
        from: way * (u - landing),
        to: -way * (u - landing),
        low: bottom,
        high: top,
        width: 1.1,
      },
      wood,
    );
    if (level === levels - 1) continue;
    const end: Span = way > 0 ? [u - landing, u] : [-u, landing - u];
    tower.box(end, [-v, split], [top - 0.12, top], wood, COLORS.snow);
    addRailing(tower, [way * u, -v], [way * u, split], top, wood);
    addRailing(tower, [end[0], -v], [end[1], -v], top, wood);
  }

  tower.box([-u - 0.15, u + 0.15], [split - 0.6, v + 0.15], [base - 0.25, base], wood, COLORS.snow);
  tower.box([-u - 0.15, landing - u], [-v, split], [base - 0.25, base], wood, COLORS.snow);
  addRailing(tower, [-u, v], [u, v], base, wood);
  addRailing(tower, [-u, -v], [-u, v], base, wood);
  addRailing(tower, [u, split - 0.5], [u, v], base, wood);
  addRailing(tower, [landing - u, split - 0.5], [u, split - 0.5], base, wood);

  const side = Math.min(cabin, 2 * u - 1.6);
  const room = tower.moved(0, v - 0.9 - side / 2);
  const walls = [side, side] as const;
  const top = base + wall;
  room.box(around(side), around(side), [base, top], wood);
  for (const wallSide of ['front', 'back', 'left', 'right'] as const) {
    room.onWall(
      wallSide,
      walls,
      around(side - 0.5),
      [base + 1.15, base + 2.15],
      0.05,
      COLORS.frame,
    );
    for (const part of [-0.36, -0.12, 0.12, 0.36]) {
      const at = part * (side - 0.5);
      room.onWall(
        wallSide,
        walls,
        [at - 0.55, at + 0.55],
        [base + 1.25, base + 2.05],
        0.08,
        COLORS.glass,
      );
    }
  }
  const eaves = side / 2 + 0.65;
  room.box([-eaves, eaves], [-eaves, eaves], [top, top + 0.28], COLORS.snowEdge, COLORS.snow);
  room.box(
    [-eaves, eaves],
    [-eaves, eaves],
    [top + 0.28, top + 2.1],
    COLORS.snow,
    COLORS.snow,
    eaves - 0.15,
  );
  // Aerials of its radio.
  room.beam(
    room.at(side / 2, side / 2, top),
    room.at(side / 2, side / 2, top + 4),
    0.08,
    COLORS.metal,
  );
  room.beam(
    room.at(-side / 2, side / 2, top),
    room.at(-side / 2, side / 2, top + 2.6),
    0.07,
    COLORS.metal,
  );
}

/** The stairs of a lookout without its cabin: posts of different heights, and two landings with railings. */
function addBrokenStairs(frame: ShapeFrame, plan: BuildingPlan, height: number) {
  const { length, width, low, high } = plan;
  const wood = COLORS.woodRed;
  const size = [length - 0.4, width - 0.4] as const;
  cornersOf(size).forEach(([u, v], index) => {
    const top = high + height * (0.92 + 0.16 * chanceOf(plan, index));
    frame.beam(frame.at(u, v, low - 0.3), frame.at(u, v, top), 0.34, wood);
  });
  const isAlong = length >= width;
  const stairs = isAlong ? frame.quarterTurned() : frame;
  const [wide, long] = isAlong ? [size[1], size[0]] : size;
  let from = high;
  for (const part of [0.34, 0.68]) {
    const floor = high + height * part;
    frame.box(around(size[0]), around(size[1]), [floor - 0.2, floor], wood, COLORS.snow);
    eachSide(size, (start, end) => addRailing(frame, start, end, floor, wood));
    const way = part < 0.5 ? 1 : -1;
    addStairs(
      stairs.moved((way * wide) / 4, 0),
      { u: 0, from: (way * long) / 2.4, to: (-way * long) / 2.4, low: from, high: floor, width: 1 },
      wood,
    );
    from = floor;
  }
}

/** What is left of a lookout: broken posts, and the cabin on its side. */
function addFallenLookout(frame: ShapeFrame, plan: BuildingPlan) {
  const { length, width, low, high } = plan;
  if (plan.height && plan.height > SIZES.lookout.floor / 2) {
    addBrokenStairs(frame, plan, plan.height);
    return;
  }
  const wood = COLORS.woodRed;
  const [u, v] = [length / 2 - 0.3, width / 2 - 0.3];
  cornersOf([2 * u, 2 * v]).forEach(([a, b], index) => {
    const height = 1.5 + 4 * chanceOf(plan, index);
    const lean = 0.8 * (chanceOf(plan, index + 5) - 0.5);
    frame.beam(
      frame.at(a, b, low - 0.3),
      frame.at(a + lean, b - lean, high + height),
      0.3,
      index % 2 ? COLORS.burnt : wood,
    );
  });
  // Its floor and two of its walls, leaning, as rows of boards with gaps.
  const boards = 8;
  for (let board = 0; board < boards; board++) {
    if (chanceOf(plan, board + 20) < 0.2) continue;
    const at = (board / (boards - 1) - 0.5) * 1.5 * v;
    const color = board % 3 ? wood : COLORS.burnt;
    frame.beam(
      frame.at(-u * 0.9, at, high + 0.2),
      frame.at(u * 0.35, at * 0.9, high + 2.9),
      0.24,
      color,
    );
    frame.beam(
      frame.at(u * 0.35, at * 0.9, high + 2.9),
      frame.at(u * 0.95, at, high + 0.1),
      0.24,
      color,
    );
  }
  frame.beam(
    frame.at(-u * 0.95, -v * 0.8, high + 0.3),
    frame.at(-u * 0.85, v * 0.8, high + 0.4),
    0.26,
    wood,
  );
  frame.beam(
    frame.at(u * 0.35, -v * 0.8, high + 3),
    frame.at(u * 0.35, v * 0.8, high + 2.9),
    0.26,
    wood,
  );
  frame.beam(
    frame.at(-u, v * 0.5, high + 0.2),
    frame.at(u * 1.2, -v * 1.2, high + 0.5),
    0.2,
    COLORS.burnt,
  );
}

/** It carries wires: four legs that lean towards each other, with arms across. */
function addPylon(frame: ShapeFrame, { length, width, low, high, height = 0 }: BuildingPlan) {
  const { arms } = SIZES.pylon;
  const levels = Math.max(4, Math.round(height / 3.4));
  const end = high + height;
  const sizeAt = (level: number) => {
    const part = 1 - 0.55 * (level / levels);
    return [Math.min(width, length) * part, Math.min(width, length) * part] as const;
  };
  for (let level = 0; level < levels; level++) {
    const [bottom, top] = [level, level + 1].map((at) => high + (height * at) / levels) as [
      number,
      number,
    ];
    const upper = cornersOf(sizeAt(level + 1));
    eachSide(sizeAt(level), (from, to, side) => {
      const [above, next] = [upper[side] ?? from, upper[(side + 1) % 4] ?? to];
      const foot = level === 0 ? low - 0.4 : bottom;
      frame.beam(frame.at(...from, foot), frame.at(...above, top), 0.26, COLORS.sheetDark);
      frame.beam(frame.at(...from, bottom), frame.at(...next, top), 0.13, COLORS.sheetDark);
      frame.beam(frame.at(...above, top), frame.at(...next, top), 0.16, COLORS.sheetDark);
    });
  }
  for (const arm of arms) {
    const y = high + height * arm;
    for (const v of [-0.6, 0.6]) {
      frame.beam(frame.at(-length / 2, v, y), frame.at(length / 2, v, y), 0.2, COLORS.sheetDark);
    }
  }
  frame.beam(frame.at(0, 0, end - 0.5), frame.at(0, 0, end), 0.2, COLORS.sheetDark);
}

/** Of steel beams, red and white in turn, with a light on top. */
function addMast(frame: ShapeFrame, plan: BuildingPlan) {
  const { low, high, length, width } = plan;
  if (plan.height && length > width * SIZES.pylon.longerThanWide) {
    addPylon(frame, plan);
    return;
  }
  const { foot, top, levels } = SIZES.mast;
  const { antenna } = SIZES.mast;
  const height = (plan.height ?? SIZES.mast.height) - antenna;
  // Each level is lower than the one below it, as the mast gets thinner.
  const heightAt = (level: number) => high + height * (1 - (1 - level / levels) ** 1.35);
  const sizeAt = (level: number) => foot + (top - foot) * (1 - (1 - level / levels) ** 1.35);
  for (let level = 0; level < levels; level++) {
    const color = level % 2 ? COLORS.metal : COLORS.mast;
    const [bottom, up] = [level === 0 ? low - 0.4 : heightAt(level), heightAt(level + 1)];
    const lower = cornersOf([sizeAt(level), sizeAt(level)]);
    const upper = cornersOf([sizeAt(level + 1), sizeAt(level + 1)]);
    lower.forEach((corner, index) => {
      const above = upper[index] ?? corner;
      const nextAbove = upper[(index + 1) % 4] ?? corner;
      const next = lower[(index + 1) % 4] ?? corner;
      frame.beam(frame.at(...corner, bottom), frame.at(...above, up), 0.24, color);
      frame.beam(frame.at(...corner, bottom), frame.at(...nextAbove, up), 0.12, color);
      frame.beam(frame.at(...next, bottom), frame.at(...above, up), 0.12, color);
      frame.beam(frame.at(...above, up), frame.at(...nextAbove, up), 0.12, color);
    });
  }
  const end = high + height;
  // Antennas or wires hang on arms that are as wide as its outline.
  for (const y of [end - 0.3, end - 2.2]) {
    eachSide([length, width], (from, to) =>
      frame.beam(frame.at(...from, y), frame.at(...to, y), 0.22, COLORS.metal),
    );
    for (const part of [-0.5, -0.17, 0.17, 0.5]) {
      frame.beam(
        frame.at(part * length, -width / 2, y),
        frame.at(part * length, width / 2, y),
        0.18,
        COLORS.metal,
      );
    }
  }
  for (const [u, v] of cornersOf([length, width])) {
    frame.beam(frame.at(u, v, end - 2.2), frame.at(u, v, end + antenna / 2), 0.2, COLORS.metal);
  }
  frame.beam(frame.at(0, 0, end), frame.at(0, 0, end + antenna), 0.14, COLORS.metal);
  frame.box([-0.25, 0.25], [-0.25, 0.25], [end, end + 0.6], COLORS.mast);
}

/** What is not made of boxes. */
const buildings: Partial<Record<BuildingKind, (frame: ShapeFrame, plan: BuildingPlan) => void>> = {
  [BuildingKind.Lighthouse]: addLighthouse,
  [BuildingKind.FallenLighthouse]: addFallenLighthouse,
  [BuildingKind.WaterTower]: addWaterTower,
  [BuildingKind.Silo]: addSilo,
  [BuildingKind.Tank]: addTank,
  [BuildingKind.Blind]: addBlind,
  [BuildingKind.Lookout]: addLookout,
  [BuildingKind.FallenLookout]: addFallenLookout,
  [BuildingKind.Mast]: addMast,
};

/** A building that the map says nothing about: walls and a roof. */
function addShed(frame: ShapeFrame, { length, width, low, high }: BuildingPlan) {
  const size = [length, width] as const;
  const top = high + SIZES.hut.wall;
  frame.box(around(length), around(width), [low - 0.2, top + 0.1], COLORS.woodNatural);
  frame.roof(size, [top, ridgeOver(size, top)], SIZES.roof, snowRoof(COLORS.woodNatural));
}

/** A building without measured blocks: drawn in the way of its kind, or as a shed. */
export function addBuilding(frame: ShapeFrame, kind: BuildingKind | undefined, plan: BuildingPlan) {
  const add = (kind && buildings[kind]) ?? addShed;
  add(frame, plan);
}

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
