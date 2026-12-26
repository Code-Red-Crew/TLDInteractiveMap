import { useMemo } from 'react';
import { roomsSchema } from '../../data/roomsSchema';
import type { Place } from '../../data/schema';
import { useLoaded } from '../../hooks/useLoaded';
import { text } from '../../text_resources';
import type { Size } from '../../types/geometry';
import { fetchFile } from '../../utils/fetchFile';
import { floorModel } from '../../utils/floorModel';
import { SceneView, type SceneViewProps } from '../terrain/SceneView';

interface RoomViewProps extends Omit<
  SceneViewProps,
  | 'label'
  | 'model'
  | 'state'
  | 'lines'
  | 'leave'
  | 'places'
  | 'shownPlace'
  | 'isCovered'
  | 'children'
> {
  /** File with the floors of the building. */
  src: string;
  floorId: string;
  plan: Size;
  pixelsPerMetre: number;
  /** Where they start, with the floor that they lead to as the name. */
  stairs: readonly Place[];
  /** Back to the flat plan. */
  onLeave: () => void;
}

const loadRooms = async (src: string) => roomsSchema.parse(await (await fetchFile(src)).json());

/** One floor of a building, cave or vehicle in 3D, with its walls cut off so that it can be seen into. */
export function RoomView({
  src,
  floorId,
  plan,
  pixelsPerMetre,
  stairs,
  onLeave,
  ...view
}: RoomViewProps) {
  const { loaded, state } = useLoaded(src, loadRooms);
  const { width, height } = plan;
  const model = useMemo(() => {
    const floor = loaded?.floors.find(({ id }) => id === floorId);
    return floor && floorModel(floor, { width, height }, pixelsPerMetre);
  }, [loaded, floorId, width, height, pixelsPerMetre]);

  return (
    <SceneView
      {...view}
      label={text.terrain.rooms}
      model={model}
      state={state}
      places={stairs}
      shownPlace={undefined}
      lines={[]}
      leave={{ label: text.terrain.plan, onLeave }}
      isCovered={false}
    />
  );
}
