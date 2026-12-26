import { SHAPE_COLORS as COLORS, SHAPE_SIZES as SIZES } from '../constants/terrainShapes';
import { BuildingKind } from '../enums/BuildingKind';
import {
  addDoor,
  addPipe,
  addRailing,
  addSteps,
  addWindow,
  addWindows,
  around,
  chanceOf,
  cornersOf,
  eachSide,
  snowRoof,
  within,
  type BuildingPlan,
  type Footprint,
} from './buildingParts';
import {
  addConcrete,
  addFallenLighthouse,
  addHall,
  addLighthouse,
  addQuonset,
  addShip,
  addMineEntrance,
  addSilo,
  addTank,
  addTower,
  addWatchTower,
  addWaterTower,
} from './largeShapes';
import type { ShapeFrame, Side, Span } from './shapeFrame';
import {
  addBurntHouse,
  addChurch,
  addGuardHut,
  addShelter,
  addShop,
  addStation,
  addStoneHut,
  addVillageHouse,
} from './villageShapes';

/** The ridge of a roof over a footprint whose walls end at `top`. */
const ridgeOver = (size: Footprint, top: number, part: number = SIZES.roof.part) =>
  top + Math.min(...size) * part;

/** By the lake: on a deck, with a porch along the front under the same roof and a small roof across it over the door. */
function addCabin(frame: ShapeFrame, { length, width, low, high, door }: BuildingPlan) {
  const { deck, wall, porch, side } = SIZES.cabin;
  const floor = high + deck;
  const top = floor + wall;
  const size = [length, width] as const;
  frame.box(around(length), around(width), [low - 0.2, floor], COLORS.deck, COLORS.snow);

  // The house takes the back corner. The porch goes on around the side that the door is farther from.
  const open = door > 0 ? -1 : 1;
  const house = [length - side, width - porch] as const;
  const inner = frame.moved((-open * side) / 2, -porch / 2);
  inner.box(around(house[0]), around(house[1]), [floor, top + 0.1], COLORS.woodBrown);
  const middle = addDoor(inner, house, door + (open * side) / 2, floor) - (open * side) / 2;
  addWindows(inner, house, floor, { door: middle + (open * side) / 2 });

  const ridge = ridgeOver(size, top);
  frame.roof(size, [top, ridge], SIZES.roof, snowRoof(COLORS.woodBrown));
  const [u, v] = [length / 2 - 0.12, width / 2 - 0.12];
  const posts = [-u, middle - 1.1, middle + 1.1, u];
  for (const post of posts)
    frame.beam(
      frame.at(within(post, u), v, floor),
      frame.at(within(post, u), v, top),
      0.14,
      COLORS.woodDark,
    );
  frame.beam(frame.at(-u, v, top), frame.at(u, v, top), 0.16, COLORS.woodDark);
  frame.beam(frame.at(open * u, -v, floor), frame.at(open * u, -v, top), 0.14, COLORS.woodDark);
  addRailing(frame, [-u, v], [Math.max(middle - 1.1, -u), v], floor);
  addRailing(frame, [Math.min(middle + 1.1, u), v], [u, v], floor);
  addRailing(frame, [open * u, -v], [open * u, v], floor);

  // Only where the main roof falls to the front.
  if (length >= width) {
    const small = [2.8, porch + 1.6] as const;
    const at = within(middle, length / 2 - 1.4);
    frame
      .moved(at, width / 2 - small[1] / 2 + 0.25)
      .roof(
        small,
        [top + 0.05, top + 1.15],
        { ...SIZES.roof, overhang: 0.25, along: 'v' },
        snowRoof(COLORS.woodBrown),
      );
  }
  addSteps(frame, { at: middle, v: width / 2, floor, ground: low });
}

