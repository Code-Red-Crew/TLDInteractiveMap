import { useMemo } from 'react';
import { WALL_ICONS } from '../../constants/toolIcons';
import { WALL_VIEWS } from '../../constants/walls';
import { roomsSchema } from '../../data/roomsSchema';
import type { Place } from '../../data/schema';
import { WallView } from '../../enums/WallView';
import { useLoaded } from '../../hooks/useLoaded';
import { text } from '../../text_resources';
import type { Size } from '../../types/geometry';
import { fetchFile } from '../../utils/fetchFile';
import { floorModel } from '../../utils/floorModel';
import { indoorHeights } from '../../utils/interiors';
import {
  overNearestGround,
  wholeCaveHeights,
  wholeCaveModel,
  type WholeCave,
} from '../../utils/wholeCave';
import { IconButton } from '../ui/IconButton';
import { SceneView, type SceneViewProps } from '../terrain/SceneView';

interface RoomViewProps extends Omit<
  SceneViewProps,
  | 'label'
  | 'model'
  | 'state'
  | 'lines'
  | 'leave'
  | 'places'
  | 'heights'
  | 'tools'
  | 'shownPlace'
  | 'isCovered'
  | 'children'
  | 'goOn'
> {
  /** File with the floors of the building. */
  src: string;
  /** The marker on the map that this is the inside of. */
  buildingId: string;
  floorId: string;
  /** Shows all levels of a cave instead of the one floor. Keep it the same between renders. */
  cave?: WholeCave;
  /** Of a cave, only the level `floorId`. */
  isAlone?: boolean;
  plan: Size;
  pixelsPerMetre: number;
  /** Where they start, with the floor that they lead to as the name. */
  stairs: readonly Place[];
  onChangeWalls: (walls: WallView) => void;
  /** Back to the flat plan. */
  onLeave: () => void;
}

const loadRooms = async (src: string) => roomsSchema.parse(await (await fetchFile(src)).json());

/** One floor of a building, cave or vehicle in 3D, or all levels of a cave, with its walls cut off so that it can be seen into. */
export function RoomView({
  src,
  buildingId,
  floorId,
  cave,
  isAlone = false,
  plan,
  pixelsPerMetre,
  stairs,
  walls = WallView.Auto,
  onChangeWalls,
  onLeave,
  ...view
}: RoomViewProps) {
  const { loaded, state } = useLoaded(src, loadRooms);
  const { width, height } = plan;
  // Of a cave, the floor changes with the open marker: that must not make its model again.
  const floor = cave ? undefined : loaded?.floors.find(({ id }) => id === floorId);
  const aloneId = isAlone ? floorId : undefined;
  const model = useMemo(
    () =>
      loaded && cave
        ? wholeCaveModel(cave, loaded.floors, loaded.models, aloneId)
        : floor && floorModel(floor, { width, height }, pixelsPerMetre, loaded?.models),
    [loaded, cave, aloneId, floor, width, height, pixelsPerMetre],
  );
  const heights = useMemo(
    () =>
      indoorHeights(
        loaded && cave
          ? wholeCaveHeights(cave, loaded.floors)
          : (floor && 'markerHeights' in floor && floor.markerHeights) || {},
        buildingId,
      ),
    [loaded, cave, floor, buildingId],
  );

  const origin = useMemo(() => {
    const at = cave?.levels.find(({ id }) => id === floorId)?.at;
    return at && { x: at[0], y: at[1], z: at[2] };
  }, [cave, floorId]);
  const hasWalls = (cave ? loaded?.floors : floor && [floor])?.some(
    (one) => 'walls' in one && one.walls && one.walls.length > 0,
  );
  const nextWalls = WALL_VIEWS[(WALL_VIEWS.indexOf(walls) + 1) % WALL_VIEWS.length] ?? walls;

  return (
    <SceneView
      {...view}
      label={text.terrain.rooms}
      model={model}
      state={state}
      places={stairs}
      heights={heights}
      goOn={cave && (isAlone ? overNearestGround : (view) => view)}
      origin={origin}
      walls={walls}
      tools={
        hasWalls && (
          <IconButton
            label={text.terrain.walls[walls]}
            path={WALL_ICONS[walls]}
            onClick={() => onChangeWalls(nextWalls)}
          />
        )
      }
      shownPlace={undefined}
      lines={[]}
      leave={{ label: text.terrain.plan, onLeave }}
      isCovered={false}
    />
  );
}
