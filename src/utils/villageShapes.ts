import {
  HOUSE_COLORS,
  SHAPE_COLORS as COLORS,
  SHAPE_SIDES,
  SHAPE_SIZES as SIZES,
} from '../constants/terrainShapes';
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
  snowRoof,
  within,
  type BuildingPlan,
} from './buildingParts';
import type { ShapeFrame, Side, Span } from './shapeFrame';

const shortSide = ({ length, width }: BuildingPlan) => Math.min(length, width);

/** A house with two storeys and a porch over its door, which small ones have only one of. */
export function addVillageHouse(
  frame: ShapeFrame,
  plan: BuildingPlan,
  { wall, storey, rise, porch }: (typeof SIZES)['house' | 'farmhouse'],
) {
  const { length, width, low, high, door } = plan;
  const color = HOUSE_COLORS[Math.floor(chanceOf(plan, 1) * HOUSE_COLORS.length)] ?? COLORS.siding;
  const isSmall = shortSide(plan) < 6;
  const floor = high + 0.4;
  const top = floor + (isSmall ? storey + 0.3 : wall);
  const house = [length, width - porch] as const;
  const inner = frame.moved(0, -porch / 2);
  inner.box(around(house[0]), around(house[1]), [floor, top + 0.1], color);
  inner.box(around(house[0] + 0.1), around(house[1] + 0.1), [low - 0.2, floor], COLORS.stoneDark);
  for (const [u, v] of cornersOf(house)) {
    inner.box([u - 0.1, u + 0.1], [v - 0.1, v + 0.1], [floor, top], COLORS.frame);
  }
  const middle = addDoor(inner, house, door, floor);
  addWindows(inner, house, floor, { door: middle });
  if (!isSmall) addWindows(inner, house, floor + storey);
  const ridge = top + Math.min(...house) * rise;
  inner.roof(house, [top, ridge], SIZES.roof, snowRoof(color));
  // A window under the ridge at both ends.
  const ends: readonly Side[] = house[0] >= house[1] ? ['left', 'right'] : ['front', 'back'];
  if (!isSmall) for (const end of ends) addWindow(inner, end, house, 0, top + 0.3);
  const [u, v] = [house[0] * 0.26, -house[1] * 0.18];
  inner.box([u - 0.4, u + 0.4], [v - 0.4, v + 0.4], [top, ridge + 0.8], COLORS.brick, COLORS.snow);

  const wide = Math.min(length, isSmall ? 3 : length * 0.75);
  const at = within(middle, (length - wide) / 2);
  const deck = frame.moved(at, width / 2 - porch / 2);
  deck.box(around(wide), around(porch), [low - 0.2, floor], COLORS.deck, COLORS.snow);
  for (const post of [-wide / 2 + 0.1, wide / 2 - 0.1]) {
    deck.beam(
      deck.at(post, porch / 2 - 0.1, floor),
      deck.at(post, porch / 2 - 0.1, floor + 2.3),
      0.14,
      COLORS.frame,
    );
  }
  deck.box(
    around(wide + 0.3),
    [-porch / 2, porch / 2 + 0.25],
    [floor + 2.3, floor + 2.5],
    COLORS.snowEdge,
    COLORS.snow,
    0.08,
  );
  addRailing(
    deck,
    [-wide / 2, porch / 2 - 0.1],
    [middle - at - 0.7, porch / 2 - 0.1],
    floor,
    COLORS.frame,
  );
  addRailing(
    deck,
    [middle - at + 0.7, porch / 2 - 0.1],
    [wide / 2, porch / 2 - 0.1],
    floor,
    COLORS.frame,
  );
  addSteps(frame, { at: middle, v: width / 2, floor, ground: low });
}

/** Low, of stone, with one window. */
export function addStoneHut(frame: ShapeFrame, { length, width, low, high, door }: BuildingPlan) {
  const size = [length, width] as const;
  const top = high + 2.4;
  frame.box(around(length), around(width), [low - 0.3, top + 0.1], COLORS.stone);
  for (const [u, v] of cornersOf(size)) {
    frame.box([u - 0.3, u + 0.3], [v - 0.3, v + 0.3], [low - 0.3, top], COLORS.stoneDark);
  }
  addDoor(frame, size, door, high + 0.1);
  addWindow(frame, 'left', size, 0, high + 0.9);
  addWindow(frame, 'right', size, 0, high + 0.9);
  const ridge = top + Math.min(length, width) * 0.4;
  frame.roof(size, [top, ridge], SIZES.roof, snowRoof(COLORS.stone));
  addPipe(frame, length * 0.28, -width * 0.2, [top, ridge + 0.6], 0.3);
}

