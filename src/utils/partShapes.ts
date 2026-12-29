import { TENTHS_IN_RADIANS, TREE_NUMBERS } from '../constants/terrainShapes';
import type { TerrainModel, TerrainOutline, TerrainTreeKind } from '../data/terrainSchema';
import type { MapParts } from '../types/editItem';
import type { Land } from '../types/space';
import { addModel } from './buildingShapes';
import { inGroups } from './moveShapes';
import { addRope } from './ropeShapes';
import type { ShapeMesh } from './shapeMesh';
import { addState, addWaysAndVehicles } from './terrainShapes';
import { addThing } from './thingShapes';
import { wallCode } from './wallCode';

/** Trees as shapes of their own. The 3D map draws them with `TREE_SHADERS`, which does the same. */
function addTrees(
  mesh: ShapeMesh,
  { near, places }: TerrainTreeKind,
  models: readonly TerrainModel[],
) {
  const model = models[near];
  if (!model) return;
  for (const [x = 0, y = 0, z = 0, thousandths = 0, wide = 0, turn = 0] of inGroups(
    places,
    TREE_NUMBERS,
  )) {
    const angle = turn * TENTHS_IN_RADIANS;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const size = thousandths / 1000;
    const across = (size * wide) / 100;
    addModel(mesh, model, (u, up, v) => ({
      x: x / 10 + (u * cos - v * sin) * across,
      y: y / 10 + up * size,
      z: z / 10 + (u * sin + v * cos) * across,
    }));
  }
}

/** Draws what an item is in the files of a map. Markers and names have no shape. */
export function addParts(
  mesh: ShapeMesh,
  {
    houses = [],
    caves = [],
    mouths = [],
    rails = [],
    vehicles = [],
    things = [],
    burnable = [],
    walls = [],
    trees = [],
    loot = [],
    ropes = [],
  }: Partial<MapParts>,
  {
    land,
    models,
    decks = [],
  }: { land: Land; models: TerrainModel[]; decks?: readonly TerrainOutline[] },
) {
  const terrain = { models };
  addState(mesh, terrain, land, { houses, things });
  addWaysAndVehicles(mesh, land, { caves, mouths, rails, vehicles, decks });
  for (const { startsBurnt, burnt, standing } of burnable) {
    addState(mesh, terrain, land, startsBurnt ? burnt : standing);
  }
  for (const wall of walls) addThing(mesh, wall, models, wallCode(wall));
  for (const kind of trees) addTrees(mesh, kind, models);
  for (const one of loot) addState(mesh, terrain, land, { houses: [], things: one.things });
  for (const rope of ropes) addRope(mesh, rope);
}
