import {
  BLOCK_SIZES as SIZES,
  BLOCK_STYLES,
  SHAPE_COLORS as COLORS,
  SHAPE_SIDES,
  SHAPE_SIZES,
  SIDE_OUTSIDE,
  SIDE_QUARTERS,
} from '../constants/terrainShapes';
import type { BlockStyle } from '../constants/terrainShapes';
import type { TerrainBlock, TerrainHouse } from '../data/terrainSchema';
import { BlockRoof } from '../enums/BlockRoof';
import { BuildingKind } from '../enums/BuildingKind';
import type { Position3 } from '../types/space';
import {
  addDoor,
  addRailing,
  addSteps,
  addWindow,
  around,
  cornersOf,
  eachSide,
  snowRoof,
  within,
  type Footprint,
} from './buildingParts';
import { ShapeFrame, type Side } from './shapeFrame';
import type { ShapeMesh } from './shapeMesh';

/** A block with its sizes in metres and the land under it. */
interface Block extends Omit<TerrainBlock, 'box'> {
  frame: ShapeFrame;
  length: number;
  width: number;
  ridge: number;
  low: number;
  high: number;
  x: number;
  z: number;
  cos: number;
  sin: number;
}

/** The lowest and the highest land under a box of the map. */
export type GroundUnder = (box: TerrainBlock['box']) => { low: number; high: number };

const isLowFloor = ({ roof, eaves, high, open }: Block) =>
  roof === BlockRoof.Flat && !open && eaves - high < SIZES.floorUnder;

const isChimney = ({ length, width, ridge, high }: Block) =>
  Math.max(length, width) < SIZES.chimney.widest && ridge - high > SIZES.chimney.from;

const hasWalls = (block: Block) => !block.open && !isLowFloor(block) && !isChimney(block);

function isIn({ x, z, cos, sin, length, width }: Block, spot: Position3, reach = 0) {
  const [dx, dz] = [spot.x - x, spot.z - z];
  return (
    Math.abs(dx * cos + dz * sin) <= length / 2 + reach &&
    Math.abs(dz * cos - dx * sin) <= width / 2 + reach
  );
}

/** How far the roof goes over the walls, and how thick it is. Both are part of the measured block. */
const roofOf = ({ length, width }: Block) => {
  const side = Math.min(length, width);
  return {
    overhang: Math.min(SIZES.overhang, side * 0.08),
    thickness: Math.min(SIZES.roof, side * 0.08),
  };
};

/** The footprint of the walls, and how high they are at the front and at the back. */
function wallsOf(block: Block) {
  const { length, width, eaves, ridge, roof } = block;
  const { overhang, thickness } = roofOf(block);
  const size: Footprint = [length - 2 * overhang, width - 2 * overhang];
  const rise = ridge - eaves;
  if (roof === BlockRoof.Gable) {
    const top = eaves + (rise * overhang) / (width / 2) - thickness;
    return { size, front: top, back: top };
  }
  if (roof === BlockRoof.Arch)
    return { size: [length - 0.1, width - 0.1] as const, front: eaves, back: eaves };
  if (roof === BlockRoof.Shed) {
    const lower = (rise * overhang) / width;
    return { size, front: eaves + lower - thickness, back: ridge - lower - thickness };
  }
  return { size, front: eaves - thickness, back: eaves - thickness };
}

/** Walls on all sides whose tops can differ from the front to the back. */
function addWalls(
  frame: ShapeFrame,
  size: Footprint,
  bottom: number,
  { front, back }: { front: number; back: number },
  color: string,
) {
  eachSide(size, (from, to) => {
    const topAt = ([, v]: readonly [number, number]) => (v > 0 ? front : back);
    frame.mesh.quad(
      frame.at(...from, bottom),
      frame.at(...from, topAt(from)),
      frame.at(...to, topAt(to)),
      frame.at(...to, bottom),
      color,
    );
  });
}

/** Half a tube, with a wall at each end. Snow stays on it where it is not steep. */
function addArch({ frame, length, width, eaves, ridge }: Block, wall: string) {
  const parts = 12;
  const at = (part: number, u: number) => {
    const angle = (part / parts) * Math.PI;
    return frame.at(u, (-Math.cos(angle) * width) / 2, eaves + Math.sin(angle) * (ridge - eaves));
  };
  const half = length / 2;
  for (let part = 0; part < parts; part++) {
    const color = part > 1 && part < parts - 2 ? COLORS.snow : COLORS.sheet;
    frame.mesh.quad(
      at(part, -half),
      at(part + 1, -half),
      at(part + 1, half),
      at(part, half),
      color,
    );
    for (const end of [-1, 1] as const) {
      const [a, b] = end < 0 ? [part + 1, part] : [part, part + 1];
      const u = end * (half - 0.05);
      frame.mesh.triangle(at(a, u), at(b, u), frame.at(u, 0, eaves), wall);
    }
  }
}

