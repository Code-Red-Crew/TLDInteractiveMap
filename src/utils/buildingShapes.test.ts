import { CORNER_NUMBERS } from '../constants/terrainShapes';
import { describe, expect, test } from 'vitest';
import type { TerrainBlock, TerrainHouse, TerrainPaint } from '../data/terrainSchema';
import { BlockRoof } from '../enums/BlockRoof';
import { Pattern } from '../enums/Pattern';
import { addBuilding, readPaint } from './buildingShapes';
import { ShapeMesh } from './shapeMesh';

/** Metres, on level land at a height of 10. */
const flat = () => ({ low: 10, high: 10 });
const red: TerrainPaint = [0xff0000, Pattern.Bricks, 40];
const blue: TerrainPaint = [0x0000ff, Pattern.BoardsUp, 20];
const wall = { inset: 0.5, bands: [[11, ...red] as const, [null, ...blue] as const] };
const box: TerrainBlock['box'] = [50, 50, 10, 6, 0];

const block = (more: Partial<TerrainBlock> = {}): TerrainBlock => ({
  box,
  roof: BlockRoof.Flat,
  eaves: 13,
  walls: [wall, wall, wall, wall].map(({ inset, bands }) => ({
    inset,
    bands: bands.map((band) => [...band]),
  })),
  cover: [0xffffff, Pattern.Snow, 10],
  ...more,
});

/** The corners of what is drawn, and how large it is. */
function draw(house: Omit<TerrainHouse, 'box'>) {
  const mesh = new ShapeMesh();
  addBuilding(mesh, { box, ...house }, 1, flat);
  const data = mesh.data();
  const corners = Array.from({ length: data.length / CORNER_NUMBERS }, (_, i) => {
    const [x = 0, y = 0, z = 0, nx = 0, ny = 0, nz = 0, r = 0, g = 0, b = 0, made = 0] = data.slice(
      CORNER_NUMBERS * i,
      CORNER_NUMBERS * (i + 1),
    );
    return { x, y, z, nx, ny, nz, color: [r, g, b], pattern: Math.floor(made) };
  });
  const span = (axis: 'x' | 'y' | 'z') => {
    const values = corners.map((corner) => corner[axis]);
    return [Math.min(...values), Math.max(...values)] as const;
  };
  return { corners, x: span('x'), y: span('y'), z: span('z') };
}

test('a paint is a colour in one number, a pattern and its strength', () => {
  expect(readPaint([0xff8000, Pattern.Snow, 25])).toEqual({
    color: [1, 128 / 255, 0],
    pattern: Pattern.Snow,
    strength: 0.25,
  });
});

describe('a block', () => {
  test.each(Object.values(BlockRoof))('is as large as measured under a %s roof', (roof) => {
    const ridge = roof === BlockRoof.Flat ? undefined : 15;
    const { x, y, z } = draw({ blocks: [block({ roof, ...(ridge && { ridge }) })] });
    expect(y[1]).toBeCloseTo(ridge ?? 13, 1);
    expect(y[0]).toBeLessThan(10);
    expect([...x, ...z].map(Math.round)).toEqual([45, 55, 47, 53]);
  });

  test.each(Object.values(BlockRoof))('has walls that look outside under a %s roof', (roof) => {
    const ridge = roof === BlockRoof.Flat ? undefined : 15;
    const { corners } = draw({ blocks: [block({ roof, ...(ridge && { ridge }) })] });
    const walls = corners.filter(({ pattern }) => pattern !== Number(Pattern.Snow));
    expect(walls.length).toBeGreaterThan(0);
    for (const { x, z, nx, nz } of walls) {
      expect((x - 50) * nx + (z - 50) * nz).toBeGreaterThan(2);
    }
  });

  test('has the high side of a shed roof at its back', () => {
    const { corners } = draw({ blocks: [block({ roof: BlockRoof.Shed, ridge: 15 })] });
    const highest = corners.filter(({ y }) => y > 14.9);
    expect(Math.max(...highest.map(({ z }) => z))).toBeLessThan(50);
  });

  test('has a paint for each band of a wall', () => {
    const { corners } = draw({ blocks: [block()] });
    const bricks = corners.filter(({ pattern }) => pattern === Number(Pattern.Bricks));
    const boards = corners.filter(({ pattern }) => pattern === Number(Pattern.BoardsUp));
    expect(Math.max(...bricks.map(({ y }) => y))).toBe(11);
    expect(Math.min(...boards.map(({ y }) => y))).toBe(11);
  });

  test('is open where it has no wall, and begins at its base', () => {
    const { corners } = draw({ blocks: [block({ walls: [null, null, null, null], base: 12 })] });
    expect(Math.min(...corners.map(({ y }) => y))).toBeGreaterThan(12);
    const raised = draw({ blocks: [block({ base: 12 })] });
    expect(raised.y[0]).toBe(12);
  });
});

