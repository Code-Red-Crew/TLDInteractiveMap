import {
  SHAPE_COLORS as COLORS,
  SHAPE_SIDES,
  SHAPE_SIZES as SIZES,
} from '../constants/terrainShapes';
import { BuildingKind } from '../enums/BuildingKind';
import type { ShapeFrame, Side, Span } from './shapeFrame';

/** What a building is drawn from. Its door is in the front wall. */
export interface BuildingPlan {
  /** Metres along the front, and from the front to the back. */
  length: number;
  width: number;
  /** The lowest and the highest ground under it. */
  low: number;
  high: number;
  /** Where the door is along the front: 0 is the middle. */
  door: number;
}

type Footprint = readonly [length: number, width: number];

const lengthOf = (side: Side, [length, width]: Footprint) =>
  side === 'front' || side === 'back' ? length : width;

const clamp = (value: number, most: number) => Math.min(Math.max(value, -most), most);

/** Always the same number from 0 to 1 for the same building and part. */
const chanceOf = (plan: BuildingPlan, part: number) =>
  Math.abs(
    Math.sin(plan.length * 91.7 + plan.width * 47.3 + plan.low * 13.1 + part * 78.2) * 9631,
  ) % 1;

function addDoor(frame: ShapeFrame, size: Footprint, at: number, ground: number, color: string) {
  const { width, height } = SIZES.door;
  const middle = clamp(at, Math.max(size[0] / 2 - width, 0));
  const span: Span = [middle - width / 2, middle + width / 2];
  const { frame: edge } = SIZES.window;
  frame.onWall(
    'front',
    size,
    [span[0] - edge, span[1] + edge],
    [ground, ground + height + edge],
    0.06,
    COLORS.frame,
  );
  frame.onWall('front', size, span, [ground, ground + height], 0.12, color);
  return middle;
}

function addWindow(frame: ShapeFrame, side: Side, size: Footprint, at: number, sill: number) {
  const { width, height, frame: edge } = SIZES.window;
  const span: Span = [at - width / 2, at + width / 2];
  frame.onWall(
    side,
    size,
    [span[0] - edge, span[1] + edge],
    [sill - edge, sill + height + edge],
    0.06,
    COLORS.frame,
  );
  frame.onWall(side, size, span, [sill, sill + height], 0.1, COLORS.glass);
}

/** A row of windows on each side, without one where the door is. */
function addWindows(frame: ShapeFrame, size: Footprint, floor: number, door?: number) {
  const { width, sill, gap } = SIZES.window;
  for (const side of SHAPE_SIDES) {
    const length = lengthOf(side, size);
    const count = Math.max(1, Math.floor(length / gap));
    for (let i = 0; i < count; i++) {
      const at = ((i + 0.5) / count - 0.5) * length;
      const isDoor = side === 'front' && door !== undefined && Math.abs(at - door) < width + 0.4;
      if (!isDoor) addWindow(frame, side, size, at, floor + sill);
    }
  }
}

const roofColors = (wall: string) => ({ top: COLORS.snow, edge: COLORS.woodDark, wall });

/** Walls down to the lowest ground, on a base of stone. */
function addWalls(
  frame: ShapeFrame,
  { length, width, low, high }: BuildingPlan,
  top: number,
  color: string,
) {
  frame.box([-length / 2, length / 2], [-width / 2, width / 2], [high, top], color);
  frame.box(
    [-length / 2 - 0.1, length / 2 + 0.1],
    [-width / 2 - 0.1, width / 2 + 0.1],
    [low - 0.2, high + 0.25],
    COLORS.stoneDark,
  );
}

/** The ridge of a roof over a footprint whose walls end at `top`. */
const ridgeOver = (size: Footprint, top: number) => top + Math.min(...size) * SIZES.roof.part;

