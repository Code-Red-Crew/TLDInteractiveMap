import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ALL_LEVELS, INDOOR_ICON_SIZE } from '../../constants/interiors';
import { PHONE_QUERY } from '../../constants/layout';
import { FLOORS_PAN_PADDING_RIGHT } from '../../constants/map';
import { TOOL_ICONS } from '../../constants/toolIcons';
import type { Floor } from '../../data/interiorSchema';
import type { LootLists } from '../../data/lootSchema';
import type { Marker } from '../../data/schema';
import { EditorKind } from '../../enums/EditorKind';
import type { IconSize } from '../../enums/IconSize';
import { MarkerType } from '../../enums/MarkerType';
import type { SurvivalMode } from '../../enums/SurvivalMode';
import type { WallView } from '../../enums/WallView';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { text } from '../../text_resources';
import type { Editor } from '../../types/editor';
import type { Inside } from '../../utils/interiors';
import { inWholeCave, wholeCave } from '../../utils/wholeCave';
import { KeepWhole } from '../map/KeepWhole';
import { LootTable } from '../map/LootTable';
import { MapView } from '../map/MapView';
import { MarkerDetails } from '../map/MarkerDetails';
import { MarkerCard, type GoThrough } from '../map/MarkerCard';
import { MapPanel } from '../map/MapPanel';
import { IconButton } from '../ui/IconButton';
import { CloseButton } from '../ui/CloseButton';
import { SegmentedField } from '../ui/SegmentedField';
import { SceneLoading } from '../terrain/SceneLoading';
import type { TerrainWarningMessage } from '../terrain/SceneView';
import { DoorLink } from './DoorLink';
import { IndoorList } from './IndoorList';
import { ScaleBar } from './ScaleBar';
import { StairsButton } from './StairsButton';

// Only for players who open it.
const RoomView = lazy(async () => ({ default: (await import('./RoomView')).RoomView }));

interface InteriorViewProps {
  regionId: string;
  inside: Inside;
  /** The markers to show, of a floor. The open marker is always among them. */
  shownOn: (floor: Floor) => readonly Marker[];
  foundIds: ReadonlySet<string>;
  /** Containers to mark as empty. */
  emptyIds?: ReadonlySet<string>;
  /** The other markers are faded. Undefined: none is. */
  highlightedIds: ReadonlySet<string> | undefined;
  /** Notes of the region, by marker id. */
  notes: Readonly<Record<string, string>>;
  /** What the player's save says about the open marker. */
  saveText?: string;
  /** What containers can hold. */
  loot: LootLists;
  /** The player's difficulty, if they chose one. */
  mode: SurvivalMode | undefined;
  iconSize: IconSize;
  groupMarkers: boolean;
  /** The texture of the paper. */
  showGrain: boolean;
  onFloorChange: (floorId: string) => void;
  onSelect: (marker: Marker) => void;
  // Keep these the same between renders; see `MarkerPopup`.
  onCloseItem: () => void;
  onToggleFound: (regionId: string, markerId: string) => void;
  onEdit: (editor: Editor) => void;
  /** Left out when the open marker has no random group with others. */
  onShowGroup?: (regionId: string, markerId: string) => void;
  onHideType: (type: MarkerType) => void;
  onReport: () => void;
  onGoThrough: GoThrough;
  /** The player wants to see rooms in 3D, where there are any. */
  is3D: boolean;
  onToggle3D: () => void;
  walls: WallView;
  onChangeWalls: (walls: WallView) => void;
  warningMessages: readonly TerrainWarningMessage[];
  showHint: boolean;
  onHideHint: () => void;
  onLeave: () => void;
  /** The button with the settings of the map. */
  settings: ReactNode;
  /** Controls along the top. */
  children: ReactNode;
}