/** A long roof with a tower at the end where its door is. */
export function addChurch(frame: ShapeFrame, plan: BuildingPlan) {
  const { length, width, low, high } = plan;
  const { wall, rise, tower: side, spire } = SIZES.church;
  const color = COLORS.siding;
  const top = high + wall;
  const isAlong = width >= length;
  const nave = isAlong ? frame : frame.quarterTurned();
  const [across, along] = isAlong ? [length, width] : [width, length];
  const tower = Math.min(side, across * 0.5);
  const size = [across, along - tower * 0.6] as const;
  const inner = nave.moved(0, -tower * 0.3);
  inner.box(around(size[0]), around(size[1]), [low - 0.2, top + 0.1], color);
  inner.box(
    around(size[0] + 0.1),
    around(size[1] + 0.1),
    [low - 0.2, high + 0.4],
    COLORS.stoneDark,
  );
  inner.roof(size, [top, top + across * rise], { ...SIZES.roof, along: 'v' }, snowRoof(color));
  // High windows.
  const count = Math.max(2, Math.floor(size[1] / 2.8));
  for (let i = 0; i < count; i++) {
    const at = ((i + 0.5) / count - 0.5) * size[1];
    for (const wallSide of ['left', 'right'] as const) {
      inner.onWall(
        wallSide,
        size,
        [at - 0.45, at + 0.45],
        [high + 1.4, high + 3.8],
        0.05,
        COLORS.frame,
      );
      inner.onWall(
        wallSide,
        size,
        [at - 0.34, at + 0.34],
        [high + 1.5, high + 3.7],
        0.08,
        COLORS.glass,
      );
    }
  }
  const front = nave.moved(0, along / 2 - tower / 2);
  const belfry = top + across * rise + 1.4;
  front.box(around(tower), around(tower), [low - 0.2, belfry], color);
  front.box(around(tower + 0.4), around(tower + 0.4), [belfry - 2.4, belfry - 2.2], COLORS.frame);
  for (const wallSide of ['front', 'back', 'left', 'right'] as const) {
    front.onWall(
      wallSide,
      [tower, tower],
      [-0.5, 0.5],
      [belfry - 1.8, belfry - 0.4],
      0.05,
      COLORS.hollow,
    );
  }
  front.box(
    around(tower + 0.5),
    around(tower + 0.5),
    [belfry, belfry + spire],
    COLORS.snow,
    COLORS.snow,
    tower / 2 + 0.18,
  );
  front.beam(
    front.at(0, 0, belfry + spire - 0.2),
    front.at(0, 0, belfry + spire + 1.3),
    0.12,
    COLORS.metal,
  );
  front.beam(
    front.at(-0.4, 0, belfry + spire + 0.8),
    front.at(0.4, 0, belfry + spire + 0.8),
    0.12,
    COLORS.metal,
  );
  addDoor(front, [tower, tower], 0, high + 0.2);
  addSteps(front, { at: 0, v: tower / 2, floor: high + 0.2, ground: low, width: 1.8 });
}

/** A flat roof with an edge, a sign over the door and large windows beside it. */
export function addShop(frame: ShapeFrame, plan: BuildingPlan) {
  const { length, width, low, high, door } = plan;
  const { wall, front } = SIZES.shop;
  const size = [length, width] as const;
  const top = high + wall;
  const color = chanceOf(plan, 2) > 0.5 ? COLORS.brick : COLORS.siding;
  frame.box(around(length), around(width), [low - 0.2, top], color, COLORS.snow);
  frame.box(
    around(length + 0.3),
    around(width + 0.3),
    [top - 0.1, top + 0.3],
    COLORS.frame,
    COLORS.snow,
    0.1,
  );
  frame.box(
    around(length * 0.7),
    [width / 2 - 0.1, width / 2 + 0.25],
    [top - 0.5, top + front],
    COLORS.woodRed,
  );
  const middle = addDoor(frame, size, door, high + 0.1);
  for (const side of [-1, 1]) {
    const [from, to] = side < 0 ? [-length / 2 + 0.5, middle - 1] : [middle + 1, length / 2 - 0.5];
    if (to - from < 1) continue;
    frame.onWall('front', size, [from, to], [high + 0.6, high + 2.5], 0.05, COLORS.frame);
    frame.onWall(
      'front',
      size,
      [from + 0.12, to - 0.12],
      [high + 0.72, high + 2.38],
      0.09,
      COLORS.glass,
    );
  }
  frame.box(
    around(length * 0.9),
    [width / 2, width / 2 + 1.2],
    [high + 2.75, high + 2.9],
    COLORS.snowEdge,
    COLORS.snow,
  );
  addWindows(frame, size, high, { sides: ['left', 'right', 'back'] });
  addPipe(frame, length * 0.3, -width * 0.25, [top, top + 1], 0.35);
}

