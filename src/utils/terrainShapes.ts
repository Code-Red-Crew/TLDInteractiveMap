import { EDGE_DEPTH, SHAPE_COLORS, SHAPE_SIZES } from '../constants/terrain';
import type { Terrain, TerrainBox, TerrainOutline } from '../data/terrainSchema';
import type { Land } from '../types/space';
import { groundAt } from './land';
import { ShapeMesh, type Outline } from './shapeMesh';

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

/** The lowest and the highest land under the corners of an outline. */
function groundUnder(land: Land, outline: Outline) {
  const heights = outline.map(({ x, z }) => groundAt(land, x, z));
  return { low: Math.min(...heights), high: Math.max(...heights) };
}

function addHouse(mesh: ShapeMesh, land: Land, box: TerrainBox) {
  const { wallPart, minWall, maxWall, roofPart, overhang, chimney } = SHAPE_SIZES.house;
  const { width, spot, outline } = placedBox(box, land);
  const { low, high } = groundUnder(land, outline());
  const top = high + between(width * wallPart, minWall, maxWall);
  const ridge = top + width * roofPart;
  mesh.walls(outline(), low, top, SHAPE_COLORS.wall);

  const at = (along: number, across: number, y: number, extra = 0) => ({
    ...spot(along, across, extra),
    y,
  });
  mesh.triangle(at(-1, 1, top), at(-1, 0, ridge), at(-1, -1, top), SHAPE_COLORS.gable);
  mesh.triangle(at(1, -1, top), at(1, 0, ridge), at(1, 1, top), SHAPE_COLORS.gable);
  // The eaves hang as low as the slope of the roof takes them.
  const eaves = top - overhang * 2 * roofPart;
  const eave = (along: number, across: number) => at(along, across, eaves, overhang);
  const end = (along: number) => at(along, 0, ridge, overhang);
  mesh.quad(eave(-1, -1), end(-1), end(1), eave(1, -1), SHAPE_COLORS.roof);
  mesh.quad(eave(1, 1), end(1), end(-1), eave(-1, 1), SHAPE_COLORS.roof);
  const { x, z } = spot(0.5, 0.3);
  mesh.box(squareAround(x, z, chimney), top, ridge + chimney, SHAPE_COLORS.chimney);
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

function addBlock(mesh: ShapeMesh, land: Land, block: TerrainOutline) {
  const { heightPart, min, max } = SHAPE_SIZES.block;
  const outline = outlineOf(block, land);
  const { low, high } = groundUnder(land, outline);
  const top = high + between(Math.sqrt(areaOf(outline)) * heightPart, min, max);
  mesh.walls(outline, low, top, SHAPE_COLORS.block);
  mesh.lid(outline, block.triangles, top, SHAPE_COLORS.blockRoof);
}

/** A dock or bridge, level with its highest end. Where the land falls away below it, it has supports. */
function addSlab(mesh: ShapeMesh, land: Land, slab: TerrainOutline) {
  const { over, thickness, support, supportFrom } = SHAPE_SIZES.slab;
  const outline = outlineOf(slab, land);
  const top = groundUnder(land, outline).high + over;
  mesh.walls(outline, top - thickness, top, SHAPE_COLORS.slab);
  mesh.lid(outline, slab.triangles, top, SHAPE_COLORS.slab);
  for (const { x, z } of outline) {
    const ground = groundAt(land, x, z);
    if (top - ground < supportFrom) continue;
    mesh.walls(squareAround(x, z, support), ground, top - thickness, SHAPE_COLORS.pole);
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

/** A car with a cabin, or if it is as long as one, a railway wagon. */
function addVehicle(mesh: ShapeMesh, land: Land, box: TerrainBox) {
  const { body, cabin, cabinPart, wagonLength, wagon } = SHAPE_SIZES.vehicle;
  const { length, outline } = placedBox(box, land);
  const { low, high } = groundUnder(land, outline());
  const isWagon = length >= wagonLength;
  const top = high + (isWagon ? wagon : body);
  mesh.box(outline(), low, top, SHAPE_COLORS.vehicle, SHAPE_COLORS.vehicleTop);
  if (isWagon) return;
  mesh.box(
    outline(-cabinPart, cabinPart),
    top,
    top + cabin,
    SHAPE_COLORS.vehicle,
    SHAPE_COLORS.vehicleTop,
  );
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
  const color = SHAPE_COLORS.log;
  // The gaps between the logs of a pile are not seen to the ground.
  const gap = count > 1 ? height * 0.7 : -min;
  for (let log = 0; log < count; log++) {
    const [left, middle, right] = [log, log + 0.5, log + 1].map((n) => (2 * n) / count - 1);
    if (left === undefined || middle === undefined || right === undefined) continue;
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
  side([-1, -1], [1, -1], color);
  side([1, 1], [-1, 1], color);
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
  terrain.houses.forEach((box) => addHouse(mesh, land, box));
  terrain.blocks.forEach((block) => addBlock(mesh, land, block));
  terrain.slabs.forEach((slab) => addSlab(mesh, land, slab));
  terrain.vehicles.forEach((box) => addVehicle(mesh, land, box));
  terrain.logs.forEach((box) => addLogs(mesh, land, box));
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

/** One tree around the origin. */
export function treeShape(): Float32Array {
  const { height, radius, sides, trunk, trunkRadius } = SHAPE_SIZES.tree;
  const mesh = new ShapeMesh();
  mesh.cone(
    { radius: trunkRadius, topRadius: trunkRadius, sides: 4 },
    -1,
    trunk,
    SHAPE_COLORS.trunk,
  );
  mesh.cone({ radius, sides }, trunk, height * 0.72, SHAPE_COLORS.needles);
  mesh.cone({ radius: radius * 0.68, sides }, height * 0.45, height, SHAPE_COLORS.needlesTop);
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
