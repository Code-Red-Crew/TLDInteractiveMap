import { describe, expect, test } from 'vitest';
import type { TerrainBlock, TerrainHouse } from '../data/terrainSchema';
import { BlockRoof } from '../enums/BlockRoof';
import { BuildingKind } from '../enums/BuildingKind';
import { addBlocks } from './blockShapes';
import { ShapeMesh } from './shapeMesh';

/** Metres, on level land at a height of 10. */
const flat = () => ({ low: 10, high: 10 });

const block = (more: Partial<TerrainBlock> = {}): TerrainBlock => ({
  box: [50, 50, 10, 6, 0],
  roof: BlockRoof.Flat,
  eaves: 13,
  ...more,
});

/** The corners of what is drawn, and how large it is. */
function draw(house: Pick<TerrainHouse, 'blocks' | 'kind' | 'door'>) {
  const mesh = new ShapeMesh();
  addBlocks(mesh, { box: [50, 50, 10, 6, 0], ...house }, 1, flat);
  const data = mesh.data();
  const corners = Array.from({ length: data.length / 9 }, (_, i) => ({
    x: data[9 * i] ?? NaN,
    y: data[9 * i + 1] ?? NaN,
    z: data[9 * i + 2] ?? NaN,
  }));
  const span = (axis: 'x' | 'y' | 'z') => {
    const values = corners.map((corner) => corner[axis]);
    return [Math.min(...values), Math.max(...values)] as const;
  };
  return { corners, x: span('x'), y: span('y'), z: span('z') };
}

describe('a building of blocks', () => {
  test.each([BlockRoof.Flat, BlockRoof.Gable, BlockRoof.Shed, BlockRoof.Hip, BlockRoof.Arch])(
    'is as large as measured under a %s roof',
    (roof) => {
      const ridge = roof === BlockRoof.Flat ? undefined : 15;
      const { x, y, z } = draw({ blocks: [block({ roof, ...(ridge && { ridge }) })] });
      expect(y[1]).toBeCloseTo(ridge ?? 13, 1);
      expect(y[0]).toBeLessThan(10);
      expect(x[0]).toBeCloseTo(45, 0);
      expect(x[1]).toBeCloseTo(55, 0);
      expect(z[0]).toBeCloseTo(47, 0);
      expect(z[1]).toBeCloseTo(53, 0);
    },
  );

  test('has the high side of a shed roof at its back', () => {
    const { corners } = draw({ blocks: [block({ roof: BlockRoof.Shed, ridge: 15 })] });
    const highest = corners.filter(({ y }) => y > 14.9);
    expect(highest.length).toBeGreaterThan(0);
    expect(Math.max(...highest.map(({ z }) => z))).toBeLessThan(50);
  });

  test('has only posts under an open roof', () => {
    const wide = ({ corners }: ReturnType<typeof draw>) =>
      corners.filter(({ x, y }) => Math.abs(x - 50) < 1 && y < 12).length;
    const closed = draw({ kind: BuildingKind.Cabin, blocks: [block()] });
    expect(wide(closed)).toBeGreaterThan(0);
    expect(wide(draw({ blocks: [block({ open: true, box: [50, 50, 3.6, 6, 0] })] }))).toBe(0);
  });

  test('has walls on the sides of an open roof that say so', () => {
    const box: TerrainBlock['box'] = [50, 50, 3.6, 6, 0];
    const back = draw({ blocks: [block({ open: true, walls: ['back'], box })] });
    const low = back.corners.filter(({ y }) => y < 10);
    expect(low.filter(({ z }) => z < 47.6).length).toBeGreaterThan(
      low.filter(({ z }) => z > 52.4).length,
    );
  });

  test('has its door at the wall that is nearest to the marker', () => {
    const count = (door?: [number, number]) => {
      const { corners } = draw({
        kind: BuildingKind.Barn,
        blocks: [block()],
        ...(door && { door }),
      });
      return {
        left: corners.filter(({ x, y }) => x < 45.4 && y < 12.5).length,
        right: corners.filter(({ x, y }) => x > 54.6 && y < 12.5).length,
      };
    };
    const none = count();
    expect(count([42, 50]).left).toBeGreaterThan(none.left);
    expect(count([42, 50]).right).toBe(none.right);
    expect(count([58, 50]).right).toBeGreaterThan(none.right);
  });

  test('has no window where another block stands before the wall', () => {
    const alone = draw({ kind: BuildingKind.House, blocks: [block()] });
    const beside = block({ box: [50, 56, 10, 6, 0] });
    const both = draw({ kind: BuildingKind.House, blocks: [block(), beside] });
    expect(both.corners.length).toBeLessThan(2 * alone.corners.length);
  });

  test('of which a fire left pieces has the heights of its rim', () => {
    const { y } = draw({
      kind: BuildingKind.BurntHouse,
      blocks: [block({ floor: 10.5, rim: [16, 12, 11, 11, 11, 11, 11, 12] })],
    });
    expect(y[1]).toBeGreaterThan(15);
    expect(y[1]).toBeLessThan(16.5);
  });

  test('stands on legs where its walls begin high up', () => {
    const { corners } = draw({ blocks: [block({ base: 14, eaves: 17 })] });
    const wall = corners.filter(({ x, y }) => Math.abs(x - 45.3) < 0.1 && y < 13.5);
    expect(wall.length).toBeLessThan(40);
  });
});

test('steps go up to their back, with a railing', () => {
  const { corners, y } = draw({
    kind: BuildingKind.Steps,
    blocks: [block({ box: [50, 50, 2, 8, 0], roof: BlockRoof.Shed, eaves: 11, ridge: 14 })],
  });
  expect(y[1]).toBeCloseTo(14, 0);
  const atBack = corners.filter(({ z }) => z < 46.5).map((corner) => corner.y);
  const atFront = corners.filter(({ z }) => z > 53.5).map((corner) => corner.y);
  expect(Math.max(...atBack)).toBeGreaterThan(Math.max(...atFront));
});

test('a cart has wheels under its bed', () => {
  const { corners } = draw({ kind: BuildingKind.Cart, blocks: [block({ eaves: 11.2 })] });
  const under = corners.filter(({ y }) => y < 10.9);
  expect(under.length).toBeGreaterThan(0);
  expect(under.every(({ x }) => Math.abs(x - 50) > 1.5)).toBe(true);
});

test('the hull of a ship has its bow at one end', () => {
  const { corners } = draw({ kind: BuildingKind.Ship, blocks: [block()] });
  const widthAt = (x: number) =>
    Math.max(...corners.filter((at) => Math.abs(at.x - x) < 0.6).map(({ z }) => Math.abs(z - 50)));
  expect(widthAt(55)).toBeLessThan(1);
  expect(widthAt(45)).toBeGreaterThan(1.5);
});
