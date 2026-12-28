import {
  SHAPE_COLORS,
  SHAPE_SIZES,
  TENTHS_IN_RADIANS,
  TREE_NUMBERS,
} from '../constants/terrainShapes';
import type { Terrain, TerrainModel } from '../data/terrainSchema';
import type { Land, Position3, TreeKind } from '../types/space';
import { addModel } from './buildingShapes';
import { groundAt } from './land';
import { ShapeMesh } from './shapeMesh';
import { pairs } from './terrainShapes';

/**
 * One tree around the origin: whorls of branches that hang, with snow on them. A far one is a few pixels high: it has
 * fewer sides, all as long as the branches are in the middle, and nothing below them.
 */
function treeShape(isFar: boolean): Float32Array {
  const { trunk, trunkRadius, whorls, short, farSides } = SHAPE_SIZES.tree;
  const sides = isFar ? farSides : SHAPE_SIZES.tree.sides;
  const mesh = new ShapeMesh();
  if (!isFar) {
    mesh.cone(
      { radius: trunkRadius, topRadius: trunkRadius * 0.6, sides: 5 },
      -1,
      trunk + 1,
      SHAPE_COLORS.trunk,
    );
  }
  whorls.forEach(({ from, to, radius }, whorl) => {
    /** Every other branch is shorter, and those of the next whorl stand between them. */
    const at = (side: number, part: number): Position3 => {
      const angle = ((side + whorl * 0.5) / sides) * 2 * Math.PI;
      const branch = isFar ? (1 + short) / 2 : side % 2 === 0 ? 1 : short;
      const reach = radius * part * branch;
      const drop = !isFar && part === 1 && side % 2 === 0 ? 0.35 : 0;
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
      if (!isFar) mesh.triangle(b, under, a, SHAPE_COLORS.needlesUnder);
    }
  });
  return mesh.data();
}

/** Trees that only have a spot on the map: each is a little larger or smaller than its neighbour, and always the same. */
function ownTrees(trees: readonly number[], land: Land): TreeKind {
  const { treeVariation } = SHAPE_SIZES;
  const places = pairs(trees).flatMap(({ x, y }) => {
    const spot = { x: x * land.metresPerPixel, z: y * land.metresPerPixel };
    const chance = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
    const size = 1 + (chance * 2 - 1) * treeVariation;
    const turn = ((size * 37) % 1) * 2 * Math.PI;
    const wide = 0.82 + 0.36 * ((size * 91) % 1);
    return [spot.x, groundAt(land, spot.x, spot.z), spot.z, size, turn, wide];
  });
  return {
    near: () => treeShape(false),
    far: () => treeShape(true),
    places: new Float32Array(places),
  };
}

function shapeOf(model: TerrainModel | undefined): Float32Array {
  const mesh = new ShapeMesh();
  if (model) addModel(mesh, model, (x, y, z) => ({ x, y, z }));
  return mesh.data();
}

/** All trees of a map, kind by kind. */
export function forestOf(
  { trees, forest = [], models = [] }: Pick<Terrain, 'trees' | 'forest' | 'models'>,
  land: Land,
): TreeKind[] {
  const known = forest.map(({ near, far, places }): TreeKind => {
    const list = new Float32Array(places.length);
    for (let i = 0; i < places.length; i += TREE_NUMBERS) {
      const [x = 0, y = 0, z = 0, size = 0, wide = 0, turn = 0] = places.slice(i, i + TREE_NUMBERS);
      list.set([x / 10, y / 10, z / 10, size / 1000, turn * TENTHS_IN_RADIANS, wide / 100], i);
    }
    return { near: () => shapeOf(models[near]), far: () => shapeOf(models[far]), places: list };
  });
  return trees.length > 0 ? [...known, ownTrees(trees, land)] : known;
}
