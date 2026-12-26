import { EDGE_DEPTH } from '../constants/terrain';
import {
  QUARTER_TURNS,
  RAIL_VEHICLES,
  SHAPE_COLORS,
  SHAPE_SIZES,
} from '../constants/terrainShapes';
import type {
  Terrain,
  TerrainBox,
  TerrainHouse,
  TerrainOutline,
  TerrainVehicle,
} from '../data/terrainSchema';
import type { Land, Position3 } from '../types/space';
import { addBlocks } from './blockShapes';
import { addBuilding, addCaveMouth } from './buildingShapes';
import { groundAt, heightAt } from './land';
import { addTrack, onTrackAt, readTracks, trackOver, type Track } from './railwayShapes';
import { rotatePoint } from './rotation';
import { ShapeFrame } from './shapeFrame';
import { ShapeMesh, type Outline } from './shapeMesh';
import { addVehicle } from './vehicleShapes';

const between = (value: number, least: number, most: number) =>
  Math.min(Math.max(value, least), most);

/** Two numbers at a time. */
export const pairs = (list: readonly number[]): { x: number; y: number }[] =>
  Array.from({ length: list.length / 2 }, (_, i) => ({
    x: list[2 * i] ?? 0,
    y: list[2 * i + 1] ?? 0,
  }));

/** A box of the map in metres: spots in it are named by how far they are along its long and its short side, from -1 to 1. */
function placedBox([x, y, length, width, angle]: TerrainBox, { metresPerPixel }: Land) {
  const turn = (angle * Math.PI) / 180;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const [halfLength, halfWidth] = [(length * metresPerPixel) / 2, (width * metresPerPixel) / 2];
  const spot = (along: number, across: number, extra = 0) => {
    const u = along * (halfLength + extra);
    const v = across * (halfWidth + extra);
    return {
      x: x * metresPerPixel + u * cos - v * sin,
      z: y * metresPerPixel + u * sin + v * cos,
    };
  };
  return {
    length: 2 * halfLength,
    width: 2 * halfWidth,
    spot,
    /** A part of it, clockwise. */
    outline: (from = -1, to = 1): Outline => [
      spot(from, -1),
      spot(to, -1),
      spot(to, 1),
      spot(from, 1),
    ],
  };
}

/** The land under the corners of an outline. A corner over the edge of the land gets the lowest of the others. */
function groundUnderEach(land: Land, outline: Outline): number[] {
  const heights = outline.map(({ x, z }) => heightAt(land, x, z));
  const known = heights.filter((height) => !Number.isNaN(height));
  const instead = known.length > 0 ? Math.min(...known) : land.lowest;
  return heights.map((height) => (Number.isNaN(height) ? instead : height));
}

/** The lowest and the highest of it. */
function groundUnder(land: Land, outline: Outline) {
  const heights = groundUnderEach(land, outline);
  return { low: Math.min(...heights), high: Math.max(...heights) };
}

/** The same under all of a box: the land under a dam is far lower than at its ends. */
function groundAlong(land: Land, { spot }: ReturnType<typeof placedBox>) {
  const parts = [-1, -0.5, 0, 0.5, 1];
  return groundUnder(
    land,
    parts.flatMap((along) => parts.map((across) => spot(along, across))),
  );
}

/** A building, turned so that its door is in the front. */
function addHouse(
  mesh: ShapeMesh,
  land: Land,
  { box, kind, door, blocks, top, base }: TerrainHouse,
) {
  const { metresPerPixel } = land;
  if (blocks) {
    addBlocks(mesh, { box, blocks, kind, door, top }, metresPerPixel, (part) =>
      groundAlong(land, placedBox(part, land)),
    );
    return;
  }
  const { length, width, spot, outline } = placedBox(box, land);
  const { x, z } = spot(0, 0);
  // How far the door is from the middle, along the box and across it.
  const away = door && {
    x: door[0] * metresPerPixel - x,
    y: door[1] * metresPerPixel - z,
  };
  const sizeAt = (quarter: number) =>
    quarter % 180 === 0 ? { length, width } : { length: width, width: length };
  const doorAt = (quarter: number) => rotatePoint(away ?? { x: 0, y: 0 }, -box[4] - quarter);
  // How far the door is from each wall, inside it. The front is where that is least.
  const inside = (quarter: number) => sizeAt(quarter).width / 2 - doorAt(quarter).y;
  const quarter = QUARTER_TURNS.reduce<number>(
    (best, one) => (inside(one) < inside(best) ? one : best),
    0,
  );
  const under = groundUnder(land, outline());
  const isRaised = base !== undefined && base > under.high + SHAPE_SIZES.raisedFrom;
  const ground = isRaised ? { low: base, high: base } : under;
  addBuilding(new ShapeFrame(mesh, { x, z, angle: box[4] + quarter }), kind, {
    ...sizeAt(quarter),
    ...ground,
    door: doorAt(quarter).x,
    height: top === undefined ? undefined : Math.max(top - ground.high, 1),
  });
}