function addRoof(block: Block, wall: string) {
  const { frame, length, width, eaves, ridge, roof } = block;
  const { overhang, thickness } = roofOf(block);
  const { size, front } = wallsOf(block);
  if (roof === BlockRoof.Gable) {
    frame.roof(
      size,
      [front, ridge - thickness],
      { overhang, thickness, along: 'u' },
      snowRoof(wall),
    );
    return;
  }
  if (roof === BlockRoof.Arch) {
    addArch(block, wall);
    return;
  }
  if (roof === BlockRoof.Shed) {
    const at = ([u, v]: readonly [number, number], lower: number) =>
      frame.at(u, v, (v > 0 ? eaves : ridge) - lower);
    const corners = cornersOf([length, width]);
    const [a, b, c, d] = corners;
    frame.mesh.quad(at(a, 0), at(d, 0), at(c, 0), at(b, 0), COLORS.snow);
    frame.mesh.quad(at(a, thickness), at(b, thickness), at(c, thickness), at(d, thickness), wall);
    eachSide([length, width], (from, to) =>
      frame.mesh.quad(
        at(from, thickness),
        at(from, 0),
        at(to, 0),
        at(to, thickness),
        COLORS.snowEdge,
      ),
    );
    return;
  }
  frame.box(
    around(length),
    around(width),
    [eaves - thickness, eaves],
    COLORS.snowEdge,
    COLORS.snow,
  );
  if (roof === BlockRoof.Hip && ridge > eaves) {
    const taper = Math.min(length, width) / 2 - 0.02;
    frame.box(around(length), around(width), [eaves, ridge], COLORS.snow, COLORS.snow, taper);
  }
}

/** Spots along both long sides and at the ends, so that a roof stands on something. */
function postsOf([length, width]: Footprint): (readonly [number, number])[] {
  const [u, v] = [length / 2, width / 2];
  const count = Math.max(1, Math.round(length / SIZES.posts));
  return Array.from({ length: count + 1 }, (_, post) => (post / count) * 2 * u - u).flatMap(
    (at) => [[at, -v] as const, [at, v] as const],
  );
}

/** A roof on posts, with the floor of a porch under it. */
function addOpen(block: Block, others: readonly Block[], color: string) {
  const { frame, length, width, low, high, floor } = block;
  const { size, front, back } = wallsOf(block);
  addRoof(block, color);
  const isCovered = ([u, v]: readonly [number, number]) =>
    others.some((other) => hasWalls(other) && isIn(other, frame.at(u, v, 0)));
  for (const post of postsOf([size[0] - 0.2, size[1] - 0.2])) {
    if (isCovered(post)) continue;
    const top = post[1] > 0 ? front : back;
    frame.beam(frame.at(...post, low - 0.3), frame.at(...post, top), 0.18, COLORS.woodDark);
  }
  for (const side of block.walls ?? []) {
    const top = { front, back, left: Math.min(front, back), right: Math.min(front, back) }[side];
    frame.onWall(side, size, around(lengthOf(side, size)), [low - 0.3, top], 0.05, color);
  }
  if (floor === undefined) return;
  frame.box(
    around(length - 0.2),
    around(width - 0.2),
    [low - 0.3, floor],
    COLORS.deck,
    COLORS.snow,
  );
  if (floor - high < SIZES.railingFrom) return;
  eachSide([size[0], size[1]], (from, to) => {
    const middle = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2] as const;
    if (!isCovered(middle)) addRailing(frame, from, to, floor);
  });
}

/** Legs with beams across, under walls that begin high up. */
function addLegs({ frame, low }: Block, size: Footprint, base: number, color: string) {
  const corners = [size[0] - 0.3, size[1] - 0.3] as const;
  eachSide(corners, (from, to) => {
    frame.beam(frame.at(...from, low - 0.3), frame.at(...from, base), 0.28, color);
    frame.beam(frame.at(...from, low + 0.3), frame.at(...to, base - 0.2), 0.14, color);
    frame.beam(frame.at(...to, low + 0.3), frame.at(...from, base - 0.2), 0.14, color);
  });
  frame.box(around(size[0]), around(size[1]), [base - 0.2, base], COLORS.woodDark);
}