/** Small, in the middle of a deck with a railing. */
function addDeckCabin(frame: ShapeFrame, { length, width, low, high, door }: BuildingPlan) {
  const { deck, wall, around: walk } = SIZES.deckCabin;
  const floor = high + deck;
  const top = floor + wall;
  frame.box(around(length), around(width), [floor - 0.25, floor], COLORS.deck, COLORS.snow);
  for (const [u, v] of cornersOf([length - 0.5, width - 0.5])) {
    frame.beam(frame.at(u, v, low - 0.2), frame.at(u, v, floor - 0.2), 0.25, COLORS.woodDark);
  }
  const house = [length - 2 * walk, width - 2 * walk] as const;
  frame.box(around(house[0]), around(house[1]), [floor, top + 0.1], COLORS.woodBrown);
  const middle = addDoor(frame, house, door, floor);
  addWindows(frame, house, floor, { door: middle });
  frame.roof(
    house,
    [top, ridgeOver(house, top, 0.62)],
    { ...SIZES.roof, overhang: 0.6 },
    snowRoof(COLORS.woodBrown),
  );

  const [u, v] = [length / 2 - 0.1, width / 2 - 0.1];
  addRailing(frame, [-u, v], [middle - 0.8, v], floor);
  addRailing(frame, [middle + 0.8, v], [u, v], floor);
  addRailing(frame, [-u, -v], [u, -v], floor);
  addRailing(frame, [-u, -v], [-u, v], floor);
  addRailing(frame, [u, -v], [u, v], floor);
  addSteps(frame, { at: middle, v: width / 2, floor, ground: low });
}

/** A long house with a steep roof. The door is in a small room with a flat roof, at its end. */
function addHomestead(frame: ShapeFrame, { length, width, low, high, door }: BuildingPlan) {
  const { wall, rise, room, roomWidth, roomWall } = SIZES.homestead;
  const top = high + wall;
  const house = [length, width - room] as const;
  const inner = frame.moved(0, -room / 2);
  inner.box(around(house[0]), around(house[1]), [low - 0.2, top + 0.1], COLORS.woodGreen);
  const [u, v] = [length / 2 + 0.06, house[1] / 2 + 0.06];
  inner.box([-u, u], [-v, v], [low - 0.2, high + 0.5], COLORS.woodDark);
  const ridge = ridgeOver(house, top, rise);
  inner.roof(house, [top, ridge], { ...SIZES.roof, overhang: 0.35 }, snowRoof(COLORS.woodGreen));
  addWindows(inner, house, high + 0.7, {
    sides: house[1] > house[0] ? ['left', 'right', 'back'] : ['back', 'left', 'right'],
  });
  // A hatch under the ridge at both ends.
  const ends: readonly Side[] = house[1] > house[0] ? ['front', 'back'] : ['left', 'right'];
  for (const end of ends)
    inner.onWall(end, house, [-0.4, 0.4], [top + 0.5, top + 1.5], 0.08, COLORS.woodDark);
  addPipe(inner, 0.6, -house[1] * 0.4, [top, ridge + 0.9], 0.24);

  const at = within(door, length / 2 - roomWidth / 2);
  const entry = frame.moved(at, width / 2 - room / 2);
  const floor = high + 0.4;
  entry.box(around(roomWidth), around(room + 0.1), [low - 0.2, high + roomWall], COLORS.woodGreen);
  entry.box(
    around(roomWidth + 0.3),
    around(room + 0.4),
    [high + roomWall, high + roomWall + 0.25],
    COLORS.snowEdge,
    COLORS.snow,
    0.08,
  );
  addDoor(entry, [roomWidth, room], 0, floor);
  addSteps(entry, { at: 0, v: room / 2, floor, ground: low });
}

