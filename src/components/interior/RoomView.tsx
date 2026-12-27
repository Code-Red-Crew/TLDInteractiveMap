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
  | 'shownPlace'
  | 'isCovered'
  | 'children'
> {
  /** File with the floors of the building. */
  src: string;
  /** The marker on the map that this is the inside of. */
  buildingId: string;
  floorId: string;
  plan: Size;
  pixelsPerMetre: number;
  /** Where they start, with the floor that they lead to as the name. */
  stairs: readonly Place[];
  onChangeWalls: (walls: WallView) => void;
  /** Back to the flat plan. */
  onLeave: () => void;
}

const loadRooms = async (src: string) => roomsSchema.parse(await (await fetchFile(src)).json());

/** One floor of a building, cave or vehicle in 3D, with its walls cut off so that it can be seen into. */
export function RoomView({
  src,
  buildingId,
  floorId,
  plan,
  pixelsPerMetre,
  stairs,
  walls = WallView.Auto,
  settings,
  onChangeWalls,
  onLeave,
  ...view
}: RoomViewProps) {
  const { loaded, state } = useLoaded(src, loadRooms);
  const { width, height } = plan;
  const floor = loaded?.floors.find(({ id }) => id === floorId);
  const model = useMemo(
    () => floor && floorModel(floor, { width, height }, pixelsPerMetre, loaded?.models),
    [loaded, floor, width, height, pixelsPerMetre],
  );
  const heights = useMemo(
    () =>
      indoorHeights((floor && 'markerHeights' in floor && floor.markerHeights) || {}, buildingId),
    [floor, buildingId],
  );

  const hasWalls = floor && 'walls' in floor && floor.walls && floor.walls.length > 0;
  const nextWalls = WALL_VIEWS[(WALL_VIEWS.indexOf(walls) + 1) % WALL_VIEWS.length] ?? walls;

  return (
    <SceneView
      {...view}
      label={text.terrain.rooms}
      model={model}
      state={state}
      places={stairs}
      heights={heights}
      walls={walls}
      settings={
        <>
          {settings}
          {hasWalls && (
            <IconButton
              label={text.terrain.walls[walls]}
              path={WALL_ICONS[walls]}
              onClick={() => onChangeWalls(nextWalls)}
            />
          )}
        </>
      }
      shownPlace={undefined}
      lines={[]}
      leave={{ label: text.terrain.plan, onLeave }}
      isCovered={false}
    />
  );
}
