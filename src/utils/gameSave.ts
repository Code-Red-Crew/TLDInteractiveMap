import type * as z from 'zod';
import {
  INSIDE_ENDING,
  ITEM_PREFIX,
  NO_ITEM,
  PLACEMENT_STATES,
  SAME_THING_METRES,
  SAVED_RUN,
} from '../constants/gameSave';
import {
  savedGlobalSchema,
  savedRunSchema,
  savedSceneSchema,
  saveFileSchema,
} from '../data/gameSaveSchema';
import type { SavedBuilding } from '../data/saveLinksSchema';
import { SpotState } from '../enums/SpotState';
import { SurvivalMode } from '../enums/SurvivalMode';
import type { GameSave } from '../types/gameSave';
import { unpackLzf } from './lzf';

export interface SavedContainer {
  isActive: boolean;
  isSearched: boolean;
  /** The game's names of the items, without the prefix. */
  items: readonly string[];
}

export interface SavedPosition {
  name: string;
  x: number;
  z: number;
}

/** What a save knows of one scene. */
export interface SavedScene {
  containers: ReadonlyMap<string, SavedContainer>;
  /** The items that the player never picked up. */
  items: readonly SavedPosition[];
  /** What the random groups picked, by the id of the group. */
  picks: ReadonlyMap<string, readonly SavedPosition[]>;
  /**
   * Whether plants, carcasses, things to break down and scattered things are still there, by their id. Things that the
   * player moved away are not there either, whatever they are.
   */
  objects: ReadonlyMap<string, SpotState>;
  /** What still lies at each place where the game scattered things, by the id of the place. */
  scattered: ReadonlyMap<string, readonly SavedPosition[]>;
  /** Id of a door -> its id in this run, which names the scene behind it. */
  doors: ReadonlyMap<string, string>;
  /** Other scenes of the same building that the player was in, by their name. */
  behind?: ReadonlyMap<string, SavedScene>;
}

/** Without the number that tells copies in the scene apart: "GEAR_RecycledCan (2)". */
const itemName = (prefab: string) =>
  (prefab.startsWith(ITEM_PREFIX) ? prefab.slice(ITEM_PREFIX.length) : prefab).replace(
    / \(\d+\)$/,
    '',
  );

const hereIf = (isThere: boolean) => (isThere ? SpotState.Here : SpotState.Gone);

/** See `SavedScene.scattered`. */
function scatteredThings(saved: z.infer<typeof savedSceneSchema>): Map<string, SavedPosition[]> {
  const broken = saved.m_BreakDownObjectsSerialized.strings.filter(
    (one) => one.m_HasBeenBrokenDown,
  );
  const isBroken = ([x, y, z]: readonly [number, number, number]) =>
    broken.some(
      ({ m_Position: at }) => Math.hypot(at[0] - x, at[1] - y, at[2] - z) < SAME_THING_METRES,
    );
  return new Map(
    saved.m_RadialObjectSpawnersSerialized.strings
      // Without an id it was scattered around something that died, and is no spot of the map.
      .filter(({ m_Guid }) => m_Guid !== '')
      .map((one) => [
        one.m_Guid,
        one.m_SpawnedObjectPositions.flatMap((at, index) =>
          isBroken(at)
            ? []
            : [{ name: itemName(one.m_SpawnedPrefabNames[index] ?? ''), x: at[0], z: at[2] }],
        ),
      ]),
  );
}

/** See `SavedScene.objects`. */
function savedObjects(
  saved: z.infer<typeof savedSceneSchema>,
  scattered: SavedScene['scattered'],
): Map<string, SpotState> {
  const objects = new Map([
    ...saved.m_PlacementListSerialized.flatMap(({ m_Guid, m_State }): [string, SpotState][] => {
      const state = PLACEMENT_STATES[m_State ?? ''];
      return state ? [[m_Guid, state]] : [];
    }),
    ...[...scattered].map(([id, left]): [string, SpotState] => [id, hereIf(left.length > 0)]),
  ]);
  const add = (id: string, isThere: boolean) => {
    // Something that is there can still have been moved away.
    if (!isThere || !objects.has(id)) objects.set(id, hereIf(isThere));
  };
  for (const one of saved.m_HarvestablesSerialized.strings) add(one.m_Guid, !one.m_Harvested);
  for (const one of saved.m_BreakDownObjectsSerialized.strings) {
    add(one.m_Guid, !one.m_HasBeenBrokenDown);
  }
  for (const one of saved.m_BodyHarvestManagerSerialized.m_SerializedBodyHarvests) {
    add(one.m_Guid, true);
  }
  // What the game scattered has no id of its own.
  objects.delete('');
  return objects;
}

function unpackJson<T>(packed: Uint8Array, schema: z.ZodType<T>): T {
  return schema.parse(JSON.parse(new TextDecoder().decode(unpackLzf(packed))));
}