const outlineOf = ({ points }: TerrainOutline, { metresPerPixel }: Land): Outline =>
  pairs(points).map(({ x, y }) => ({ x: x * metresPerPixel, z: y * metresPerPixel }));

/** Square metres. */
const areaOf = (outline: Outline) =>
  Math.abs(
    outline.reduce((sum, { x, z }, i) => {
      const next = outline[(i + 1) % outline.length] ?? { x, z };
      return sum + x * next.z - next.x * z;
    }, 0) / 2,
  );

/** A building that is no box: walls with pillars where they are long, and an edge around the roof. */
function addBlock(mesh: ShapeMesh, land: Land, block: TerrainOutline) {
  const { heightPart, min, max } = SHAPE_SIZES.block;
  const { from, gap, width, depth, below } = SHAPE_SIZES.pillar;
  const outline = outlineOf(block, land);
  const { low, high } = groundUnder(land, outline);
  const top = high + between(Math.sqrt(areaOf(outline)) * heightPart, min, max);
  mesh.walls(outline, low, top, SHAPE_COLORS.stone);
  mesh.lid(outline, block.triangles, top, SHAPE_COLORS.snow);
  outline.forEach((start, index) => {
    const end = outline[(index + 1) % outline.length] ?? start;
    const long = Math.hypot(end.x - start.x, end.z - start.z);
    const angle = (Math.atan2(end.z - start.z, end.x - start.x) * 180) / Math.PI;
    const middle = { x: (start.x + end.x) / 2, z: (start.z + end.z) / 2 };
    // Outside is to the left of the way around, which is the back of this frame.
    const wall = new ShapeFrame(mesh, { ...middle, angle });
    wall.box([-long / 2, long / 2], [-0.3, 0.1], [top - 0.5, top + 0.4], SHAPE_COLORS.stoneDark);
    if (long < from) return;
    const count = Math.floor(long / gap);
    for (let i = 0; i < count; i++) {
      const at = ((i + 0.5) / count - 0.5) * long;
      wall.box(
        [at - width / 2, at + width / 2],
        [-depth, 0],
        [low, top - below],
        SHAPE_COLORS.stoneDark,
      );
      // High windows between them.
      if (i === count - 1) continue;
      const next = at + long / count / 2;
      wall.box(
        [next - 0.8, next + 0.8],
        [-0.12, 0],
        [top - below - 2.6, top - below - 0.8],
        SHAPE_COLORS.glass,
      );
    }
  });
}

/** Of concrete under snow, without windows. */
function addTunnel(mesh: ShapeMesh, land: Land, block: TerrainOutline) {
  const outline = outlineOf(block, land);
  const { low } = groundUnder(land, outline);
  const top = low + SHAPE_SIZES.tunnel.height;
  mesh.walls(outline, low - 1, top, SHAPE_COLORS.stoneDark);
  mesh.lid(outline, block.triangles, top, SHAPE_COLORS.snow);
}

/** Low, and follows the land. */
function addLow(
  mesh: ShapeMesh,
  land: Land,
  block: TerrainOutline,
  { side, top }: { side: string; top: string },
) {
  const { height, below } = SHAPE_SIZES.wall;
  const outline = outlineOf(block, land);
  const heights = groundUnderEach(land, outline);
  const corners = outline.map(({ x, z }, index) => ({ x, y: heights[index] ?? 0, z }));
  const at = (index: number | undefined, lift: number) => {
    const { x, y, z } = corners[(index ?? 0) % corners.length] ?? { x: 0, y: 0, z: 0 };
    return { x, y: y + lift, z };
  };
  corners.forEach((_, index) => {
    mesh.quad(
      at(index, -below),
      at(index, height),
      at(index + 1, height),
      at(index + 1, -below),
      side,
    );
  });
  mesh.cover(
    corners.map(({ x, y, z }) => ({ x, y: y + height, z })),
    block.triangles,
    top,
  );
}