function addHouse(
  frame: ShapeFrame,
  plan: BuildingPlan,
  { wall, floors, hasPorch }: { wall: number; floors: readonly number[]; hasPorch: boolean },
) {
  const size = [plan.length, plan.width] as const;
  const ground = plan.high + 0.1;
  const top = plan.high + wall;
  addWalls(frame, plan, top, COLORS.wood);
  // The ends of the logs that the walls are made of.
  for (const u of [-1, 1]) {
    for (const v of [-1, 1]) {
      const [x, z] = [(u * plan.length) / 2, (v * plan.width) / 2];
      frame.box([x - 0.18, x + 0.18], [z - 0.18, z + 0.18], [plan.high, top], COLORS.woodDark);
    }
  }
  const door = addDoor(frame, size, plan.door, ground, COLORS.door);
  floors.forEach((floor, index) =>
    addWindows(frame, size, plan.high + floor, index === 0 ? door : undefined),
  );
  const ridge = ridgeOver(size, top);
  frame.roof(size, [top, ridge], SIZES.roof, roofColors(COLORS.wood));

  const { chimney, porch } = SIZES.cabin;
  const [u, v] = [plan.length * 0.28, -plan.width * 0.2];
  frame.box(
    [u - chimney / 2, u + chimney / 2],
    [v - chimney / 2, v + chimney / 2],
    [top, ridge + 0.9],
    COLORS.chimney,
    COLORS.snow,
  );
  if (!hasPorch) return;

  const front = plan.width / 2;
  const span: Span = [door - porch, door + porch];
  frame.box(span, [front, front + porch], [plan.low - 0.2, ground], COLORS.woodPale);
  for (const post of span) {
    const inner = clamp(post - door, porch - 0.1) + door;
    frame.beam(
      frame.at(inner, front + porch - 0.1, ground),
      frame.at(inner, front + porch - 0.1, ground + 2.2),
      0.14,
      COLORS.woodDark,
    );
  }
  frame.box(
    [span[0] - 0.1, span[1] + 0.1],
    [front, front + porch + 0.15],
    [ground + 2.2, ground + 2.38],
    COLORS.woodDark,
    COLORS.snow,
  );
}

function addTrailer(frame: ShapeFrame, plan: BuildingPlan) {
  const { lift, wall } = SIZES.trailer;
  const { length, width, low, high } = plan;
  const size = [length, width] as const;
  const floor = high + lift;
  const top = floor + wall;
  const [halfLength, halfWidth] = [length / 2, width / 2];
  for (const u of [-0.8, 0, 0.8]) {
    frame.box(
      [u * halfLength - 0.3, u * halfLength + 0.3],
      [-halfWidth + 0.3, halfWidth - 0.3],
      [low - 0.2, floor],
      COLORS.wheel,
    );
  }
  frame.box([-halfLength, halfLength], [-halfWidth, halfWidth], [floor, top], COLORS.trailer);
  for (const side of SHAPE_SIDES) {
    const half = lengthOf(side, size) / 2;
    frame.onWall(
      side,
      size,
      [-half, half],
      [floor + 0.35, floor + 0.7],
      0.04,
      COLORS.trailerStripe,
    );
  }
  const door = addDoor(frame, size, plan.door, floor, COLORS.trailerStripe);
  addWindows(frame, size, floor, door);
  frame.box(
    [door - 0.7, door + 0.7],
    [halfWidth, halfWidth + 0.9],
    [low - 0.2, floor],
    COLORS.woodPale,
  );
  frame.box(
    [-halfLength - 0.15, halfLength + 0.15],
    [-halfWidth - 0.15, halfWidth + 0.15],
    [top, top + 0.25],
    COLORS.stoneDark,
    COLORS.snow,
    0.1,
  );
}

function addBarn(frame: ShapeFrame, plan: BuildingPlan) {
  const { wall, door } = SIZES.barn;
  const size = [plan.length, plan.width] as const;
  const top = plan.high + wall;
  const ridge = ridgeOver(size, top) + 0.8;
  addWalls(frame, plan, top, COLORS.barn);
  frame.roof(size, [top, ridge], SIZES.roof, roofColors(COLORS.barn));
  // Large doors at both ends, with a hatch for the hay over them.
  const ends: readonly Side[] = plan.length >= plan.width ? ['left', 'right'] : ['front', 'back'];
  for (const side of ends) {
    const heights: Span = [plan.high, plan.high + door];
    frame.onWall(
      side,
      size,
      [-door / 2 - 0.15, door / 2 + 0.15],
      [plan.high, plan.high + door + 0.15],
      0.06,
      COLORS.frame,
    );
    frame.onWall(side, size, [-door / 2, -0.06], heights, 0.12, COLORS.rustDark);
    frame.onWall(side, size, [0.06, door / 2], heights, 0.12, COLORS.rustDark);
    frame.onWall(side, size, [-0.6, 0.6], [top, top + 1.2], 0.1, COLORS.rustDark);
  }
}