/** A spot on a wall, some way out of it. `at` is how far it is from the middle of the wall. */
function onSide({ frame }: Block, size: Footprint, side: Side, at: number, out: number, y: number) {
  const [u, v] = SIDE_OUTSIDE[side];
  return u === 0
    ? frame.at(at, v * (size[1] / 2 + out), y)
    : frame.at(u * (size[0] / 2 + out), at, y);
}

const lengthOf = (side: Side, size: Footprint) => (SIDE_OUTSIDE[side][0] === 0 ? size[0] : size[1]);

/** Whether another block stands before a wall at this spot. */
const isHidden = (block: Block, others: readonly Block[], spot: Position3) =>
  others.some(
    (other) =>
      other !== block &&
      !other.open &&
      isIn(other, spot) &&
      other.eaves > spot.y &&
      (other.base ?? -Infinity) < spot.y,
  );

/** Boards, ribs or an edge, and rows of windows where no other block is in the way. */
function addDetails(
  block: Block,
  others: readonly Block[],
  { windows, ribs, trim }: BlockStyle,
  door: Position3 | undefined,
) {
  const { frame, high } = block;
  const { size, front, back } = wallsOf(block);
  const bottom = block.base ?? high;
  const top = Math.min(front, back);
  if (trim && top > bottom) {
    for (const [u, v] of cornersOf(size)) {
      frame.box([u - 0.1, u + 0.1], [v - 0.1, v + 0.1], [bottom, v > 0 ? front : back], trim);
    }
  }
  for (const side of SHAPE_SIDES) {
    const length = lengthOf(side, size);
    if (ribs) {
      const count = Math.max(1, Math.round(length / SIZES.ribs));
      for (let rib = 0; rib <= count; rib++) {
        const at = (rib / count - 0.5) * (length - 0.2);
        frame.onWall(side, size, [at - 0.1, at + 0.1], [bottom, top], 0.08, ribs);
      }
    }
    if (!windows || Math.min(...size) < SIZES.thinnestWithWindows) continue;
    const { gap, height, width } = SHAPE_SIZES.window;
    const { storey, sill } = SIZES;
    const count = Math.floor(length / gap);
    const rows = Math.max(1, Math.floor((top - bottom + 0.3) / storey));
    for (let row = 0; row < rows; row++) {
      const y = bottom + sill + row * storey;
      if (y + height + 0.25 > top) break;
      for (let index = 0; index < count; index++) {
        const at = ((index + 0.5) / count - 0.5) * length;
        const spot = onSide(block, size, side, at, 0.35, y + height / 2);
        const isDoor =
          row === 0 && door && Math.hypot(spot.x - door.x, spot.z - door.z) < width + 0.6;
        if (!isDoor && !isHidden(block, others, spot)) addWindow(frame, side, size, at, y);
      }
    }
  }
}

/** What a fire left: pieces of the walls around what fell down. `rim` says how high they are all the way around. */
function addRagged(block: Block, rim: readonly number[], color: string, floor: string) {
  const { frame, length, width, low, high } = block;
  const size: Footprint = [length - 0.2, width - 0.2];
  const heap = Math.max(block.floor ?? high, low) - 0.05;
  frame.box(around(size[0] - 0.3), around(size[1] - 0.3), [low - 0.3, heap], floor, COLORS.snow);
  const chance = (part: number) =>
    Math.abs(Math.sin(block.x * 12.9 + block.z * 78.2 + part * 37.7) * 43758.5) % 1;
  eachSide(size, (from, to, side) => {
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const count = Math.max(4, Math.round(long / 0.9));
    const spot = (part: number, lift: number): Position3 => {
      const at = frame.at(
        from[0] + (to[0] - from[0]) * part,
        from[1] + (to[1] - from[1]) * part,
        0,
      );
      return { ...at, y: lift };
    };
    for (let piece = 0; piece < count; piece++) {
      const part = (piece + 0.5) / count;
      const half = Math.min(1, Math.floor(part * 2));
      const [start, end] = [rim[side * 2 + half] ?? high, rim[(side * 2 + half + 1) % 8] ?? high];
      const top =
        start + (end - start) * (part * 2 - half) + (chance(piece + 20 * side) - 0.5) * 0.5;
      if (top <= low) continue;
      const [a, b] = [piece / count, (piece + 0.96) / count];
      frame.beam(spot((a + b) / 2, low - 0.3), spot((a + b) / 2, top), 0.14, color);
      frame.mesh.quad(spot(a, low - 0.3), spot(a, top), spot(b, top), spot(b, low - 0.3), color);
      frame.mesh.quad(spot(b, low - 0.3), spot(b, top), spot(a, top), spot(a, low - 0.3), color);
    }
  });
}