/** Two storeys over a low space, with a porch along the back and a wing with the door at the front. */
function addOffice(frame: ShapeFrame, { length, width, low, high, door }: BuildingPlan) {
  const { base, wall, rise, porch, annex, annexWidth, storey } = SIZES.office;
  const floor = high + base;
  const top = floor + wall;
  const house = [length - 0.6, width - annex - porch] as const;
  const inner = frame.moved(0, (porch - annex) / 2);
  inner.box(around(house[0] - 0.4), around(house[1] - 0.4), [low - 0.2, floor], COLORS.woodDark);
  inner.box(around(house[0]), around(house[1]), [floor, top + 0.1], COLORS.woodNatural);
  // Dark boards between the storeys and at the corners.
  inner.box(
    around(house[0] + 0.1),
    around(house[1] + 0.1),
    [floor + storey - 0.08, floor + storey + 0.08],
    COLORS.woodDark,
  );
  for (const [u, v] of cornersOf(house)) {
    inner.beam(inner.at(u, v, floor), inner.at(u, v, top), 0.2, COLORS.woodDark);
  }
  addWindows(inner, house, floor - 0.1, { sides: ['left', 'right', 'back'] });
  addWindows(inner, house, floor + storey - 0.1);
  // The roof reaches over the porch.
  const covered = [length - 0.6, house[1] + porch] as const;
  const ridge = ridgeOver(covered, top, rise);
  frame
    .moved(0, -annex / 2)
    .roof(covered, [top, ridge], { ...SIZES.roof, along: 'u' }, snowRoof(COLORS.woodNatural));

  const back = -width / 2 + 0.15;
  frame.box(
    around(length - 0.6),
    [back - 0.15, back + porch],
    [floor - 0.2, floor],
    COLORS.deck,
    COLORS.snow,
  );
  const half = length / 2 - 0.45;
  for (const part of [-1, -0.33, 0.33, 1]) {
    frame.beam(
      frame.at(part * half, back, low - 0.2),
      frame.at(part * half, back, top),
      0.18,
      COLORS.woodDark,
    );
  }
  addRailing(frame, [-half, back], [half, back], floor);

  const at = within(door, length / 2 - annexWidth / 2 - 0.3);
  const wing = frame.moved(at, width / 2 - annex / 2);
  const wingSize = [annexWidth, annex] as const;
  const wingTop = floor + 2.3;
  wing.box(around(annexWidth), around(annex + 0.1), [low - 0.2, wingTop + 0.1], COLORS.woodNatural);
  wing.roof(
    wingSize,
    [wingTop, wingTop + 1.5],
    { ...SIZES.roof, overhang: 0.35, along: 'v' },
    snowRoof(COLORS.woodNatural),
  );
  addDoor(wing, wingSize, 0, floor);
  addWindow(wing, 'left', wingSize, 0, floor + 0.9);
  addWindow(wing, 'right', wingSize, 0, floor + 0.9);
  addSteps(wing, { at: 0, v: annex / 2, floor, ground: low, width: 1.6 });
  addPipe(frame, length * 0.3, 0, [top, ridge + 0.5], 0.22);
  addPipe(frame, -length * 0.12, -1.6, [top, ridge + 0.4], 0.18);

  // A flagpole beside it.
  const pole = [-Math.sign(at || 1) * (length / 2 + 1.6), width / 2] as const;
  frame.beam(frame.at(...pole, low - 0.3), frame.at(...pole, high + 9), 0.12, COLORS.metal);
  frame.box(
    [pole[0], pole[0] + 1.9],
    [pole[1] - 0.03, pole[1] + 0.03],
    [high + 7.7, high + 8.8],
    COLORS.flag,
  );
}

function addTrailer(frame: ShapeFrame, { length, width, low, high, door }: BuildingPlan) {
  const { lift, wall } = SIZES.trailer;
  const size = [length, width] as const;
  const floor = high + lift;
  const top = floor + wall;
  const [u, v] = [length / 2, width / 2];
  frame.box([-u + 0.1, u - 0.1], [-v + 0.1, v - 0.1], [low - 0.2, floor], COLORS.woodDark);
  frame.box([-u, u], [-v, v], [floor - 0.1, top], COLORS.trailer);
  frame.box(
    [-u - 0.02, u + 0.02],
    [-v - 0.02, v + 0.02],
    [floor + 0.2, floor + 0.5],
    COLORS.trailerStripe,
  );
  const middle = addDoor(frame, size, door, floor, COLORS.doorMetal);
  addWindows(frame, size, floor + 0.3, { door: middle });
  addSteps(frame, { at: middle, v, floor, ground: low });
  // The snow is highest along the middle.
  frame.box([-u - 0.2, u + 0.2], [-v - 0.2, v + 0.2], [top, top + 0.25], COLORS.snowEdge);
  frame.roof(
    size,
    [top + 0.2, top + 0.75],
    { overhang: 0.15, thickness: 0.05 },
    { ...snowRoof(COLORS.snowEdge) },
  );
  // A gas tank at the end.
  const tank = u + 0.55;
  frame.box(
    [tank - 0.45, tank + 0.45],
    [-0.6, 0.6],
    [low - 0.2, high + 0.15],
    COLORS.woodDark,
    COLORS.snow,
  );
  frame.box(
    [tank - 0.27, tank + 0.27],
    [-0.27, 0.27],
    [high + 0.15, high + 1.35],
    COLORS.tank,
    COLORS.snow,
    0.05,
  );
}