function addHut(frame: ShapeFrame, plan: BuildingPlan) {
  const { wall, pipe } = SIZES.hut;
  const size = [plan.length, plan.width] as const;
  const top = plan.high + wall;
  const ridge = ridgeOver(size, top);
  frame.box(
    [-plan.length / 2, plan.length / 2],
    [-plan.width / 2, plan.width / 2],
    [plan.low - 0.2, top],
    COLORS.woodPale,
  );
  addDoor(frame, size, 0, plan.high, COLORS.door);
  addWindow(frame, 'left', size, 0, plan.high + 0.9);
  addWindow(frame, 'right', size, 0, plan.high + 0.9);
  frame.roof(size, [top, ridge], { ...SIZES.roof, overhang: 0.3 }, roofColors(COLORS.woodPale));
  const [u, v] = [plan.length * 0.25, -plan.width * 0.25];
  frame.box(
    [u - pipe / 2, u + pipe / 2],
    [v - pipe / 2, v + pipe / 2],
    [top, ridge + 0.7],
    COLORS.pipe,
  );
}

/** Legs under the corners of a footprint, with crossed beams between them. */
function addLegs(
  frame: ShapeFrame,
  [length, width]: Footprint,
  { from, to, leg, storeys }: { from: number; to: number; leg: number; storeys: number },
) {
  const [u, v] = [length / 2 - leg, width / 2 - leg];
  const corners = [
    [-u, -v],
    [u, -v],
    [u, v],
    [-u, v],
  ] as const;
  corners.forEach(([a, b], index) => {
    const [c, d] = corners[(index + 1) % 4] ?? corners[0];
    frame.beam(frame.at(a, b, from), frame.at(a, b, to), leg, COLORS.woodDark);
    for (let storey = 0; storey < storeys; storey++) {
      const [bottom, top] = [storey, storey + 1].map((n) => from + ((to - from) * n) / storeys);
      if (bottom === undefined || top === undefined) continue;
      frame.beam(frame.at(a, b, bottom), frame.at(c, d, top), leg / 2, COLORS.wood);
      frame.beam(frame.at(c, d, bottom), frame.at(a, b, top), leg / 2, COLORS.wood);
    }
  });
}

function addBlind(frame: ShapeFrame, { length, width, low, high }: BuildingPlan) {
  const { floor, wall, leg } = SIZES.blind;
  // Its outline has the ramp too.
  const side = Math.min(length, width);
  const size = [side, side] as const;
  const half = side / 2;
  const base = high + floor;
  addLegs(frame, size, { from: low - 0.2, to: base, leg, storeys: 1 });
  frame.box([-half, half], [-half, half], [base, base + 0.9], COLORS.wood);
  // The opening to look out of, all around.
  frame.box(
    [-half + 0.12, half - 0.12],
    [-half + 0.12, half - 0.12],
    [base + 0.9, base + 1.4],
    COLORS.hollow,
  );
  frame.box([-half, half], [-half, half], [base + 1.4, base + wall], COLORS.wood);
  frame.box(
    [-half - 0.25, half + 0.25],
    [-half - 0.25, half + 0.25],
    [base + wall, base + wall + 0.2],
    COLORS.woodDark,
    COLORS.snow,
  );
  for (const u of [-0.35, 0.35]) {
    frame.beam(frame.at(u, half + 1.4, low), frame.at(u, half, base), 0.12, COLORS.woodDark);
  }
}