test('snow lies on the part of a roof that the grid says', () => {
  const snow = { paint: blue, across: 3, grid: '900900900' };
  const { corners } = draw({ blocks: [block({ walls: [null, null, null, null], snow })] });
  const white = corners.filter(({ pattern }) => pattern === Number(Pattern.BoardsUp));
  expect(white.length).toBeGreaterThan(0);
  // Half way between the spots with 9 and with 0.
  expect(Math.max(...white.map(({ x }) => x))).toBeCloseTo(47.5);
  for (const { ny } of white) expect(ny).toBeGreaterThan(0.9);
});

describe('a part of a building', () => {
  const beam = (turns: [number, number, number]) => [
    100,
    1500,
    -200,
    400,
    20,
    10,
    ...turns,
    0xff0000,
    140,
  ];

  test('is a box of its size, in centimetres from the middle', () => {
    const { x, y, z, corners } = draw({ pieces: beam([0, 0, 0]) });
    expect([...x, ...y, ...z].map((value) => Math.round(value * 100) / 100)).toEqual([
      49, 53, 14.9, 15.1, 47.95, 48.05,
    ]);
    for (const at of corners) {
      expect((at.x - 51) * at.nx + (at.y - 15) * at.ny + (at.z - 48) * at.nz).toBeGreaterThan(0);
    }
  });

  test('can be turned around the upright line, up at its end and around its length', () => {
    const across = draw({ pieces: beam([900, 0, 0]) });
    expect(across.z[1] - across.z[0]).toBeCloseTo(4);
    const upright = draw({ pieces: beam([0, 900, 0]) });
    expect(upright.y[1] - upright.y[0]).toBeCloseTo(4);
    const rolled = draw({ pieces: beam([0, 0, 900]) });
    expect(rolled.y[1] - rolled.y[0]).toBeCloseTo(0.1);
  });
});

test('what is round has the widths of its levels', () => {
  const levels: [number, number][] = [
    [1000, 300],
    [1800, 200],
  ];
  const { corners, y } = draw({
    rounds: [
      {
        at: [0, 0],
        levels,
        bands: [
          [14, ...red],
          [null, ...blue],
        ],
        top: blue,
      },
    ],
  });
  const wide = (height: number) =>
    Math.max(...corners.filter((at) => at.y === height).map(({ x }) => x - 50));
  expect(y).toEqual([10, 18]);
  expect(wide(10)).toBeCloseTo(3);
  expect(wide(18)).toBeCloseTo(2);
  // Where the colour changes is a ring of its own.
  expect(wide(14)).toBeCloseTo(2.5);
});

test('a wheel is round, and stands upright across its axle', () => {
  // Its axle goes from west to east.
  const { corners, x, y, z } = draw({ wheels: [0, 1000, 0, 50, 20, 0, 0x222222, 10] });
  const rounded = (values: readonly number[]) =>
    values.map((value) => Math.round(value * 100) / 100);
  expect(rounded(x)).toEqual([49.9, 50.1]);
  expect(rounded(y)).toEqual([9.5, 10.5]);
  expect(rounded(z)).toEqual([49.5, 50.5]);
  for (const at of corners) {
    expect((at.x - 50) * at.nx + (at.y - 10) * at.ny + (at.z - 50) * at.nz).toBeGreaterThan(0);
  }
});

test('the skin of a hull looks outside, and is open where nothing is known', () => {
  /** Rings from west to east, around a line one metre over the ground. */
  const ring = (x: number) => [
    [x, 1100, 100],
    [x, 1200, 0],
    [x, 1100, -100],
    [x, 1000, 0],
  ];
  const spots = [...ring(-200), ...ring(200)].flat();
  const closed = draw({ hulls: [{ around: 4, spots, colors: [1, 2, 3, 4] }] });
  for (const at of closed.corners) {
    expect((at.x - 50) * at.nx + (at.y - 11) * at.ny + (at.z - 50) * at.nz).toBeGreaterThan(0);
  }
  const open = draw({ hulls: [{ around: 4, spots, colors: [1, -1, 3, 4] }] });
  expect(open.corners.length).toBeLessThan(closed.corners.length);
});

test('a shape that things share stands where each of them is, turned as it is', () => {
  const mesh = new ShapeMesh();
  const shape = {
    spots: [0, 0, 0, 100, 0, 0, 0, 0, 100],
    sides: [{ color: 0xff0000, corners: [0, 2, 1] }],
  };
  const house: TerrainHouse = {
    box: [100, 100, 20, 20, 0],
    model: { of: 0, at: [0, 1000, 0], turn: 900 },
  };
  addBuilding(mesh, house, 0.5, flat, [shape]);
  const data = mesh.data();
  const corners = [0, 1, 2].map((corner) =>
    [...data.slice(corner * CORNER_NUMBERS, corner * CORNER_NUMBERS + 5)].map(Math.round),
  );
  // Its first side went to the east, and goes to the south after a quarter turn.
  expect(corners).toEqual([
    [50, 10, 50, 0, 1],
    [49, 10, 50, 0, 1],
    [50, 10, 51, 0, 1],
  ]);
});