/** A ramp of boards with a railing on both sides, from its lower end up to the higher one. */
function addRamp({ frame, length, width, eaves, ridge }: Block) {
  const { railing, thickness } = SHAPE_SIZES.steps;
  const at = (u: number, v: number, lift: number) =>
    frame.at(u, v, eaves + (ridge - eaves) * (0.5 - v / width) + lift - railing);
  const [half, end] = [length / 2, width / 2];
  const treads = Math.max(3, Math.round(width / 0.45));
  for (let tread = 0; tread < treads; tread++) {
    const v = ((tread + 0.5) / treads - 0.5) * width;
    const { y } = at(0, v, 0);
    frame.box(
      [-half, half],
      [v - 0.17, v + 0.17],
      [y - thickness, y],
      COLORS.woodNatural,
      COLORS.snow,
    );
  }
  for (const side of [-half, half]) {
    frame.beam(at(side, -end, -thickness), at(side, end, -thickness), 0.32, COLORS.woodDark);
    frame.beam(at(side, -end, railing), at(side, end, railing), 0.1, COLORS.woodDark);
    const posts = Math.max(1, Math.round(width / 1.6));
    for (let post = 0; post <= posts; post++) {
      const v = (post / posts - 0.5) * width;
      frame.beam(at(side, v, -thickness), at(side, v, railing), 0.12, COLORS.woodDark);
    }
  }
}

/** The wheels of a cart or a bus under its largest block. */
function addWheels({ frame, length, width, high }: Block) {
  const { wheel } = SHAPE_SIZES.cart;
  const isAlong = length >= width;
  const turned = isAlong ? frame : frame.quarterTurned();
  const [long, wide] = isAlong ? [length, width] : [width, length];
  for (const u of [-long * 0.32, long * 0.32]) {
    for (const v of [-wide / 2 + 0.12, wide / 2 - 0.12]) {
      turned.wheel([u, v], high + wheel, { radius: wheel, width: 0.28 });
    }
  }
}

/** A bed on wheels, with a rack at an end if it has one. */
function addCart(blocks: readonly Block[]) {
  const [bed, ...others] = [...blocks].sort((a, b) => b.length * b.width - a.length * a.width);
  if (!bed) return;
  const top = (bed.eaves + bed.ridge) / 2;
  const { bed: thickness } = SHAPE_SIZES.cart;
  bed.frame.box(
    around(bed.length),
    around(bed.width),
    [top - thickness, top],
    COLORS.woodOld,
    COLORS.snow,
  );
  addWheels(bed);
  for (const { frame, length, width, ridge } of others) {
    const size: Footprint = [Math.max(length - 0.4, 0.2), Math.max(width - 0.4, 0.2)];
    for (const [u, v] of cornersOf(size))
      frame.beam(frame.at(u, v, top), frame.at(u, v, ridge), 0.1, COLORS.woodDark);
    for (const y of [0.4, 0.95]) {
      eachSide(size, (from, to) => {
        const height = top + (ridge - top) * y;
        frame.beam(frame.at(...from, height), frame.at(...to, height), 0.08, COLORS.woodOld);
      });
    }
  }
}

/** How high the top of a block is at a spot, also outside of it, where it goes on as at its edge. */
function topAt({ x, z, cos, sin, length, width, roof, eaves, ridge }: Block, spot: Position3) {
  const [dx, dz] = [spot.x - x, spot.z - z];
  const [along, across] = [
    Math.min(1, Math.abs(dx * cos + dz * sin) / (length / 2)),
    within((dz * cos - dx * sin) / (width / 2), 1),
  ];
  const part: Record<BlockRoof, number> = {
    [BlockRoof.Flat]: 0,
    [BlockRoof.Gable]: 1 - Math.abs(across),
    [BlockRoof.Shed]: (1 - across) / 2,
    [BlockRoof.Hip]: 1 - Math.max(along, Math.abs(across)),
    [BlockRoof.Arch]: Math.sqrt(1 - across ** 2),
  };
  return eaves + (ridge - eaves) * part[roof];
}