/** Old: half of one long side is open, and the roof has holes that show its rafters. */
function addBarn(frame: ShapeFrame, plan: BuildingPlan) {
  const isAlong = plan.length >= plan.width;
  const barn = isAlong ? frame : frame.quarterTurned();
  const size = isAlong
    ? ([plan.length, plan.width] as const)
    : ([plan.width, plan.length] as const);
  const { low, high } = plan;
  const { wall, rise, strips } = SIZES.barn;
  const top = high + wall;
  const [u, v] = [size[0] / 2, size[1] / 2];
  const ridge = ridgeOver(size, top, rise);
  const inner = [size[0] - 0.3, size[1] - 0.3] as const;
  const boards: Span = [low - 0.2, top];
  barn.onWall('back', inner, [-u, u], boards, 0.15, COLORS.woodNatural);
  barn.onWall('left', inner, [-v, v], boards, 0.15, COLORS.woodNatural);
  barn.onWall('right', inner, [-v, -1.8], boards, 0.15, COLORS.woodNatural);
  barn.onWall('right', inner, [1.8, v], boards, 0.15, COLORS.woodNatural);
  barn.onWall('right', inner, [-1.8, 1.8], [high + 3.1, top], 0.15, COLORS.woodNatural);
  barn.onWall('front', inner, [-u, -u * 0.35], boards, 0.15, COLORS.woodNatural);
  barn.onWall('front', inner, [u * 0.7, u], boards, 0.15, COLORS.woodNatural);
  // Boards are missing here and there.
  for (let gap = 0; gap < 7; gap++) {
    const at = (chanceOf(plan, gap) - 0.5) * 1.8 * u;
    barn.onWall(
      'back',
      size,
      [at - 0.12, at + 0.12],
      [high + 0.3 + chanceOf(plan, gap + 9), top - 0.3],
      0.03,
      COLORS.hollow,
    );
  }
  barn.box([-u + 0.2, u - 0.2], [-v + 0.2, v - 0.2], [low - 0.2, high + 0.05], COLORS.deck);
  for (const part of [-0.35, 0, 0.35, 0.7]) {
    barn.beam(
      barn.at(part * u, v - 0.15, low - 0.2),
      barn.at(part * u, v - 0.15, top),
      0.22,
      COLORS.woodDark,
    );
  }
  barn.beam(barn.at(-u, 0, ridge), barn.at(u, 0, ridge), 0.22, COLORS.woodDark);
  barn.beam(barn.at(-u, v, top), barn.at(u, v, top), 0.2, COLORS.woodDark);
  for (const end of [-1, 1] as const) {
    barn.mesh.triangle(
      barn.at(end * u, -end * v, top),
      barn.at(end * u, 0, ridge),
      barn.at(end * u, end * v, top),
      COLORS.woodNatural,
    );
  }
  const step = (2 * u + 0.6) / strips;
  for (let strip = 0; strip < strips; strip++) {
    const from = -u - 0.3 + strip * step;
    for (const side of [-1, 1] as const) {
      const edge = side * (v + 0.4);
      barn.beam(
        barn.at(from + step / 2, edge, top - 0.15),
        barn.at(from + step / 2, 0, ridge),
        0.14,
        COLORS.woodDark,
      );
      const hole = chanceOf(plan, strip * 2 + side);
      // The ends hold longest.
      const isWhole = strip === 0 || strip === strips - 1 || hole > 0.3;
      const upper = isWhole ? 0 : hole > 0.15 ? 0.5 : undefined;
      if (upper === undefined) continue;
      const y = ridge + (top - 0.1 - ridge) * upper;
      const lift = 0.28;
      const [a, b] = side > 0 ? [from + step, from] : [from, from + step];
      barn.mesh.quad(
        barn.at(a, edge, top - 0.1 + lift),
        barn.at(a, edge * upper, y + lift),
        barn.at(b, edge * upper, y + lift),
        barn.at(b, edge, top - 0.1 + lift),
        COLORS.snow,
      );
      barn.mesh.quad(
        barn.at(a, edge, top - 0.1),
        barn.at(a, edge, top - 0.1 + lift),
        barn.at(b, edge, top - 0.1 + lift),
        barn.at(b, edge, top - 0.1),
        COLORS.snowEdge,
      );
    }
  }
}

