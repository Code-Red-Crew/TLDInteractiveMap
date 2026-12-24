import type * as z from 'zod';
import { ITEM_PREFIX, NO_ITEM } from '../constants/gameSave';
import { savedGlobalSchema, savedSceneSchema, saveFileSchema } from '../data/gameSaveSchema';
import type { SavedBuilding } from '../data/saveLinksSchema';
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

function unpackJson<T>(packed: Uint8Array, schema: z.ZodType<T>): T {
  return schema.parse(JSON.parse(new TextDecoder().decode(unpackLzf(packed))));
}

const fromBase64 = (content: string) =>
  Uint8Array.from(atob(content), (character) => character.charCodeAt(0));

/** Opens a save file. Throws when it is not one. */
export function openGameSave(file: Uint8Array): GameSave {
  const {
    m_DisplayName: name,
    m_Timestamp: written,
    m_Dict: scenes,
  } = unpackJson(file, saveFileSchema);
  const global = scenes.global;
  if (global === undefined) throw new Error('The save has no global data');
  const { m_CurrentModeType: played } = unpackJson(
    fromBase64(global),
    savedGlobalSchema,
  ).m_ExperienceModeManagerSerialized;
  const mode = Object.values(SurvivalMode).find((one) => one === played.toLowerCase());
  const savedAt = new Date(written.replace(' ', 'T'));
  return { name, savedAt: Number.isNaN(savedAt.getTime()) ? undefined : savedAt, mode, scenes };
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
    items: saved.m_GearManagerSerialized.m_SerializedItems.flatMap((item) => {
      const { m_Position, m_BeenInPlayerInventoryProxy: wasTaken } = item.m_SearializedGear;
      const [x, , z] = m_Position;
      return wasTaken ? [] : [{ name: itemName(item.m_PrefabName), x, z }];
    }),
    picks,
    doors: new Map(
      saved.m_LoadSceneTriggersSerialized.strings.map((door) => [door.m_GameGuid, door.m_GUID]),
    ),
  };
}

/** What the save knows of the scene behind these doors of a region. Undefined when the player was never inside. */
export function readSavedBuilding(
  save: GameSave,
  { doors }: SavedScene,
  building: SavedBuilding,
): SavedScene | undefined {
  // Scenes that several buildings share have the id of the door in their name; others only their own.
  const names = building.doors.map((door) => `${building.scene}_${doors.get(door) ?? ''}`);
  const name = [...names, building.scene].find((one) => save.scenes[one] !== undefined);
  const entrance = name === undefined ? undefined : readSavedScene(save, name);
  if (!entrance || !building.behind) return entrance;
  const behind = building.behind.flatMap((other): [string, SavedScene][] => {
    const scene = readSavedScene(save, other);
    return scene ? [[other, scene]] : [];
  });
  return { ...entrance, behind: new Map(behind) };
}