/** Opens downhill, where players come from. */
function addCave(mesh: ShapeMesh, land: Land, x: number, z: number) {
  const around = 6;
  const slope = {
    x: groundAt(land, x - around, z) - groundAt(land, x + around, z),
    z: groundAt(land, x, z - around) - groundAt(land, x, z + around),
  };
  const angle = (Math.atan2(slope.z, slope.x) * 180) / Math.PI - 90;
  addCaveMouth(new ShapeFrame(mesh, { x, z, angle }), groundAt(land, x, z));
}

/**
 * A dock or bridge, level with its highest end. One that a track goes over is as high as that at each corner. Where the
 * land falls away below it, it has supports.
 */
function addSlab(mesh: ShapeMesh, land: Land, tracks: readonly Track[], slab: TerrainOutline) {
  const { over, thickness, support, supportFrom } = SHAPE_SIZES.slab;
  const outline = outlineOf(slab, land);
  const level = groundUnder(land, outline).high + over;
  const trackAt = trackOver(tracks, outline);
  const corners = outline.map(({ x, z }) => ({ x, y: trackAt?.({ x, z }) ?? level, z }));
  corners.forEach((from, index) => {
    const to = corners[(index + 1) % corners.length] ?? from;
    mesh.quad(
      { ...from, y: from.y - thickness },
      from,
      to,
      { ...to, y: to.y - thickness },
      SHAPE_COLORS.slab,
    );
  });
  mesh.cover(corners, slab.triangles, SHAPE_COLORS.slab);
  for (const { x, y, z } of corners) {
    const ground = groundAt(land, x, z);
    if (y - ground < supportFrom) continue;
    mesh.walls(squareAround(x, z, support), ground, y - thickness, SHAPE_COLORS.pole);
  }
}

const squareAround = (x: number, z: number, side: number): Outline => {
  const half = side / 2;
  return [
    { x: x - half, z: z - half },
    { x: x + half, z: z - half },
    { x: x + half, z: z + half },
    { x: x - half, z: z + half },
  ];
};

/** How the land leans under a box, and the height of its middle. Bumps between its ends lift it. */
function leanOf(land: Land, { spot, length, width }: ReturnType<typeof placedBox>) {
  const { steepest, bump } = SHAPE_SIZES.vehicle;
  const wheels = 0.7;
  const middle = spot(0, 0);
  const instead = groundAt(land, middle.x, middle.z);
  const heightOf = (along: number, across: number) => {
    const { x, z } = spot(along * wheels, across * wheels);
    const height = heightAt(land, x, z);
    return Number.isNaN(height) ? instead : height;
  };
  const [a, b, c, d] = [heightOf(-1, -1), heightOf(1, -1), heightOf(1, 1), heightOf(-1, 1)];
  const lean = (rise: number, metres: number) =>
    between(rise / (metres * wheels), -steepest, steepest);
  const mean = (a + b + c + d) / 4;
  return {
    along: lean((b + c - a - d) / 2, length),
    across: lean((c + d - a - b) / 2, width),
    ground: between(instead, mean, mean + bump),
  };
}

/** A train stands on its track, the others lean as the land does. One on a bridge has its own height. */
function placeVehicle(
  mesh: ShapeMesh,
  land: Land,
  tracks: readonly Track[],
  { box, kind, height }: TerrainVehicle,
) {
  const placed = placedBox(box, land);
  const { length, width } = placed;
  const [middle, angle] = [placed.spot(0, 0), box[4]];
  const track =
    kind && RAIL_VEHICLES.has(kind) ? onTrackAt(tracks, { ...middle, angle }) : undefined;
  const lean =
    height === undefined ? leanOf(land, placed) : { along: 0, across: 0, ground: height };
  const { x, z } = track?.spot ?? middle;
  const turned = track?.angle ?? angle;
  const [cos, sin] = [Math.cos((turned * Math.PI) / 180), Math.sin((turned * Math.PI) / 180)];
  const { along, across } = track ? { along: track.slope, across: 0 } : lean;
  const tilt = {
    x,
    z,
    east: along * cos - across * sin,
    south: along * sin + across * cos,
  };
  const ground = track?.spot.y ?? lean.ground;
  addVehicle(new ShapeFrame(mesh, { x, z, angle: turned, tilt }), kind, { length, width, ground });
}