const fromBase64 = (content: string) =>
  Uint8Array.from(atob(content), (character) => character.charCodeAt(0));

/** See `GameSave.insides`. */
function insidesOfRun(packed: string | undefined): GameSave['insides'] {
  if (packed === undefined) return new Map();
  const { m_BunkerSetup: setup } = unpackJson(fromBase64(packed), savedRunSchema);
  return new Map(
    setup.map(({ m_BunkerId, m_InteriorId }) => [
      m_BunkerId,
      m_InteriorId.replace(INSIDE_ENDING, ''),
    ]),
  );
}

/** Opens a save file. Throws when it is not one. */
export function openGameSave(file: Uint8Array): GameSave {
  const {
    m_DisplayName: name,
    m_InternalName: fileName,
    m_Timestamp: written,
    m_Dict: scenes,
  } = unpackJson(file, saveFileSchema);
  const global = scenes.global;
  if (global === undefined) throw new Error('The save has no global data');
  const {
    m_ExperienceModeManagerSerialized: { m_CurrentModeType: played },
    m_GameManagerSerialized: game,
  } = unpackJson(fromBase64(global), savedGlobalSchema);
  const mode = Object.values(SurvivalMode).find((one) => one === played.toLowerCase());
  const savedAt = new Date(written.replace(' ', 'T'));
  return {
    name,
    fileName,
    savedAt: Number.isNaN(savedAt.getTime()) ? undefined : savedAt,
    seed: game?.m_SceneTransitionDataSerialized?.m_GameRandomSeed,
    mode,
    insides: insidesOfRun(scenes[SAVED_RUN]),
    scenes,
  };
}

/** What the save knows of a scene. Undefined when the player was never there; throws when it cannot be read. */
export function readSavedScene({ scenes }: GameSave, scene: string): SavedScene | undefined {
  const packed = scenes[scene];
  if (packed === undefined) return undefined;
  const saved = unpackJson(fromBase64(packed), savedSceneSchema);

  const picks = new Map<string, SavedPosition[]>();
  for (const pick of saved.m_RandomSpawnObjectManagerSerialized.m_SaveDataList) {
    const [x, , z] = pick.m_Position;
    const group = picks.get(pick.m_PDID) ?? [];
    picks.set(pick.m_PDID, [...group, { name: pick.m_ObjectName, x, z }]);
  }

  const scattered = scatteredThings(saved);
  const looseItems = [
    saved.m_GearManagerSerialized,
    ...saved.m_GearItemInteractabilityControlSerialized.map((closed) => closed.m_GearSaveList),
  ].flatMap((list) => list.m_SerializedItems);
  return {
    containers: new Map(
      saved.m_ContainerManagerSerialized.m_SerializedContainers.map((one) => {
        const inside = one.m_SearializedContainer;
        const items = [
          ...inside.m_GearToInstantiateSerialized,
          ...inside.m_SerializedItems.map((item) => item.m_PrefabName),
        ];
        return [
          one.m_Guid,
          {
            isActive: !one.m_NotActive,
            isSearched: inside.m_InspectedProxy,
            items: items.map(itemName).filter((name) => name !== NO_ITEM),
          },
        ];
      }),
    ),
    items: looseItems.flatMap((item) => {
      const { m_Position, m_BeenInPlayerInventoryProxy: wasTaken } = item.m_SearializedGear;
      const [x, , z] = m_Position;
      return wasTaken ? [] : [{ name: itemName(item.m_PrefabName), x, z }];
    }),
    picks,
    scattered,
    objects: savedObjects(saved, scattered),
    doors: new Map(
      saved.m_LoadSceneTriggersSerialized.strings.map((door) => [door.m_GameGuid, door.m_GUID]),
    ),
  };
}

/**
 * What the save knows of the scene behind these doors of a region. Undefined when the player was never inside.
 * `region` is undefined when the player was never outdoors there: a boat can lead straight into a building.
 */
export function readSavedBuilding(
  save: GameSave,
  region: Pick<SavedScene, 'doors'> | undefined,
  building: SavedBuilding,
): SavedScene | undefined {
  // Scenes that several buildings share have the id of the door in their name; others only their own.
  const names = building.doors.map((door) => `${building.scene}_${region?.doors.get(door) ?? ''}`);
  const name = [...names, building.scene].find((one) => save.scenes[one] !== undefined);
  const entrance = name === undefined ? undefined : readSavedScene(save, name);
  if (!entrance || !building.behind) return entrance;
  const behind = building.behind.flatMap((other): [string, SavedScene][] => {
    const scene = readSavedScene(save, other);
    return scene ? [[other, scene]] : [];
  });
  return { ...entrance, behind: new Map(behind) };
}