function addLookout(frame: ShapeFrame, { length, width, low, high }: BuildingPlan) {
  const { floor, wall, leg, deck, storeys } = SIZES.lookout;
  const size = [length, width] as const;
  const [u, v] = [length / 2, width / 2];
  const base = high + floor;
  addLegs(frame, size, { from: low - 0.2, to: base, leg, storeys });
  frame.box([-u, u], [-v, v], [base - 0.3, base], COLORS.woodPale);
  // A railing around the deck.
  const corners = [
    [-u, -v],
    [u, -v],
    [u, v],
    [-u, v],
  ] as const;
  corners.forEach(([a, b], index) => {
    const [c, d] = corners[(index + 1) % 4] ?? corners[0];
    for (const height of [0.5, 1]) {
      frame.beam(
        frame.at(a, b, base + height),
        frame.at(c, d, base + height),
        0.1,
        COLORS.woodDark,
      );
    }
    frame.beam(frame.at(a, b, base), frame.at(a, b, base + 1), 0.14, COLORS.woodDark);
  });

  const cabin = [length - 2 * deck, width - 2 * deck] as const;
  const [a, b] = [cabin[0] / 2, cabin[1] / 2];
  const top = base + wall;
  frame.box([-a, a], [-b, b], [base, top], COLORS.wood);
  for (const side of SHAPE_SIDES) {
    const half = lengthOf(side, cabin) / 2 - 0.3;
    frame.onWall(side, cabin, [-half, half], [base + 1, base + 2.1], 0.06, COLORS.glass);
    for (let post = -half; post <= half + 0.01; post += half / 2) {
      frame.onWall(
        side,
        cabin,
        [post - 0.07, post + 0.07],
        [base + 0.9, base + 2.2],
        0.1,
        COLORS.frame,
      );
    }
  }
  frame.box(
    [-a - 0.7, a + 0.7],
    [-b - 0.7, b + 0.7],
    [top, top + 1.4],
    COLORS.snow,
    COLORS.snow,
    Math.min(a, b) * 0.8,
  );
  // Stairs, back and forth along the front.
  const climb = (base - low) / storeys;
  for (let storey = 0; storey < storeys; storey++) {
    const way = storey % 2 ? -1 : 1;
    for (const out of [0.2, 1]) {
      frame.beam(
        frame.at(-way * (u - 0.6), v + out, low + storey * climb),
        frame.at(way * (u - 0.6), v + out, low + (storey + 1) * climb),
        0.16,
        COLORS.woodPale,
      );
    }
  }
}

/** Walls that broke off at different heights, without a roof. */
function addRuin(frame: ShapeFrame, plan: BuildingPlan) {
  const { least, most, thickness } = SIZES.ruin;
  const { length, width, low, high } = plan;
  const size = [length, width] as const;
  frame.box(
    [-length / 2, length / 2],
    [-width / 2, width / 2],
    [low - 0.2, high + 0.1],
    COLORS.stoneDark,
    COLORS.woodDark,
  );
  SHAPE_SIDES.forEach((side, sideIndex) => {
    const long = lengthOf(side, size);
    const pieces = Math.max(2, Math.round(long / 1.6));
    for (let i = 0; i < pieces; i++) {
      const chance = chanceOf(plan, sideIndex * 17 + i);
      // A gap here and there.
      if (chance < 0.18) continue;
      const span: Span = [(i / pieces - 0.5) * long, ((i + 1) / pieces - 0.5) * long];
      const heights: Span = [high, high + least + (most - least) * chance];
      frame.onWall(
        side,
        [length - 2 * thickness, width - 2 * thickness],
        span,
        heights,
        thickness,
        i % 2 ? COLORS.burnt : COLORS.woodDark,
      );
    }
  });
  const fallen = [
    frame.at(-length * 0.35, -width * 0.3, high + 0.2),
    frame.at(length * 0.2, width * 0.35, high + 1.5),
  ] as const;
  frame.beam(...fallen, 0.2, COLORS.burnt);
  frame.beam(
    frame.at(length * 0.4, -width * 0.35, high + 0.2),
    frame.at(-length * 0.1, width * 0.2, high + 1.1),
    0.2,
    COLORS.woodDark,
  );
}

const buildings: Record<BuildingKind, (frame: ShapeFrame, plan: BuildingPlan) => void> = {
  [BuildingKind.Cabin]: (frame, plan) =>
    addHouse(frame, plan, { wall: SIZES.cabin.wall, floors: [0], hasPorch: true }),
  [BuildingKind.Office]: (frame, plan) =>
    addHouse(frame, plan, {
      wall: SIZES.office.wall,
      floors: [0, SIZES.office.storey],
      hasPorch: true,
    }),
  [BuildingKind.Trailer]: addTrailer,
  [BuildingKind.Barn]: addBarn,
  [BuildingKind.Hut]: addHut,
  [BuildingKind.Blind]: addBlind,
  [BuildingKind.Lookout]: addLookout,
  [BuildingKind.Ruin]: addRuin,
};

/** A building that the map says nothing about: walls and a roof. */
function addShed(frame: ShapeFrame, plan: BuildingPlan) {
  const size = [plan.length, plan.width] as const;
  const top = plan.high + SIZES.hut.wall;
  addWalls(frame, plan, top, COLORS.wood);
  frame.roof(size, [top, ridgeOver(size, top)], SIZES.roof, roofColors(COLORS.wood));
}

export function addBuilding(frame: ShapeFrame, kind: BuildingKind | undefined, plan: BuildingPlan) {
  if (kind === undefined) addShed(frame, plan);
  else buildings[kind](frame, plan);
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