/** The inside of a building: a sheet of paper over the map, with the plan of one floor. */
export function InteriorView({
  regionId,
  inside: { building, interior, floors, floor, item },
  shownOn,
  foundIds,
  emptyIds,
  highlightedIds,
  notes,
  saveText,
  loot,
  mode,
  iconSize,
  groupMarkers,
  showGrain,
  onFloorChange,
  onSelect,
  onCloseItem,
  onToggleFound,
  onEdit,
  onShowGroup,
  onHideType,
  onReport,
  onGoThrough,
  is3D,
  onToggle3D,
  walls,
  onChangeWalls,
  warningMessages,
  showHint,
  onHideHint,
  onLeave,
  settings,
  children,
}: InteriorViewProps) {
  const isPhone = useMediaQuery(PHONE_QUERY);
  const sheet = useRef<HTMLDivElement>(null);
  const [cameFrom, setCameFrom] = useState<string>();
  // Degrees the plan is turned clockwise. Every floor is turned the same way.
  const [rotation, setRotation] = useState(0);
  const { plan } = floor;
  const rooms = is3D ? interior.rooms : undefined;
  const whole = useMemo(() => wholeCave(interior), [interior]);
  // In 3D, all levels of a cave are shown as one, or the one that the player chose alone.
  const cave = rooms ? whole : undefined;
  const [isAlone, setIsAlone] = useState(false);
  const markers = cave
    ? (isAlone ? [floor] : floors).flatMap((level) => inWholeCave(cave, level.id, shownOn(level)))
    : shownOn(floor);
  const itemLoot = item?.loot === undefined ? undefined : loot[item.loot];

  // The keyboard goes on from here, not from the map behind.
  useEffect(() => sheet.current?.focus(), []);

  const goTo = (floorId: string, from?: string) => {
    setCameFrom(from);
    onFloorChange(floorId);
  };
  const nameOf = (floorId: string) => {
    const kind = floors.find(({ id }) => id === floorId)?.kind;
    return kind ? text.interior.kinds[kind] : floorId;
  };
  const levelOf = (floorId: string) => floors.findIndex(({ id }) => id === floorId);

  return (
    <section
      className="interior"
      aria-label={text.interior.label(building.name)}
      onKeyDown={({ key }) => {
        if (key === 'Escape') onLeave();
      }}
    >
      {children}
      <div ref={sheet} className="interior-sheet" tabIndex={-1}>
        <div className="interior-plan">
          {rooms ? (
            <Suspense fallback={<SceneLoading />}>
              <RoomView
                // Each floor starts with all of it in view.
                key={cave ? interior.id : floor.id}
                src={rooms}
                buildingId={building.id}
                floorId={floor.id}
                cave={cave}
                isAlone={isAlone}
                plan={cave?.size ?? plan}
                pixelsPerMetre={interior.pixelsPerMetre}
                markers={markers}
                selected={cave ? markers.find(({ id }) => id === item?.id) : item}
                highlightedIds={highlightedIds}
                foundIds={foundIds}
                emptyIds={emptyIds}
                iconSize={INDOOR_ICON_SIZE[iconSize]}
                groupMarkers={groupMarkers}
                stairs={(cave ? [] : floor.stairs).map(({ to, x, y }) => ({
                  x,
                  y,
                  name: text.terrain.stairsTo(nameOf(to), levelOf(to) < levelOf(floor.id)),
                }))}
                warningMessages={warningMessages}
                showHint={showHint}
                onHideHint={onHideHint}
                onSelect={onSelect}
                onCloseMarker={onCloseItem}
                onLeave={onToggle3D}
                walls={walls}
                onChangeWalls={onChangeWalls}
                settings={settings}
                card={
                  item &&
                  !isPhone && (
                    <MarkerCard
                      key={item.id}
                      regionId={regionId}
                      marker={item}
                      note={notes[item.id]}
                      saveText={saveText}
                      loot={itemLoot}
                      mode={mode}
                      isFound={foundIds.has(item.id)}
                      onToggleFound={onToggleFound}
                      onEdit={onEdit}
                      onShowGroup={onShowGroup}
                      onHideType={onHideType}
                      onReport={onReport}
                      onGoThrough={onGoThrough}
                      onClose={onCloseItem}
                    />
                  )
                }
              />
            </Suspense>
          ) : (
            <MapView
              // Floors with plans of one size lie exactly over each other, so the view stays as it is.
              key={`${plan.width}x${plan.height}`}
              region={{ id: regionId, image: plan }}
              markers={markers}
              selected={item}
              highlightedIds={highlightedIds}
              hidePopup={isPhone}
              popupRoomRight={floors.length > 1 ? FLOORS_PAN_PADDING_RIGHT : undefined}
              foundIds={foundIds}
              emptyIds={emptyIds}
              iconSize={INDOOR_ICON_SIZE[iconSize]}
              groupMarkers={groupMarkers}
              notes={notes}
              saveText={saveText}
              loot={loot}
              mode={mode}
              showGrain={showGrain}
              showHeights={false}
              rotation={rotation}
              rotationButtons={{
                upright: text.interior.planUpright,
                uprightIcon: TOOL_ICONS.planTop,
                left: text.interior.turnLeft,
                right: text.interior.turnRight,
              }}
              onRotate={setRotation}
              onSelect={onSelect}
              onClose={onCloseItem}
              onToggleFound={onToggleFound}
              onEdit={onEdit}
              onShowGroup={onShowGroup}
              onHideType={onHideType}
              onReport={onReport}
              onGoThrough={onGoThrough}
            >
              <KeepWhole image={plan} rotation={rotation} />
              {floor.stairs.map(({ to, x, y }) => (
                <StairsButton
                  key={`${floor.id}/${to}/${x}/${y}`}
                  position={{ x, y }}
                  plan={plan}
                  rotation={rotation}
                  floorName={nameOf(to)}
                  isUp={levelOf(to) < levelOf(floor.id)}
                  isArrival={to === cameFrom}
                  onClick={() => goTo(to, floor.id)}
                />
              ))}
              <ScaleBar pixelsPerMetre={interior.pixelsPerMetre} />
              <MapPanel className="map-tools">
                {settings}
                {interior.rooms && (
                  <IconButton
                    label={text.terrain.rooms}
                    path={TOOL_ICONS.terrain}
                    isPrimary
                    onClick={onToggle3D}
                  />
                )}
              </MapPanel>
            </MapView>
          )}
        </div>
        <div className={floors.length > 1 ? 'interior-rail' : 'interior-rail is-floating'}>
          <CloseButton label={text.interior.close} onClick={onLeave} />
          {floors.length > 1 && (
            <SegmentedField
              label={text.interior.floors}
              hideLabel
              options={[
                ...(cave ? [{ id: ALL_LEVELS, name: text.interior.allLevels }] : []),
                ...floors.map((other) => ({
                  id: other.id,
                  name: text.interior.kinds[other.kind],
                  detail: String(shownOn(other).length),
                })),
              ]}
              value={cave && !isAlone ? ALL_LEVELS : floor.id}
              onChange={(floorId) => {
                setIsAlone(floorId !== ALL_LEVELS);
                // The open marker stays when its own level is chosen.
                if (floorId !== ALL_LEVELS && floorId !== floor.id) goTo(floorId);
              }}
            />
          )}
        </div>
        {isPhone && (
          <div className="interior-list">
            {item ? (
              <MarkerDetails
                marker={item}
                isOwn={false}
                note={notes[item.id]}
                saveText={saveText}
                isFound={foundIds.has(item.id)}
                onToggleFound={() => onToggleFound(regionId, item.id)}
                onEdit={() => onEdit({ kind: EditorKind.Note, markerId: item.id })}
                onShowGroup={
                  onShowGroup &&
                  (() => {
                    onCloseItem();
                    onShowGroup(regionId, item.id);
                  })
                }
                onHideType={() => {
                  onCloseItem();
                  onHideType(item.type);
                }}
                onReport={onReport}
                onClose={onCloseItem}
                loot={itemLoot && <LootTable loot={itemLoot} modes={item.modes} mode={mode} />}
              >
                {item.type === MarkerType.Door && (
                  <DoorLink opens={item.opens} onOpen={() => onGoThrough(regionId, item)} />
                )}
              </MarkerDetails>
            ) : (
              <IndoorList
                markers={markers}
                foundIds={foundIds}
                onSelect={onSelect}
                onToggleFound={({ id }) => onToggleFound(regionId, id)}
              />
            )}
          </div>
        )}
      </div>
    </section>
  );
}