/** Its roof goes on over a platform at the front. */
export function addStation(frame: ShapeFrame, { length, width, low, high, door }: BuildingPlan) {
  const { wall, rise, platform } = SIZES.station;
  const floor = high + 0.5;
  const top = floor + wall;
  const deep = Math.min(platform, width * 0.3);
  const house = [length - 0.4, width - deep] as const;
  const inner = frame.moved(0, -deep / 2);
  frame.box(around(length), around(width), [low - 0.2, floor], COLORS.stoneDark, COLORS.snow);
  inner.box(around(house[0]), around(house[1]), [floor, top + 0.1], COLORS.woodRed);
  inner.box(around(house[0] + 0.08), around(house[1] + 0.08), [floor, floor + 1], COLORS.woodDark);
  const middle = addDoor(inner, house, door, floor);
  addWindows(inner, house, floor + 0.15, { door: middle });
  frame.roof(
    [length, width],
    [top, top + Math.min(length, width) * rise],
    SIZES.roof,
    snowRoof(COLORS.woodRed),
  );
  const posts = Math.max(2, Math.round(length / 4));
  for (let post = 0; post <= posts; post++) {
    const u = (post / posts - 0.5) * (length - 0.4);
    frame.beam(
      frame.at(u, width / 2 - 0.2, floor),
      frame.at(u, width / 2 - 0.2, top),
      0.2,
      COLORS.woodDark,
    );
  }
}

/** A roof on posts, with a wall at the back. */
export function addShelter(frame: ShapeFrame, { length, width, low, high }: BuildingPlan) {
  const { wall, rise } = SIZES.shelter;
  const size = [length - 0.4, width - 0.4] as const;
  const top = high + wall + Math.min(length, width) * 0.08;
  frame.box(
    around(length - 0.3),
    around(width - 0.3),
    [low - 0.2, high + 0.08],
    COLORS.stoneDark,
    COLORS.deck,
  );
  const posts = Math.max(1, Math.round(size[0] / 3.5));
  for (let post = 0; post <= posts; post++) {
    const u = (post / posts - 0.5) * size[0];
    for (const v of [-size[1] / 2, size[1] / 2]) {
      frame.beam(frame.at(u, v, low), frame.at(u, v, top), 0.22, COLORS.woodDark);
    }
  }
  frame.onWall('back', size, around(size[0]), [high, high + wall * 0.6], 0.08, COLORS.woodNatural);
  frame.roof(size, [top, top + Math.min(...size) * rise], SIZES.roof, snowRoof(COLORS.woodNatural));
}

/** Small, with windows all around. */
export function addGuardHut(frame: ShapeFrame, { length, width, low, high, door }: BuildingPlan) {
  const size = [length - 0.4, width - 0.4] as const;
  const top = high + 2.7;
  frame.box(around(size[0]), around(size[1]), [low - 0.2, top], COLORS.siding);
  for (const side of ['back', 'left', 'right', 'front'] as const) {
    const long = side === 'front' || side === 'back' ? size[0] : size[1];
    const span: Span = [-long / 2 + 0.3, long / 2 - 0.3];
    frame.onWall(side, size, span, [high + 1, high + 2.1], 0.05, COLORS.glass);
  }
  addDoor(frame, size, door, high + 0.05);
  frame.box(
    around(length + 0.3),
    around(width + 0.3),
    [top, top + 0.35],
    COLORS.snowEdge,
    COLORS.snow,
    0.12,
  );
}

/** A chimney, black pieces of its walls, and beams that fell. */
export function addBurntHouse(frame: ShapeFrame, plan: BuildingPlan) {
  const { length, width, low, high } = plan;
  const { wall, chimney } = SIZES.burntHouse;
  const size = [length, width] as const;
  frame.box(around(length), around(width), [low - 0.3, high + 0.35], COLORS.stoneDark, COLORS.snow);
  const pieces = 0.9;
  SHAPE_SIDES.forEach((side, sideIndex) => {
    const long = side === 'front' || side === 'back' ? length : width;
    const count = Math.max(3, Math.round(long / pieces));
    for (let piece = 0; piece < count; piece++) {
      // Higher towards the corners, which hold longest.
      const part = Math.abs((piece + 0.5) / count - 0.5) * 2;
      const height =
        wall * (0.15 + part * 0.85) * (0.45 + 0.55 * chanceOf(plan, piece + 20 * sideIndex));
      const span: Span = [(piece / count - 0.5) * long, ((piece + 1) / count - 0.5) * long - 0.04];
      frame.onWall(
        side,
        [length - 0.4, width - 0.4],
        span,
        [high, high + height],
        0.15,
        COLORS.burnt,
      );
    }
  });
  frame.box([length * 0.18, length * 0.18 + 1.3], [-0.5, 0.5], [high, high + 2.2], COLORS.brick);
  frame.box(
    [length * 0.18 + 0.2, length * 0.18 + 1.1],
    [-0.4, 0.4],
    [high + 2.2, high + chimney],
    COLORS.brick,
    COLORS.snow,
  );
  for (const [from, to] of [
    [-0.4, -0.05],
    [-0.15, 0.12],
    [0.1, 0.42],
  ] as const) {
    const v = (chanceOf(plan, from * 100) - 0.5) * width * 0.5;
    frame.beam(
      frame.at(length * from, v, high + 0.4),
      frame.at(length * to, -v * 0.6, high + 1.3),
      0.22,
      COLORS.burnt,
    );
  }
  addSteps(frame, { at: 0, v: size[1] / 2, floor: high + 0.35, ground: low });
}
