import { useMemo } from 'react';
import { AREA_STYLE } from '../../constants/areas';
import { DRAWING_COLOR_VALUES } from '../../constants/drawings';
import { PHONE_QUERY } from '../../constants/layout';
import { ROUTE_DASHES, ROUTE_WEIGHT } from '../../constants/routes';
import { SMALL_SURFACE_PIXELS } from '../../constants/terrain';
import type { Area, Route } from '../../data/progress';
import type { Region } from '../../data/schema';
import { terrainSchema } from '../../data/terrainSchema';
import { useLoaded } from '../../hooks/useLoaded';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { text } from '../../text_resources';
import { fetchFile } from '../../utils/fetchFile';
import { readLand } from '../../utils/land';
import { circlePoints, lineOnLand } from '../../utils/landLines';
import { loadImage } from '../../utils/loadImage';
import { combinedState } from '../../utils/loadState';
import { smallerPicture } from '../../utils/smallerPicture';
import { standingShapes, treePlaces } from '../../utils/terrainShapes';
import { SceneView, type SceneViewProps } from './SceneView';
import type { LandLine } from './TerrainOverlay';

interface TerrainViewProps extends Omit<
  SceneViewProps,
  'label' | 'model' | 'state' | 'lines' | 'leave'
> {
  image: Region['image'];
  files: NonNullable<Region['image']['terrain']>;
  routes: readonly Route[];
  areas: readonly Area[];
  /** Back to the flat map. */
  onLeave: () => void;
}

const loadTerrain = async (src: string) => terrainSchema.parse(await (await fetchFile(src)).json());

const dashes = (list: string) => list.split(' ').map(Number);

/** The map of a region in 3D, over the flat one. */
export function TerrainView({ image, files, routes, areas, onLeave, ...view }: TerrainViewProps) {
  const isPhone = useMediaQuery(PHONE_QUERY);
  const { loaded: terrain, state: terrainState } = useLoaded(files.src, loadTerrain);
  const { loaded: surface, state: surfaceState } = useLoaded(files.surface, loadImage);
  const land = useMemo(() => terrain && readLand(terrain, image), [terrain, image]);
  const model = useMemo(
    () =>
      terrain &&
      land &&
      surface && {
        land,
        surface: isPhone ? smallerPicture(surface, SMALL_SURFACE_PIXELS) : surface,
        shapes: standingShapes(terrain, land),
        trees: treePlaces(terrain, land),
        hasHaze: true,
      },
    [terrain, land, surface, isPhone],
  );
  const lines = useMemo((): readonly LandLine[] => {
    if (!land) return [];
    return [
      ...areas.map((area) => ({
        points: lineOnLand(circlePoints(area), land),
        color: DRAWING_COLOR_VALUES[area.color],
        width: AREA_STYLE.weight,
        dash: dashes(AREA_STYLE.dashArray),
      })),
      ...routes.map((route) => ({
        points: lineOnLand(route.points, land),
        color: DRAWING_COLOR_VALUES[route.color],
        width: ROUTE_WEIGHT,
        dash: dashes(ROUTE_DASHES),
      })),
    ];
  }, [land, areas, routes]);

  return (
    <SceneView
      {...view}
      label={text.terrain.open}
      model={model}
      state={combinedState(terrainState, surfaceState)}
      lines={lines}
      leave={{ label: text.terrain.close, onLeave }}
    />
  );
}