/** Stranded: a hull with a bow whose deck follows the largest block, with the others as cabins, funnels and masts on it. */
function addShip(
  frame: ShapeFrame,
  [length, width]: Footprint,
  blocks: readonly Block[],
  mast: Position3 | undefined,
) {
  const [deck, ...others] = [...blocks].sort((a, b) => b.length * b.width - a.length * a.width);
  if (!deck) return;
  const [u, v] = [length / 2, width / 2];
  const outline = [
    [-u, -v * 0.6],
    [-u * 0.85, -v],
    [u * 0.45, -v],
    [u * 0.82, -v * 0.55],
    [u, 0],
    [u * 0.82, v * 0.55],
    [u * 0.45, v],
    [-u * 0.85, v],
    [-u, v * 0.6],
  ] as const;
  const edge = ([a, b]: readonly [number, number], lower: number, scale = 1): Position3 => {
    const at = frame.at(a * scale, b * scale, 0);
    return { ...at, y: topAt(deck, at) - lower };
  };
  const foot = deck.low - 0.5;
  outline.forEach((from, index) => {
    const to = outline[(index + 1) % outline.length] ?? from;
    const band = (lower: number, upper: number, color: string) =>
      frame.mesh.quad(
        edge(from, lower),
        edge(from, upper),
        edge(to, upper),
        edge(to, lower),
        color,
      );
    frame.mesh.quad(
      { ...edge(from, 0, 0.9), y: foot },
      edge(from, SHAPE_SIZES.ship.band),
      edge(to, SHAPE_SIZES.ship.band),
      { ...edge(to, 0, 0.9), y: foot },
      COLORS.shipDark,
    );
    band(SHAPE_SIZES.ship.band, 0, COLORS.ship);
    frame.mesh.triangle(edge(from, 0), edge([0, 0], 0), edge(to, 0), COLORS.snow);
  });
  if (mast) {
    const foot = { ...mast, y: topAt(deck, mast) - 0.5 };
    frame.beam(foot, mast, 0.4, COLORS.metal);
    for (const end of [-u * 0.9, u * 0.95]) {
      const stay = frame.at(end, 0, 0);
      frame.beam({ ...stay, y: topAt(deck, stay) }, mast, 0.06, COLORS.metal);
    }
  }
  for (const block of others) {
    const { ridge } = block;
    const isThin = Math.max(block.length, block.width) < SIZES.chimney.widest;
    const base = topAt(deck, block.frame.at(0, 0, 0)) - 0.6;
    if (ridge <= base) continue;
    block.frame.box(
      around(block.length),
      around(block.width),
      [base, (block.eaves + ridge) / 2],
      isThin ? COLORS.mast : COLORS.shipHouse,
      COLORS.snow,
    );
  }
}

/** The wall that is nearest to the marker of the building, which is at its entrance. */
function findDoor(blocks: readonly Block[], door: { x: number; z: number }) {
  const found = blocks.filter(hasWalls).flatMap((block) => {
    const { size, front, back } = wallsOf(block);
    const bottom = block.base ?? block.high;
    if (Math.min(front, back) - bottom < SHAPE_SIZES.door.height) return [];
    const [dx, dz] = [door.x - block.x, door.z - block.z];
    const spot = [dx * block.cos + dz * block.sin, dz * block.cos - dx * block.sin] as const;
    return SHAPE_SIDES.flatMap((side) => {
      const isFront = SIDE_OUTSIDE[side][0] === 0;
      const at = within(isFront ? spot[0] : spot[1], lengthOf(side, size) / 2 - 0.8);
      const place = onSide(block, size, side, at, 0.3, bottom + 1);
      if (isHidden(block, blocks, place)) return [];
      return [
        { block, size, side, at, place, away: Math.hypot(place.x - door.x, place.z - door.z) },
      ];
    });
  });
  return found.sort((a, b) => a.away - b.away)[0];
}

function addEntrance(
  blocks: readonly Block[],
  { block, size, side, at, place }: NonNullable<ReturnType<typeof findDoor>>,
  color: string,
) {
  // The floor of a porch, or else that of the house a little over the snow.
  const porch = blocks
    .filter((other) => other !== block && isIn(other, place, 0.3))
    .map((other) => (other.open ? other.floor : isLowFloor(other) ? other.eaves : undefined))
    .filter((floor) => floor !== undefined);
  const floor = Math.max(block.base ?? block.high + 0.1, ...porch);
  const turned = block.frame.turned((SIDE_QUARTERS[side] * Math.PI) / 2);
  const isAcross = SIDE_QUARTERS[side] % 2 === 1;
  const footprint: Footprint = isAcross ? [size[1], size[0]] : size;
  // Along the front of the turned frame, to the right is the other way for these two.
  const along = side === 'back' || side === 'right' ? -at : at;
  const middle = addDoor(turned, footprint, along, floor, color);
  if (porch.length === 0 && floor - block.low > 0.35 && floor - block.low < 2.5) {
    addSteps(turned, { at: middle, v: footprint[1] / 2, floor, ground: block.low });
  }
}