/** One log, or a pile of them side by side. It lies along the slope: each end on its own land. */
function addLogs(mesh: ShapeMesh, land: Land, box: TerrainBox) {
  const { heightPart, min, max, trunk } = SHAPE_SIZES.log;
  const { width, spot } = placedBox(box, land);
  const count = Math.max(1, Math.round(width / trunk));
  const height = between(width * heightPart, min, max);
  const ground = (along: number) => {
    const { x, z } = spot(along, 0);
    return groundAt(land, x, z);
  };
  const [start, end] = [ground(-1), ground(1)];
  const at = (along: -1 | 1, across: number, lift: number) => ({
    ...spot(along, across),
    y: (along < 0 ? start : end) + lift,
  });
  // The gaps between the logs of a pile are not seen to the ground.
  const gap = count > 1 ? height * 0.7 : -min;
  for (let log = 0; log < count; log++) {
    const [left, middle, right] = [log, log + 0.5, log + 1].map((n) => (2 * n) / count - 1);
    if (left === undefined || middle === undefined || right === undefined) continue;
    const color = log % 2 ? SHAPE_COLORS.logPale : SHAPE_COLORS.log;
    mesh.quad(
      at(-1, left, gap),
      at(-1, middle, height),
      at(1, middle, height),
      at(1, left, gap),
      color,
    );
    mesh.quad(
      at(1, right, gap),
      at(1, middle, height),
      at(-1, middle, height),
      at(-1, right, gap),
      color,
    );
    mesh.triangle(
      at(-1, right, gap),
      at(-1, middle, height),
      at(-1, left, gap),
      SHAPE_COLORS.logEnd,
    );
    mesh.triangle(at(1, left, gap), at(1, middle, height), at(1, right, gap), SHAPE_COLORS.logEnd);
  }
  if (count === 1) return;
  const side = (from: readonly [-1 | 1, number], to: readonly [-1 | 1, number], tone: string) =>
    mesh.quad(at(...from, -min), at(...from, gap), at(...to, gap), at(...to, -min), tone);
  side([-1, -1], [1, -1], SHAPE_COLORS.log);
  side([1, 1], [-1, 1], SHAPE_COLORS.log);
  side([-1, 1], [-1, -1], SHAPE_COLORS.logEnd);
  side([1, -1], [1, 1], SHAPE_COLORS.logEnd);
}

function addPole(mesh: ShapeMesh, land: Land, x: number, z: number) {
  const { height, width, bar } = SHAPE_SIZES.pole;
  const ground = groundAt(land, x, z);
  mesh.box(squareAround(x, z, width), ground - 1, ground + height, SHAPE_COLORS.pole);
  const half = { long: bar / 2, short: width / 2 };
  const arm: Outline = [
    { x: x - half.long, z: z - half.short },
    { x: x + half.long, z: z - half.short },
    { x: x + half.long, z: z + half.short },
    { x: x - half.long, z: z + half.short },
  ];
  const top = ground + height - 2 * width;
  mesh.box(arm, top - width, top, SHAPE_COLORS.pole);
}

/** Everything that stands on the land apart from the trees, as our own simple shapes. */
export function standingShapes(terrain: Terrain, land: Land): Float32Array {
  const mesh = new ShapeMesh();
  terrain.houses.forEach((house) => addHouse(mesh, land, house));
  terrain.blocks.forEach((block) => addBlock(mesh, land, block));
  terrain.tunnels.forEach((tunnel) => addTunnel(mesh, land, tunnel));
  const { woodDark, snow, airliner, metal } = SHAPE_COLORS;
  terrain.walls.forEach((wall) => addLow(mesh, land, wall, { side: woodDark, top: snow }));
  terrain.wrecks.forEach((wreck) => addLow(mesh, land, wreck, { side: airliner, top: metal }));
  const tracks = readTracks(terrain.rails, land);
  terrain.slabs.forEach((slab) => addSlab(mesh, land, tracks, slab));
  const decks = terrain.slabs.map((slab) => outlineOf(slab, land));
  tracks.forEach((track) => addTrack(mesh, land, track, decks));
  terrain.vehicles.forEach((vehicle) => placeVehicle(mesh, land, tracks, vehicle));
  terrain.logs.forEach((box) => addLogs(mesh, land, box));
  for (const { x, y } of pairs(terrain.caves)) {
    addCave(mesh, land, x * land.metresPerPixel, y * land.metresPerPixel);
  }
  for (const { x, y } of pairs(terrain.poles)) {
    addPole(mesh, land, x * land.metresPerPixel, y * land.metresPerPixel);
  }
  addEdge(mesh, land);
  return mesh.data();
}

