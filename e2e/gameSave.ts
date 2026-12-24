import type { SurvivalMode } from '../src/enums/SurvivalMode';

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
  picks?: readonly { group: string; name: string; x?: number; z?: number }[];
  /** Id of a door -> its id in this run. */
  doors?: Readonly<Record<string, string>>;
}

interface SampleSave extends SampleScene {
  name?: string;
  /** In the way the game writes it: "2026-03-22 22:59:13". */
  savedAt?: string;
  mode?: SurvivalMode | 'Custom';
  /** Undefined: the player was never there. */
  scene?: string;
  /** Buildings behind a loading screen that the player was in, by the name of their scene. */
  buildings?: Readonly<Record<string, SampleScene>>;
}

function packedScene({ containers = [], items = [], picks = [], doors = {} }: SampleScene): string {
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
    m_GearManagerSerialized: JSON.stringify({
      m_SerializedItems: items.map((item) => ({
        m_PrefabName: `GEAR_${item.name}`,
        m_SearializedGear: JSON.stringify({
          m_Position: [item.x, 0, item.z],
          ...(item.wasTaken && { m_BeenInPlayerInventoryProxy: true }),
        }),
      })),
    }),
    m_LoadSceneTriggersSerialized: JSON.stringify({
      strings: Object.entries(doors).map(([m_GameGuid, m_GUID]) =>
        JSON.stringify({ m_GameGuid, m_GUID }),
      ),
    }),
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
  savedAt = '',
  mode = 'Custom',
  scene,
  buildings = {},
  ...outside
}: SampleSave): Buffer {
  const global = {
    m_ExperienceModeManagerSerialized: JSON.stringify({
      m_CurrentModeType: mode.charAt(0).toUpperCase() + mode.slice(1),
    }),
  };
  return pack({
    m_DisplayName: name,
    m_Timestamp: savedAt,
    m_Dict: {
      global: pack(global).toString('base64'),
      ...(scene !== undefined && { [scene]: packedScene(outside) }),
      ...Object.fromEntries(
        Object.entries(buildings).map(([building, inside]) => [building, packedScene(inside)]),
      ),
    },
  });
}
