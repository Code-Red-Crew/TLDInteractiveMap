import * as z from 'zod';

/** The game writes many values as JSON inside a text. */
const jsonText = <T extends z.ZodType>(schema: T) =>
  z
    .string()
    .transform((content, ctx): unknown => {
      try {
        // A scene without any of these things has an empty text.
        return JSON.parse(content || '{}');
      } catch {
        ctx.addIssue({ code: 'custom', message: 'not JSON' });
        return z.NEVER;
      }
    })
    .pipe(schema);

/** Left out by the game when it is the origin. */
const positionSchema = z.tuple([z.number(), z.number(), z.number()]).default([0, 0, 0]);

/** The outside of a save: each scene is packed by itself. */
export const saveFileSchema = z.object({
  /** What the game calls the file, such as "sandbox22". */
  m_InternalName: z.string().default(''),
  /** What the player sees in the game. */
  m_DisplayName: z.string().default(''),
  /** When the game wrote it, in the player's own time: "2026-03-22 22:59:13". */
  m_Timestamp: z.string().default(''),
  m_Dict: z.record(z.string(), z.string()),
});

export const savedGlobalSchema = z.object({
  m_ExperienceModeManagerSerialized: jsonText(
    z.object({ m_CurrentModeType: z.string().default('') }),
  ),
  m_GameManagerSerialized: jsonText(
    z.object({
      m_SceneTransitionDataSerialized: jsonText(
        z.object({ m_GameRandomSeed: z.number().optional() }),
      ).optional(),
    }),
  ).optional(),
});

/** What the game decided for the whole run when it started. */
export const savedRunSchema = z.object({
  /** Which inside each of the shuffled bunkers got. */
  m_BunkerSetup: z
    .array(z.object({ m_BunkerId: z.string(), m_InteriorId: z.string() }))
    .default([]),
});

const containerSchema = z.object({
  /** The player searched it. */
  m_InspectedProxy: z.boolean().default(false),
  /** What the game put in, until it is searched. */
  m_GearToInstantiateSerialized: z.array(z.string()).default([]),
  /** What is in it since then. */
  m_SerializedItems: z.array(z.object({ m_PrefabName: z.string() })).default([]),
});

const looseItemSchema = z.object({
  m_Position: positionSchema,
  m_BeenInPlayerInventoryProxy: z.boolean().default(false),
});

/** Items that lie around. */
const looseItemsSchema = z.object({
  m_SerializedItems: z
    .array(z.object({ m_PrefabName: z.string(), m_SearializedGear: jsonText(looseItemSchema) }))
    .default([]),
});

/** A list of things that the game writes one by one as JSON. */
const jsonList = <T extends z.ZodType>(schema: T) =>
  jsonText(z.object({ strings: z.array(jsonText(schema)).default([]) })).default({ strings: [] });

export const savedSceneSchema = z.object({
  m_ContainerManagerSerialized: jsonText(
    z.object({
      m_SerializedContainers: z
        .array(
          z.object({
            m_Guid: z.string().default(''),
            m_NotActive: z.boolean().default(false),
            m_SearializedContainer: jsonText(containerSchema),
          }),
        )
        .default([]),
    }),
  ),
  m_GearManagerSerialized: jsonText(looseItemsSchema),
  /** Items behind something closed, such as a locker door. They are not among the other ones until it is opened. */
  m_GearItemInteractabilityControlSerialized: jsonText(
    z.array(z.object({ m_GearSaveList: looseItemsSchema })),
  ).default([]),
  m_LoadSceneTriggersSerialized: jsonList(
    z.object({ m_GUID: z.string().default(''), m_GameGuid: z.string().default('') }),
  ),
  m_HarvestablesSerialized: jsonList(
    z.object({ m_Guid: z.string().default(''), m_Harvested: z.boolean().default(false) }),
  ),
  m_BreakDownObjectsSerialized: jsonList(
    z.object({
      /** Left out for what the game scattered. */
      m_Guid: z.string().default(''),
      m_Position: positionSchema,
      m_HasBeenBrokenDown: z.boolean().default(false),
    }),
  ),
  m_BodyHarvestManagerSerialized: jsonText(
    z.object({
      m_SerializedBodyHarvests: z.array(z.object({ m_Guid: z.string().default('') })).default([]),
    }),
  ).default({ m_SerializedBodyHarvests: [] }),
  /** Only has the places where the game already scattered something. */
  m_RadialObjectSpawnersSerialized: jsonList(
    z.object({
      m_Guid: z.string().default(''),
      /** Without what was picked up, but with what was broken down. */
      m_SpawnedObjectPositions: z.array(z.tuple([z.number(), z.number(), z.number()])).default([]),
      /** Of the things at these positions, in the same order. */
      m_SpawnedPrefabNames: z.array(z.string()).default([]),
    }),
  ),
  /** What the player can move. */
  m_PlacementListSerialized: z
    .array(z.object({ m_Guid: z.string().default(''), m_State: z.string().optional() }))
    .default([]),
  m_RandomSpawnObjectManagerSerialized: jsonText(
    z.object({
      m_SaveDataList: z
        .array(
          z.object({
            m_PDID: z.string().default(''),
            m_ObjectName: z.string().default(''),
            m_Position: positionSchema,
          }),
        )
        .default([]),
    }),
  ),
});