/** For ice fishing: no windows, a flat roof with thick snow and a stove pipe. */
function addHut(frame: ShapeFrame, { length, width, low, high }: BuildingPlan) {
  const { wall, rise, pipe } = SIZES.hut;
  const size = [length - 0.6, width - 0.6] as const;
  const top = high + wall;
  frame.box(around(size[0]), around(size[1]), [low - 0.2, top + 0.1], COLORS.woodOld);
  for (const [u, v] of cornersOf(size))
    frame.beam(frame.at(u, v, low), frame.at(u, v, top), 0.16, COLORS.woodDark);
  frame.box(
    around(size[0] + 0.5),
    around(size[1] + 0.5),
    [low - 0.2, high + 0.18],
    COLORS.snowEdge,
    COLORS.snow,
    0.15,
  );
  addDoor(frame, size, size[0] * 0.22, high + 0.1);
  const ridge = ridgeOver(size, top, rise);
  frame.roof(size, [top, ridge], { ...SIZES.roof, overhang: 0.35 }, snowRoof(COLORS.woodOld));
  addPipe(frame, -size[0] * 0.27, -size[1] * 0.25, [top, ridge + 0.7], pipe);
}

/** Legs that go on as the posts of a cabin with low walls, and stairs at one end. */
function addBlind(frame: ShapeFrame, plan: BuildingPlan) {
  const isAlong = plan.length >= plan.width;
  const turned = isAlong ? frame.quarterTurned() : frame;
  const [length, width] = isAlong ? [plan.width, plan.length] : [plan.length, plan.width];
  const { low, high } = plan;
  const { floor, wall, half, leg, stairs } = SIZES.blind;
  // The outline has the stairs too, which are at the front here.
  const long = Math.max(width - stairs, 2.6);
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
  const { floor, wall, leg, stairs, levels, cabin } = SIZES.lookout;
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

/** What is left of a lookout: broken posts, and the cabin on its side. */
function addFallenLookout(frame: ShapeFrame, plan: BuildingPlan) {
  const { length, width, low, high } = plan;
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

/** One end of a house that broke apart: the back wall stands, and the sides and the roof break off towards the front. */
function addRuin(frame: ShapeFrame, plan: BuildingPlan) {
  const { length, width, low, high } = plan;
  const { wall, rise } = SIZES.ruin;
  const size = [length, width] as const;
  const [u, v] = [length / 2, width / 2];
  const top = high + wall;
  const ridge = top + length * 0.5 * rise;
  const inner = [length - 0.4, width - 0.4] as const;
  frame.onWall('back', inner, [-u, u], [low - 0.2, top], 0.2, COLORS.woodGreen);
  frame.mesh.triangle(
    frame.at(u, -v, top),
    frame.at(0, -v, ridge),
    frame.at(-u, -v, top),
    COLORS.woodGreen,
  );
  frame.mesh.triangle(
    frame.at(-u, -v + 0.2, top),
    frame.at(0, -v + 0.2, ridge),
    frame.at(u, -v + 0.2, top),
    COLORS.woodNatural,
  );
  addWindow(frame, 'back', size, 0, high + 1.1);
  frame.box([-u, u], [-v, v * 0.6], [low - 0.2, high + 0.15], COLORS.woodDark, COLORS.deck);

  const pieces = Math.max(4, Math.round(width / 0.7));
  const roofEnd = 0.6;
  for (const side of [-1, 1] as const) {
    const wallSide = side < 0 ? 'left' : 'right';
    for (let piece = 0; piece < pieces; piece++) {
      const part = (piece + 0.5) / pieces;
      const ragged = chanceOf(plan, piece + 30 * side + 40);
      const height = part < roofEnd ? wall : wall * Math.max(0.12, 1.25 - part - 0.5 * ragged);
      const span: Span = [
        -v + (piece / pieces) * width,
        -v + ((piece + 1) / pieces) * width - 0.03,
      ];
      frame.onWall(
        wallSide,
        inner,
        span,
        [low - 0.2, high + height],
        0.2,
        piece % 2 ? COLORS.woodGreen : COLORS.woodNatural,
      );

      // Its strip of the roof.
      const reach = roofEnd + 0.25 * (ragged - 0.4);
      const edge = side * (u + 0.4);
      const eaves = top - 0.4 * rise;
      const [from, to] = [span[0] - (piece === 0 ? 0.35 : 0.03), span[1] + 0.03];
      if (part > reach) {
        if (ragged > 0.55)
          frame.beam(
            frame.at(edge, from, eaves),
            frame.at(side * u * 0.35, from, ridge - (ridge - eaves) * 0.35),
            0.15,
            COLORS.woodDark,
          );
        continue;
      }
      const lift = 0.3;
      const [a, b] = side > 0 ? [from, to] : [to, from];
      frame.mesh.quad(
        frame.at(edge, a, eaves + lift),
        frame.at(0, a, ridge + lift),
        frame.at(0, b, ridge + lift),
        frame.at(edge, b, eaves + lift),
        COLORS.snow,
      );
      frame.mesh.quad(
        frame.at(edge, a, eaves),
        frame.at(edge, a, eaves + lift),
        frame.at(edge, b, eaves + lift),
        frame.at(edge, b, eaves),
        COLORS.snowEdge,
      );
      // Both ends are seen where the next strip is missing.
      for (const end of [from, to]) {
        frame.mesh.quad(
          frame.at(edge, end, eaves),
          frame.at(edge, end, eaves + lift),
          frame.at(0, end, ridge + lift),
          frame.at(0, end, ridge),
          COLORS.snowEdge,
        );
      }
    }
  }
}

/** Of steel beams, red and white in turn, with a light on top. */
function addMast(frame: ShapeFrame, { low, high }: BuildingPlan) {
  const { height, foot, top, levels } = SIZES.mast;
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
  frame.beam(frame.at(0, 0, end), frame.at(0, 0, end + 3), 0.14, COLORS.metal);
  frame.box([-0.25, 0.25], [-0.25, 0.25], [end, end + 0.6], COLORS.mast);
}

/** Up a slope: each step on its own ground would need more than its outline says, so they rise evenly. */
function addFlight(frame: ShapeFrame, plan: BuildingPlan) {
  const isAlong = plan.length >= plan.width;
  const flight = isAlong ? frame.quarterTurned() : frame;
  const [width, length] = isAlong ? [plan.width, plan.length] : [plan.length, plan.width];
  addStairs(
    flight,
    {
      u: 0,
      from: length / 2,
      to: -length / 2,
      low: plan.low + 0.3,
      high: plan.high + 0.4,
      width: Math.min(width, 1.8),
    },
    COLORS.woodNatural,
  );
}

const buildings: Record<BuildingKind, (frame: ShapeFrame, plan: BuildingPlan) => void> = {
  [BuildingKind.Cabin]: addCabin,
  [BuildingKind.DeckCabin]: addDeckCabin,
  [BuildingKind.Homestead]: addHomestead,
  [BuildingKind.House]: (frame, plan) => addVillageHouse(frame, plan, SIZES.house),
  [BuildingKind.Farmhouse]: (frame, plan) => addVillageHouse(frame, plan, SIZES.farmhouse),
  [BuildingKind.StoneHut]: addStoneHut,
  [BuildingKind.Church]: addChurch,
  [BuildingKind.Shop]: addShop,
  [BuildingKind.Station]: addStation,
  [BuildingKind.Shelter]: addShelter,
  [BuildingKind.GuardHut]: addGuardHut,
  [BuildingKind.Quonset]: addQuonset,
  [BuildingKind.Hall]: addHall,
  [BuildingKind.Concrete]: addConcrete,
  [BuildingKind.Lighthouse]: addLighthouse,
  [BuildingKind.FallenLighthouse]: addFallenLighthouse,
  [BuildingKind.Ship]: addShip,
  [BuildingKind.Tower]: addTower,
  [BuildingKind.WatchTower]: addWatchTower,
  [BuildingKind.WaterTower]: addWaterTower,
  [BuildingKind.Silo]: addSilo,
  [BuildingKind.Tank]: addTank,
  [BuildingKind.MineEntrance]: addMineEntrance,
  [BuildingKind.Office]: addOffice,
  [BuildingKind.Trailer]: addTrailer,
  [BuildingKind.Barn]: addBarn,
  [BuildingKind.Hut]: addHut,
  [BuildingKind.Blind]: addBlind,
  [BuildingKind.Lookout]: addLookout,
  [BuildingKind.FallenLookout]: addFallenLookout,
  [BuildingKind.Ruin]: addRuin,
  [BuildingKind.BurntHouse]: addBurntHouse,
  [BuildingKind.Mast]: addMast,
  [BuildingKind.Steps]: addFlight,
};

/** A building that the map says nothing about: walls and a roof. */
function addShed(frame: ShapeFrame, { length, width, low, high }: BuildingPlan) {
  const size = [length, width] as const;
  const top = high + SIZES.hut.wall;
  frame.box(around(length), around(width), [low - 0.2, top + 0.1], COLORS.woodNatural);
  frame.roof(size, [top, ridgeOver(size, top)], SIZES.roof, snowRoof(COLORS.woodNatural));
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