/** The sides of the block of land that the map is cut out as. */
function addEdge(mesh: ShapeMesh, { columns, rows, stepX, stepZ, heights, lowest }: Land) {
  const bottom = lowest - EDGE_DEPTH;
  // Clockwise around the map.
  const around = [
    ...Array.from({ length: columns - 1 }, (_, i) => [i, 0] as const),
    ...Array.from({ length: rows - 1 }, (_, i) => [columns - 1, i] as const),
    ...Array.from({ length: columns - 1 }, (_, i) => [columns - 1 - i, rows - 1] as const),
    ...Array.from({ length: rows - 1 }, (_, i) => [0, rows - 1 - i] as const),
  ];
  const points = around.map(([column, row]) => ({
    x: column * stepX,
    z: row * stepZ,
    y: heights[row * columns + column] ?? NaN,
  }));
  points.forEach((from, index) => {
    const to = points[(index + 1) % points.length] ?? from;
    if (Number.isNaN(from.y) || Number.isNaN(to.y)) return;
    mesh.quad({ ...from, y: bottom }, from, to, { ...to, y: bottom }, SHAPE_COLORS.edge);
  });
}

/** One tree around the origin: whorls of branches that hang, with snow on them. */
export function treeShape(): Float32Array {
  const { sides, trunk, trunkRadius, whorls } = SHAPE_SIZES.tree;
  const mesh = new ShapeMesh();
  mesh.cone(
    { radius: trunkRadius, topRadius: trunkRadius * 0.6, sides: 5 },
    -1,
    trunk + 1,
    SHAPE_COLORS.trunk,
  );
  whorls.forEach(({ from, to, radius }, whorl) => {
    /** Every other branch is shorter, and those of the next whorl stand between them. */
    const at = (side: number, part: number): Position3 => {
      const angle = ((side + whorl * 0.5) / sides) * 2 * Math.PI;
      const reach = radius * part * (side % 2 === 0 ? 1 : 0.7);
      const drop = part === 1 && side % 2 === 0 ? 0.35 : 0;
      return {
        x: Math.cos(angle) * reach,
        y: to - (to - from) * part - drop,
        z: Math.sin(angle) * reach,
      };
    };
    const top = { x: 0, y: to, z: 0 };
    const under = { x: 0, y: from + (to - from) * 0.25, z: 0 };
    const snowTo = 0.62;
    for (let side = 0; side < sides; side++) {
      const next = side + 1 === sides ? 0 : side + 1;
      const [a, b, c, d] = [at(side, 1), at(next, 1), at(next, snowTo), at(side, snowTo)];
      mesh.triangle(
        d,
        top,
        c,
        whorl === whorls.length - 1 ? SHAPE_COLORS.needlesSnow : SHAPE_COLORS.needlesTop,
      );
      mesh.quad(a, d, c, b, SHAPE_COLORS.needles);
      mesh.triangle(b, under, a, SHAPE_COLORS.needlesUnder);
    }
  });
  return mesh.data();
}

/** Where each tree stands and how large it is: x, y, z and size, one tree after the other. */
export function treePlaces({ trees }: Pick<Terrain, 'trees'>, land: Land): Float32Array {
  const { treeVariation } = SHAPE_SIZES;
  return new Float32Array(
    pairs(trees).flatMap(({ x, y }) => {
      const spot = { x: x * land.metresPerPixel, z: y * land.metresPerPixel };
      // Always the same for a tree, but another one for its neighbour.
      const chance = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
      const size = 1 + (chance * 2 - 1) * treeVariation;
      return [spot.x, groundAt(land, spot.x, spot.z), spot.z, size];
    }),
  );
}

/** The surface of the land: position and direction of each point of the grid, and the points of its triangles. */
export function landShape({ columns, rows, stepX, stepZ, heights }: Land) {
  const corners = new Float32Array(columns * rows * 6);
  const at = (column: number, row: number, instead: number) => {
    const isOnGrid = column >= 0 && row >= 0 && column < columns && row < rows;
    const height = isOnGrid ? (heights[row * columns + column] ?? NaN) : NaN;
    return Number.isNaN(height) ? instead : height;
  };
  const triangles: number[] = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const index = row * columns + column;
      const height = at(column, row, 0);
      const slopeX = (at(column - 1, row, height) - at(column + 1, row, height)) / (2 * stepX);
      const slopeZ = (at(column, row - 1, height) - at(column, row + 1, height)) / (2 * stepZ);
      const length = Math.hypot(slopeX, 1, slopeZ);
      corners.set(
        [column * stepX, height, row * stepZ, slopeX / length, 1 / length, slopeZ / length],
        index * 6,
      );
      if (column === columns - 1 || row === rows - 1) continue;
      const square = [index, index + columns, index + 1, index + columns + 1] as const;
      const [a, b, c, d] = square;
      if (square.some((corner) => Number.isNaN(heights[corner] ?? NaN))) continue;
      triangles.push(a, b, c, c, b, d);
    }
  }
  return { corners, triangles: new Uint32Array(triangles) };
}
