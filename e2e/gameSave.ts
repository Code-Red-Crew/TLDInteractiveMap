import type { Page } from '@playwright/test';
import type { SurvivalMode } from '../src/enums/SurvivalMode';
import { en as text } from '../src/text_resources/en';

const LITERAL_BYTES = 32;

/** Packs a value like the game does, but without making it smaller: LZF can hold plain pieces. */
function pack(value: unknown): Buffer {
  const content = Buffer.from(JSON.stringify(value));
  const pieces: Buffer[] = [];
  for (let at = 0; at < content.length; at += LITERAL_BYTES) {
    const piece = content.subarray(at, at + LITERAL_BYTES);
    pieces.push(Buffer.from([piece.length - 1]), piece);
  }
  return Buffer.concat(pieces);
}

interface SampleScene {
  containers?: readonly {
    id: string;
    items?: string[];
    isSearched?: boolean;
    isActive?: boolean;
  }[];
  items?: readonly { name: string; x: number; z: number; wasTaken?: boolean }[];
  /** Items behind something closed, such as a locker door. */
  closedItems?: readonly { name: string; x: number; z: number }[];
  picks?: readonly { group: string; name: string; x?: number; z?: number }[];
  plants?: readonly { id: string; isHarvested?: boolean }[];
  /** Limbs, furniture and so on. What was scattered has no id, but lies at `x`. */
  breakDowns?: readonly { id?: string; x?: number; isBroken?: boolean }[];
  carcasses?: readonly string[];
  /** Places where the game scatters things: the x of each that was not picked up. */
  scatter?: Readonly<Record<string, readonly number[]>>;
  /** Things that can be moved -> what became of them. */
  placements?: Readonly<Record<string, 'Removed' | 'OnPlayer' | 'Inactive' | undefined>>;
  /** Id of a door -> its id in this run. */
  doors?: Readonly<Record<string, string>>;
}

interface SampleSave extends SampleScene {
  name?: string;
  /** What the game calls the file. */
  fileName?: string;
  /** In the way the game writes it: "2026-03-22 22:59:13". */
  savedAt?: string;
  /** The same in all saves of a run. */
  seed?: number;
  mode?: SurvivalMode | 'Custom';
  /** Undefined: the player was never there. */
  scene?: string;
  /** Id of a shuffled bunker -> the scene that it got. Undefined: the save is too old to say it. */
  insides?: Readonly<Record<string, string>>;
  /** Buildings behind a loading screen that the player was in, by the name of their scene. */
  buildings?: Readonly<Record<string, SampleScene>>;
}

const jsonList = (values: readonly unknown[]) =>
  JSON.stringify({ strings: values.map((value) => JSON.stringify(value)) });

const looseItems = (items: NonNullable<SampleScene['items']>) => ({
  m_SerializedItems: items.map((item) => ({
    m_PrefabName: `GEAR_${item.name}`,
    m_SearializedGear: JSON.stringify({
      m_Position: [item.x, 0, item.z],
      ...(item.wasTaken && { m_BeenInPlayerInventoryProxy: true }),
    }),
  })),
});

function packedScene({
  containers = [],
  items = [],
  closedItems = [],
  picks = [],
  plants = [],
  breakDowns = [],
  carcasses = [],
  scatter = {},
  placements = {},
  doors = {},
}: SampleScene): string {
  return pack({
    m_ContainerManagerSerialized: JSON.stringify({
      m_SerializedContainers: containers.map((one) => ({
        m_Guid: one.id,
        ...(one.isActive === false && { m_NotActive: true }),
        m_SearializedContainer: JSON.stringify({
          ...(one.isSearched && { m_InspectedProxy: true }),
          m_GearToInstantiateSerialized: (one.items ?? []).map((item) => `GEAR_${item}`),
        }),
      })),
    }),
    m_GearManagerSerialized: JSON.stringify(looseItems(items)),
    m_GearItemInteractabilityControlSerialized: JSON.stringify([
      { m_GearSaveList: looseItems(closedItems) },
    ]),
    m_LoadSceneTriggersSerialized: jsonList(
      Object.entries(doors).map(([m_GameGuid, m_GUID]) => ({ m_GameGuid, m_GUID })),
    ),
    m_HarvestablesSerialized: jsonList(
      plants.map(({ id, isHarvested }) => ({
        m_Guid: id,
        ...(isHarvested && { m_Harvested: true }),
      })),
    ),
    m_BreakDownObjectsSerialized: jsonList(
      breakDowns.map(({ id, x, isBroken }) => ({
        ...(id !== undefined && { m_Guid: id }),
        ...(x !== undefined && { m_Position: [x, 0, 0] }),
        ...(isBroken && { m_HasBeenBrokenDown: true }),
      })),
    ),
    m_BodyHarvestManagerSerialized: JSON.stringify({
      m_SerializedBodyHarvests: carcasses.map((id) => ({ m_Guid: id })),
    }),
    m_RadialObjectSpawnersSerialized: jsonList(
      Object.entries(scatter).map(([id, left]) => ({
        m_Guid: id,
        m_SpawnedObjectPositions: left.map((x) => [x, 0, 0]),
        m_SpawnedPrefabNames: left.map(() => 'GEAR_Stone'),
      })),
    ),
    m_PlacementListSerialized: Object.entries(placements).map(([id, state]) => ({
      m_Guid: id,
      ...(state && { m_State: state }),
    })),
    m_RandomSpawnObjectManagerSerialized: JSON.stringify({
      m_SaveDataList: picks.map((pick) => ({
        m_PDID: pick.group,
        m_ObjectName: pick.name,
        ...(pick.x !== undefined && { m_Position: [pick.x, 0, pick.z ?? 0] }),
      })),
    }),
  }).toString('base64');
}

/** A save file as the game writes it, with made-up content. */
export function sampleSave({
  name = 'Sandbox',
  fileName,
  savedAt = '',
  seed,
  mode = 'Custom',
  scene,
  insides,
  buildings = {},
  ...outside
}: SampleSave): Buffer {
  const global = {
    m_ExperienceModeManagerSerialized: JSON.stringify({
      m_CurrentModeType: mode.charAt(0).toUpperCase() + mode.slice(1),
    }),
    m_GameManagerSerialized: JSON.stringify({
      m_SceneTransitionDataSerialized: JSON.stringify({ m_GameRandomSeed: seed }),
    }),
  };
  return pack({
    m_InternalName: fileName,
    m_DisplayName: name,
    m_Timestamp: savedAt,
    m_Dict: {
      global: pack(global).toString('base64'),
      ...(insides && {
        sandbox_global: pack({
          m_Version: 1,
          m_BunkerSetup: Object.entries(insides).map(([m_BunkerId, inside]) => ({
            m_BunkerId,
            m_InteriorId: `${inside}_InteriorSpecification`,
          })),
        }).toString('base64'),
      }),
      ...(scene !== undefined && { [scene]: packedScene(outside) }),
      ...Object.fromEntries(
        Object.entries(buildings).map(([building, inside]) => [building, packedScene(inside)]),
      ),
    },
  });
}

export const savePanel = (page: Page) => page.getByRole('group', { name: text.save.title });

export async function openSave(page: Page, buffer: Buffer, button: string = text.save.open) {
  const asked = page.waitForEvent('filechooser');
  await savePanel(page).getByRole('button', { name: button }).click();
  // As on the player's disk: without an ending.
  await (await asked).setFiles({ name: 'sandbox1', mimeType: '', buffer });
}