/** A building of blocks: each with its walls, roof and windows, and a door where its marker is. */
export function addBlocks(
  mesh: ShapeMesh,
  { box, blocks, kind, door, top }: Pick<TerrainHouse, 'box' | 'blocks' | 'kind' | 'door' | 'top'>,
  metresPerPixel: number,
  groundUnder: GroundUnder,
) {
  const placed = (blocks ?? []).map(({ box, ...block }): Block => {
    const [x, z, length, width] = [box[0], box[1], box[2], box[3]].map(
      (v) => v * metresPerPixel,
    ) as [number, number, number, number];
    const angle = (box[4] * Math.PI) / 180;
    return {
      ...block,
      ridge: block.ridge ?? block.eaves,
      ...groundUnder(box),
      frame: new ShapeFrame(mesh, { x, z, angle: box[4] }),
      ...{ x, z, length, width, cos: Math.cos(angle), sin: Math.sin(angle) },
    };
  });
  const style =
    kind === undefined ? BLOCK_STYLES.plain : (BLOCK_STYLES[kind] ?? BLOCK_STYLES.plain);
  // The same colour each time for a building, but not for its neighbour.
  const chance =
    Math.abs(Math.sin((placed[0]?.x ?? 0) * 91.7 + (placed[0]?.z ?? 0) * 47.3) * 9631) % 1;
  const color = style.walls[Math.floor(chance * style.walls.length)] ?? COLORS.woodNatural;
  const entrance =
    door && style.door !== null
      ? findDoor(placed, { x: door[0] * metresPerPixel, z: door[1] * metresPerPixel })
      : undefined;

  if (kind === BuildingKind.Cart) {
    addCart(placed);
    return;
  }
  if (kind === BuildingKind.Ship) {
    const [x, z, length, width, angle] = box;
    const size = [length * metresPerPixel, width * metresPerPixel] as const;
    const place = { x: x * metresPerPixel, z: z * metresPerPixel, angle };
    const mast = door &&
      top !== undefined && { x: door[0] * metresPerPixel, y: top, z: door[1] * metresPerPixel };
    addShip(new ShapeFrame(mesh, place), size, placed, mast || undefined);
    return;
  }
  if (kind === BuildingKind.Steps) {
    placed.forEach(addRamp);
    return;
  }
  if (style.wheels && placed[0]) {
    addWheels(
      placed.reduce((a, b) => (b.length * b.width > a.length * a.width ? b : a), placed[0]),
    );
  }
  for (const block of placed) {
    const { frame, length, width, low, high, eaves, ridge, base } = block;
    if (block.rim) {
      addRagged(block, block.rim, color, style.floor ?? COLORS.stoneDark);
    } else if (block.open) {
      addOpen(block, placed, color);
    } else if (isLowFloor(block)) {
      frame.box(
        around(length),
        around(width),
        [low - 0.3, eaves],
        style.floor ?? COLORS.deck,
        COLORS.snow,
      );
    } else if (isChimney(block) && style.chimney !== null) {
      frame.box(
        around(length),
        around(width),
        [low - 0.3, ridge],
        style.chimney ?? COLORS.brick,
        COLORS.snow,
      );
    } else {
      const { size, front, back } = wallsOf(block);
      const bottom = base ?? (style.wheels ? high + 0.4 : low - 0.3);
      if (Math.max(front, back) > bottom) addWalls(frame, size, bottom, { front, back }, color);
      if (base !== undefined) addLegs(block, size, base, style.legs ?? COLORS.woodDark);
      else if (style.foot && Math.min(front, back) - high > 1.5) {
        frame.box(
          around(size[0] + 0.1),
          around(size[1] + 0.1),
          [low - 0.3, high + 0.35],
          style.foot,
        );
      }
      addRoof(block, color);
      addDetails(block, placed, style, entrance?.place);
    }
  }
  if (entrance) addEntrance(placed, entrance, style.door ?? COLORS.door);
}
